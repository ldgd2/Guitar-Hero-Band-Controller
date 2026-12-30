#ifndef BAND_RADIO_MANAGER_H
#define BAND_RADIO_MANAGER_H

#include <Arduino.h>
#include <SPI.h>
#include <RF24.h>
#include "../devices/DeviceManager.h"
#include "../led/LEDManager.h"

class RadioManager {
public:
  RadioManager();

  bool begin(uint8_t cePin, uint8_t csnPin, DeviceManager& device, LEDManager& led);

  // Pair button monitoring (hold for 3s to enter pairing)
  void checkPairButton(uint8_t pairPin, DeviceManager& device, LEDManager& led);

  // Pairing workflow with dedicated dongle
  void startPairing(DeviceManager& device, LEDManager& led);
  void handlePairing(DeviceManager& device, LEDManager& led);
  void exitPairing(DeviceManager& device, LEDManager& led);

  // Data transmission (ultra-low latency 2-byte packets on private pipe)
  bool transmit(const uint8_t* payload, uint8_t len, DeviceManager& device, LEDManager& led);

  RF24& getRadio() { return _radio; }

private:
  RF24 _radio;
  uint8_t _cePin;
  uint8_t _csnPin;

  uint32_t _pairButtonStart;
  uint32_t _pairingStartTime;
  uint32_t _lastPairAttempt;

  void applyPrivatePipe(DeviceManager& device);
  void processAckPayload(const uint8_t* data, uint8_t len, DeviceManager& device, LEDManager& led);
};

#endif // BAND_RADIO_MANAGER_H
