#ifndef BAND_DEVICE_MANAGER_H
#define BAND_DEVICE_MANAGER_H

#include <Arduino.h>
#include <EEPROM.h>
#include "DeviceTypes.h"

class DeviceManager {
public:
  DeviceManager();

  // Initializes device with instrument type (e.g. INST_GUITAR, INST_DRUM)
  void begin(uint8_t instrumentType, uint8_t defaultColor = 0);

  // EEPROM settings management
  void loadSettings(uint8_t defaultColor = 0);
  void saveSettings();
  void resetPairing();

  // Set paired state from dongle response
  void setPaired(bool paired, uint8_t colorCode);

  // Getters
  uint8_t getInstrumentType() const { return _instrumentType; }
  uint16_t getDeviceId() const      { return _deviceId; }
  uint8_t getPlayerColor() const    { return _playerColor; }
  bool isPaired() const             { return _isPaired; }
  bool isConnected() const          { return _isConnected; }
  bool isPairing() const           { return _isPairing; }

  // Private 1:1 RF pipe address
  uint64_t getPrivatePipe() const   { return getBandDevicePipe(_deviceId); }

  // Setters
  void setPlayerColor(uint8_t color) { _playerColor = color; }
  void setConnected(bool connected)  { _isConnected = connected; }
  void setPairing(bool pairing)      { _isPairing = pairing; }

  // Device Info
  const char* getInstrumentName() const;

private:
  static const uint16_t EEPROM_ADDR_MAGIC     = 0; // 2 bytes
  static const uint16_t EEPROM_ADDR_DEVICE_ID = 2; // 2 bytes
  static const uint16_t EEPROM_ADDR_PAIRED    = 4; // 1 byte (1 = paired, 0 = unpaired)
  static const uint16_t EEPROM_ADDR_COLOR     = 5; // 1 byte

  uint8_t  _instrumentType;
  uint16_t _deviceId;
  bool     _isPaired;
  uint8_t  _playerColor;
  bool     _isConnected;
  bool     _isPairing;
};

#endif // BAND_DEVICE_MANAGER_H
