#include "RadioManager.h"

RadioManager::RadioManager()
  : _radio(9, 10),
    _cePin(9),
    _csnPin(10),
    _pairButtonStart(0),
    _pairingStartTime(0),
    _lastPairAttempt(0) {}

bool RadioManager::begin(uint8_t cePin, uint8_t csnPin, DeviceManager& device, LEDManager& led) {
  _cePin = cePin;
  _csnPin = csnPin;
  
  _radio = RF24(_cePin, _csnPin);

  if (!_radio.begin()) {
    return false;
  }

  _radio.setChannel(BAND_RF_CHANNEL);
  _radio.setDataRate(RF24_2MBPS);       // Maximum speed for < 2ms latency
  _radio.setPALevel(RF24_PA_HIGH);
  _radio.setPayloadSize(sizeof(InputPacket));
  _radio.setAutoAck(true);
  _radio.enableAckPayload();            // Bidirectional ACK payloads
  _radio.setCRCLength(RF24_CRC_8);

  if (device.isPaired()) {
    applyPrivatePipe(device);
    device.setConnected(true);
    led.setPlayerColor(device.getPlayerColor());
    led.setAnimation(ANIM_SOLID);
  } else {
    device.setConnected(false);
    led.setPlayerColor(0); // White
    led.setAnimation(ANIM_WAVE);
  }

  _radio.stopListening(); // Default TX mode
  return true;
}

void RadioManager::applyPrivatePipe(DeviceManager& device) {
  // Dedicated private pipe for this 1:1 controller (0xE8E8D0 + deviceId)
  uint64_t pipe = device.getPrivatePipe();
  _radio.openWritingPipe(pipe);
  // Dedicated 1:1 link -> minimal 250µs retransmission delay, maximum speed
  _radio.setRetries(0, 5);
}

void RadioManager::checkPairButton(uint8_t pairPin, DeviceManager& device, LEDManager& led) {
  bool pressed = (digitalRead(pairPin) == LOW);

  if (pressed) {
    if (_pairButtonStart == 0) {
      _pairButtonStart = millis();
    } else if (millis() - _pairButtonStart >= BAND_PAIR_HOLD_MS) {
      if (!device.isPairing()) {
        startPairing(device, led);
      }
      _pairButtonStart = 0;
      delay(300); // Debounce
    }
  } else {
    _pairButtonStart = 0;
  }
}

void RadioManager::startPairing(DeviceManager& device, LEDManager& led) {
  device.setPairing(true);
  device.setConnected(false);
  _pairingStartTime = millis();
  _lastPairAttempt = 0;

  led.setPlayerColor(0); // White wave for pairing
  led.setAnimation(ANIM_WAVE);

  _radio.setPayloadSize(sizeof(PairingRequestPacket));
  _radio.openWritingPipe(BAND_PAIRING_PIPE);
  _radio.setRetries(1, 10);
}

void RadioManager::handlePairing(DeviceManager& device, LEDManager& led) {
  uint32_t now = millis();

  // Check timeout
  if (now - _pairingStartTime >= BAND_PAIR_TIMEOUT_MS) {
    exitPairing(device, led);
    return;
  }

  // Throttle pairing packet attempts to every 100ms
  if (now - _lastPairAttempt < 100) {
    return;
  }
  _lastPairAttempt = now;

  PairingRequestPacket req;
  req.magic = BAND_PAIR_MAGIC;
  req.instrumentType = device.getInstrumentType();
  req.deviceId = device.getDeviceId();

  bool success = _radio.write(&req, sizeof(req));

  if (success && _radio.isAckPayloadAvailable()) {
    PairingResponsePacket resp;
    _radio.read(&resp, sizeof(resp));

    if (resp.paired == 1) {
      device.setPaired(true, resp.colorCode);
      led.setPlayerColor(resp.colorCode);
      led.setAnimation(ANIM_MORPH);

      delay(1200); // Visual confirmation of morph animation
      exitPairing(device, led);
    }
  }
}

void RadioManager::exitPairing(DeviceManager& device, LEDManager& led) {
  device.setPairing(false);
  _radio.setPayloadSize(sizeof(InputPacket));

  if (device.isPaired()) {
    applyPrivatePipe(device);
    device.setConnected(true);
    led.setPlayerColor(device.getPlayerColor());
    led.setAnimation(ANIM_SOLID);
  } else {
    device.setConnected(false);
    led.setPlayerColor(0);
    led.setAnimation(ANIM_WAVE);
  }
}

bool RadioManager::transmit(const uint8_t* payload, uint8_t len, DeviceManager& device, LEDManager& led) {
  bool success = _radio.write(payload, len);

  if (success) {
    device.setConnected(true);

    if (_radio.isAckPayloadAvailable()) {
      uint8_t ackBuf[2];
      uint8_t bytesRead = _radio.getDynamicPayloadSize();
      if (bytesRead > sizeof(ackBuf)) bytesRead = sizeof(ackBuf);
      _radio.read(ackBuf, bytesRead);
      processAckPayload(ackBuf, bytesRead, device, led);
    }

    if (led.getAnimation() == ANIM_HEARTBEAT || led.getAnimation() == ANIM_WAVE) {
      led.setAnimation(ANIM_SOLID);
    }
  } else {
    if (led.getAnimation() == ANIM_SOLID) {
      led.setAnimation(ANIM_HEARTBEAT);
    }
  }

  return success;
}

void RadioManager::processAckPayload(const uint8_t* data, uint8_t len, DeviceManager& device, LEDManager& led) {
  if (len < 1) return;

  uint8_t animId = (data[0] >> 4) & 0x0F;
  uint8_t colorId = data[0] & 0x0F;

  if (animId != 0 && animId != (uint8_t)led.getAnimation()) {
    led.setAnimation((AnimationType)animId);
  }

  if (colorId != 0 && colorId != device.getPlayerColor()) {
    device.setPlayerColor(colorId);
    device.saveSettings();
    led.setPlayerColor(colorId);
    if (led.getAnimation() == ANIM_SOLID) {
      led.setAnimation(ANIM_MORPH);
    }
  }
}
