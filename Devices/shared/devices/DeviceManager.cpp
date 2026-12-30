#include "DeviceManager.h"

DeviceManager::DeviceManager()
  : _instrumentType(INST_UNKNOWN),
    _deviceId(0),
    _isPaired(false),
    _playerColor(0),
    _isConnected(false),
    _isPairing(false) {}

void DeviceManager::begin(uint8_t instrumentType, uint8_t defaultColor) {
  _instrumentType = instrumentType;
  loadSettings(defaultColor);
}

void DeviceManager::loadSettings(uint8_t defaultColor) {
  uint16_t magic = 0;
  EEPROM.get(EEPROM_ADDR_MAGIC, magic);

  if (magic != BAND_EEPROM_MAGIC) {
    // Generate new random device ID from floating analog noise
#if defined(A6) && defined(A7)
    randomSeed(analogRead(A6) ^ analogRead(A7) ^ micros());
#elif defined(A0)
    randomSeed(analogRead(A0) ^ micros());
#else
    randomSeed(micros());
#endif
    _deviceId = (uint16_t)random(0x1000, 0xFFFF);
    _isPaired = false;
    _playerColor = defaultColor;
    saveSettings();
  } else {
    EEPROM.get(EEPROM_ADDR_DEVICE_ID, _deviceId);
    _isPaired = (EEPROM.read(EEPROM_ADDR_PAIRED) == 1);
    _playerColor = EEPROM.read(EEPROM_ADDR_COLOR);
    if (_playerColor == 0 && defaultColor != 0) {
      _playerColor = defaultColor;
    }
  }
}

void DeviceManager::saveSettings() {
  uint16_t magic = BAND_EEPROM_MAGIC;
  EEPROM.put(EEPROM_ADDR_MAGIC, magic);
  EEPROM.put(EEPROM_ADDR_DEVICE_ID, _deviceId);
  EEPROM.write(EEPROM_ADDR_PAIRED, _isPaired ? 1 : 0);
  EEPROM.write(EEPROM_ADDR_COLOR, _playerColor);
}

void DeviceManager::resetPairing() {
  _isPaired = false;
  _isConnected = false;
  _isPairing = false;
  saveSettings();
}

void DeviceManager::setPaired(bool paired, uint8_t colorCode) {
  _isPaired = paired;
  if (colorCode != 0) {
    _playerColor = colorCode;
  }
  saveSettings();
}

const char* DeviceManager::getInstrumentName() const {
  switch (_instrumentType) {
    case INST_GUITAR: return "Guitar";
    case INST_BASS:   return "Bass";
    case INST_DRUM:   return "Drum";
    case INST_MIC:    return "Microphone";
    case INST_KEYS:   return "Keyboard";
    default:          return "Unknown";
  }
}
