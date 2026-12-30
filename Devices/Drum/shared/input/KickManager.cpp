#include "KickManager.h"

void KickManager::begin(const DrumKitConfig& cfg) {
  _numKicks = cfg.numKicks;
  if (_numKicks > DRUM_MAX_KICKS) _numKicks = DRUM_MAX_KICKS;

  for (uint8_t i = 0; i < _numKicks; i++) {
    _configs[i] = cfg.kicks[i];
    _lastDigitalMs[i] = 0;

    if (_configs[i].type == HIT_TYPE_ANALOG) {
      _analogChannels[i].configure(_configs[i].thresholdMin,
                                   _configs[i].thresholdMax,
                                   _configs[i].retriggerMs);
    } else {
      // Digital kick: GPIO to GND with pull-up. source < 0 disables it.
      if (_configs[i].source >= 0) {
        pinMode((uint8_t)_configs[i].source, INPUT_PULLUP);
      }
    }
  }
}

uint8_t KickManager::scan(IAnalogSampler* sampler, uint32_t nowUs, uint32_t nowMs,
                          KickEvent* out, uint8_t maxEvents) {
  uint8_t count = 0;

  for (uint8_t i = 0; i < _numKicks; i++) {
    bool hit = false;
    uint8_t velocity = _configs[i].velocity;
    uint16_t peak = 0;

    if (_configs[i].type == HIT_TYPE_ANALOG) {
      // Analog kick pedal: same attack-detection DSP as a pad
      uint16_t raw = sampler->readChannel(_configs[i].source);
      if (_analogChannels[i].poll(raw, nowUs, nowMs)) {
        hit = true;
        velocity = _analogChannels[i].hitVelocity;
        peak = _analogChannels[i].lastPeak;
      }
    } else {
      // Digital kick switch: active LOW, retrigger mask while held
      int8_t pin = _configs[i].source;
      if (pin >= 0 && digitalRead((uint8_t)pin) == LOW) {
        if (nowMs - _lastDigitalMs[i] >= _configs[i].retriggerMs) {
          hit = true;
          _lastDigitalMs[i] = nowMs;
        }
      }
    }

    if (hit && count < maxEvents) {
      out[count].kickIndex = i;
      out[count].velocity  = velocity;
      out[count].peak      = peak;
      out[count].outBit    = _configs[i].outBit;
      count++;
    }
  }
  return count;
}

void KickManager::triggerHit(uint8_t kickIndex, uint8_t velocity) {
  if (kickIndex >= _numKicks) return;
  // Only updates retrigger state; the caller emits the packet bit.
  _lastDigitalMs[kickIndex] = millis();
  (void)velocity;
}

void KickManager::setThresholds(uint8_t kick, uint16_t minThreshold, uint16_t maxThreshold) {
  if (kick < _numKicks && _configs[kick].type == HIT_TYPE_ANALOG) {
    _configs[kick].thresholdMin = minThreshold;
    _configs[kick].thresholdMax = maxThreshold;
    _analogChannels[kick].setThresholds(minThreshold, maxThreshold);
  }
}
