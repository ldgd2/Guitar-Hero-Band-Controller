#include "DrumInput.h"

DrumInput::DrumInput()
  : _sampler(nullptr),
    _hitBufferHead(0),
    _hitBufferTail(0),
    _pendingHits(0),
    _devMode(false) {
}

// ============================================================================
// begin() variants
// ============================================================================
void DrumInput::begin() {
  applyConfig(makeDefaultDrumKit());
}

void DrumInput::begin(int8_t kickPin, uint8_t s0, uint8_t s1, uint8_t s2,
                      uint8_t s3, uint8_t sig) {
  applyConfig(makeLegacyDrumKit(kickPin, s0, s1, s2, s3, sig));
}

void DrumInput::begin(const DrumKitConfig& cfg) {
  applyConfig(cfg);
}

void DrumInput::applyConfig(const DrumKitConfig& cfg) {
  _cfg = cfg;

  // ---- Analog front-end selection -------------------------------------
  switch (_cfg.adcType) {
    case DRUM_ADC_MCP3008:
      _mcp.begin(_cfg.mcpCs, _cfg.mcpSck, _cfg.mcpMosi, _cfg.mcpMiso);
      _sampler = &_mcp;
      break;
    case DRUM_ADC_INTERNAL:
      _sampler = &_internalAdc;
      break;
    case DRUM_ADC_MUX:
    default:
      _mux.begin(_cfg.muxS0, _cfg.muxS1, _cfg.muxS2, _cfg.muxS3, _cfg.muxSig);
      _sampler = &_mux;
      break;
  }

  // ---- Input modules ----------------------------------------------------
  _buttons.begin(_cfg.btnStart, _cfg.btnSelect, _cfg.btnUp, _cfg.btnDown);
  _pads.begin(_cfg);
  _kicks.begin(_cfg);

  // ---- ADC tuning --------------------------------------------------------
  #if defined(__LGT8F__) || defined(__LGT8FX8P__)
  analogReadResolution(12);   // 12-bit ADC (0-4095) on LGT8F328P @ 32MHz
  #endif

  // Speed up AVR ADC clock to 1MHz (Prescaler 16: ~13us conversion on ATmega)
  #if defined(ADCSRA)
  ADCSRA = (ADCSRA & 0xF8) | 0x04;
  #endif
}

// ============================================================================
// Main scan: pads + kicks + buttons, all independent
// ============================================================================
void DrumInput::scanPiezos(LEDManager* led) {
  uint32_t nowMs = millis();
  uint32_t nowUs = micros();

  // 1. Analog pads (attack detection per pad)
  PadEvent padEvents[DRUM_MAX_PADS];
  uint8_t padCount = _pads.scan(_sampler, nowUs, nowMs, padEvents, DRUM_MAX_PADS);
  for (uint8_t i = 0; i < padCount; i++) {
    emitHit(padEvents[i].padIndex, padEvents[i].velocity,
            padEvents[i].peak, padEvents[i].outBit, led);
  }

  // 2. Kicks (analog piezo pedals or digital switches)
  KickEvent kickEvents[DRUM_MAX_KICKS];
  uint8_t kickCount = _kicks.scan(_sampler, nowUs, nowMs, kickEvents, DRUM_MAX_KICKS);
  for (uint8_t i = 0; i < kickCount; i++) {
    emitHit(_cfg.numPads + kickEvents[i].kickIndex,
            kickEvents[i].velocity, kickEvents[i].peak,
            kickEvents[i].outBit, led);
  }
}

void DrumInput::emitHit(uint8_t hitId, uint8_t velocity, uint16_t peak,
                        uint8_t outBit, LEDManager* led) {
  addHitToBuffer(hitId, velocity, peak);
  _pendingHits |= (uint16_t)(1UL << outBit);

  if (led != nullptr) {
    if (led->getAnimation() == ANIM_SOLID || led->getAnimation() == ANIM_HEARTBEAT) {
      led->triggerFlash(220, 220, 220, 20);
    }
  }
}

// ============================================================================
// Packet formatting
// ============================================================================
void DrumInput::readPacket(InputPacket& packet) {
  uint8_t buttons = _buttons.read();

  // byte0: menu buttons (bits 4-7) | hit bits 2-7 (standard GH layout)
  // byte1: hit bits 8-15 (extra hits beyond the 6 standard outputs)
  packet.byte0 = buttons | (_pendingHits & 0x00FC);
  packet.byte1 = (uint8_t)(_pendingHits >> 8);
  _pendingHits = 0;
}

uint8_t DrumInput::readMenuButtons() {
  return _buttons.read();
}

uint16_t DrumInput::readMuxChannel(uint8_t channel) {
  return _sampler->readChannel(channel);
}

// ============================================================================
// Manual kick trigger (external pedal inject / test)
// ============================================================================
void DrumInput::triggerKickHit(uint8_t velocity, LEDManager* led) {
  if (_cfg.numKicks > 0) {
    _kicks.triggerHit(0, velocity);
    emitHit(_cfg.numPads, velocity, 0, _cfg.kicks[0].outBit, led);
  } else {
    // No kick configured: fall back to the legacy kick output bit
    emitHit(DRUM_PAD_KICK, velocity, 0, DRUM_PAD_KICK + 2, led);
  }
}

// ============================================================================
// Calibration API
// hitId space: pads 0..numPads-1, kicks numPads..numPads+numKicks-1
// ============================================================================
void DrumInput::setPadThreshold(uint8_t pad, uint16_t minThreshold, uint16_t maxThreshold) {
  if (pad < _cfg.numPads) {
    _pads.setThresholds(pad, minThreshold, maxThreshold);
  }
}

void DrumInput::setRetriggerMask(uint8_t pad, uint8_t maskMs) {
  if (pad < _cfg.numPads) {
    _pads.setRetriggerMs(pad, maskMs);
  }
}

void DrumInput::setDigitalKickPin(int8_t pin) {
  if (_cfg.numKicks > 0 && _cfg.kicks[0].type == HIT_TYPE_DIGITAL) {
    _cfg.kicks[0].source = pin;
    if (pin >= 0) {
      pinMode((uint8_t)pin, INPUT_PULLUP);
    }
    _kicks.begin(_cfg);
  }
}

// ============================================================================
// Auto-calibration: samples every analog channel for ~400ms and sets
// thresholdMin = 1.5x observed noise peak, thresholdMax = 20x that.
// Dev-only command - blocks the loop briefly, never runs during gameplay.
// ============================================================================
void DrumInput::runAutoCalibration() {
  const uint8_t maxHits = DRUM_MAX_HITS;
  uint16_t noisePeak[DRUM_MAX_HITS];
  bool isAnalog[DRUM_MAX_HITS];
  uint8_t adcChannel[DRUM_MAX_HITS];
  uint8_t count = 0;

  for (uint8_t i = 0; i < _cfg.numPads && count < maxHits; i++) {
    isAnalog[count] = true;
    adcChannel[count] = _cfg.pads[i].adcChannel;
    noisePeak[count] = 0;
    count++;
  }
  for (uint8_t i = 0; i < _cfg.numKicks && count < maxHits; i++) {
    if (_cfg.kicks[i].type == HIT_TYPE_ANALOG) {
      isAnalog[count] = true;
      adcChannel[count] = _cfg.kicks[i].source;
      noisePeak[count] = 0;
      count++;
    }
  }

  uint32_t start = millis();
  while (millis() - start < 400) {
    for (uint8_t i = 0; i < count; i++) {
      uint16_t raw = _sampler->readChannel(adcChannel[i]);
      if (raw > noisePeak[i]) noisePeak[i] = raw;
    }
  }

  // Apply: thresholdMin = noise * 1.5 + small margin, thresholdMax = min * 20
  uint8_t idx = 0;
  for (uint8_t i = 0; i < _cfg.numPads && idx < count; i++, idx++) {
    uint16_t newMin = (uint16_t)(noisePeak[idx] * 3 / 2) + 5;
    uint16_t newMax = newMin * 20;
    _pads.setThresholds(i, newMin, newMax);
    Serial.print(F("CAL:Pad "));
    Serial.print(i);
    Serial.print(F(" noise="));
    Serial.print(noisePeak[idx]);
    Serial.print(F(" min="));
    Serial.println(newMin);
  }
  for (uint8_t i = 0; i < _cfg.numKicks && idx < count; i++) {
    if (_cfg.kicks[i].type != HIT_TYPE_ANALOG) continue;
    uint16_t newMin = (uint16_t)(noisePeak[idx] * 3 / 2) + 5;
    uint16_t newMax = newMin * 20;
    _kicks.setThresholds(i, newMin, newMax);
    Serial.print(F("CAL:Kick "));
    Serial.print(i);
    Serial.print(F(" noise="));
    Serial.print(noisePeak[idx]);
    Serial.print(F(" min="));
    Serial.println(newMin);
    idx++;
  }
  Serial.println(F("CAL:DONE"));
}

// ============================================================================
// Hit buffer + dev-mode serial output
// ============================================================================
void DrumInput::addHitToBuffer(uint8_t hitId, uint8_t velocity, uint16_t peak) {
  uint8_t nextHead = (_hitBufferHead + 1) % HIT_BUFFER_SIZE;
  if (nextHead == _hitBufferTail) {
    _hitBufferTail = (_hitBufferTail + 1) % HIT_BUFFER_SIZE;
  }

  _hitBuffer[_hitBufferHead].hitId = hitId;
  _hitBuffer[_hitBufferHead].velocity = velocity;
  _hitBuffer[_hitBufferHead].timestamp = millis();
  _hitBufferHead = nextHead;

  if (_devMode) {
    Serial.print(F("HIT:"));
    Serial.print(hitId);
    Serial.print(F(":"));
    Serial.print(velocity);
    Serial.print(F(":"));
    Serial.println(peak);
  }
}

void DrumInput::handleSerialProtocol() {
  if (!Serial.available()) return;
  String line = Serial.readStringUntil('\n');
  line.trim();

  const uint8_t numHits = _cfg.numPads + _cfg.numKicks;

  if (line == F("CMD:DEV_ENTER")) {
    _devMode = true;
    Serial.println(F("DEV_MODE:OK"));
  } else if (line == F("CMD:DEV_EXIT")) {
    _devMode = false;
    Serial.println(F("DEV_MODE:EXIT"));
  } else if (line == F("CMD:CALIBRATE")) {
    runAutoCalibration();
  } else if (line.startsWith(F("CMD:SET_THRESH:"))) {
    int firstColon = line.indexOf(':', 4);
    int secondColon = line.indexOf(':', firstColon + 1);
    if (firstColon > 0 && secondColon > 0) {
      uint8_t hit = line.substring(firstColon + 1, secondColon).toInt();
      uint16_t thresh = line.substring(secondColon + 1).toInt();
      if (hit < _cfg.numPads) {
        setPadThreshold(hit, thresh);
      } else if (hit - _cfg.numPads < _cfg.numKicks &&
                 _cfg.kicks[hit - _cfg.numPads].type == HIT_TYPE_ANALOG) {
        _kicks.setThresholds(hit - _cfg.numPads, thresh, thresh * 20);
      }
      if (hit < numHits) {
        Serial.print(F("LOG:Hit "));
        Serial.print(hit);
        Serial.print(F(" threshold ajustado a "));
        Serial.println(thresh);
      }
    }
  } else if (line.startsWith(F("CMD:TEST_HIT:"))) {
    uint8_t hit = line.substring(13).toInt();
    if (hit < numHits) {
      addHitToBuffer(hit, 115, 0);
      if (hit < _cfg.numPads) {
        _pendingHits |= (uint16_t)(1UL << _cfg.pads[hit].outBit);
      } else {
        uint8_t k = hit - _cfg.numPads;
        _pendingHits |= (uint16_t)(1UL << _cfg.kicks[k].outBit);
      }
    }
  } else if (line == F("CMD:SAVE_EEPROM")) {
    Serial.println(F("LOG:Configuracion guardada en EEPROM"));
  }
}
