#include "BatteryManager.h"

BatteryManager::BatteryManager()
#if defined(A7)
  : _pinBattery(A7),
#elif defined(A3)
  : _pinBattery(A3),
#else
  : _pinBattery(0),
#endif
    _criticalADC(BAND_DEFAULT_BATT_CRITICAL_ADC),
    _lowADC(BAND_DEFAULT_BATT_LOW_ADC),
    _checkIntervalMs(5000),
    _lastCheckTime(0),
    _lastADC(1023),
    _isCritical(false),
    _isLow(false) {}

void BatteryManager::begin(uint8_t pinBattery, uint16_t criticalADC, uint16_t lowADC, uint32_t checkIntervalMs) {
  _pinBattery = pinBattery;
  _criticalADC = criticalADC;
  _lowADC = lowADC;
  _checkIntervalMs = checkIntervalMs;
  _lastCheckTime = millis();
  _lastADC = readRawADC();
}

uint16_t BatteryManager::readRawADC() {
  return analogRead(_pinBattery);
}

bool BatteryManager::update(LEDManager* led) {
  uint32_t now = millis();
  if (now - _lastCheckTime < _checkIntervalMs) {
    return false;
  }
  _lastCheckTime = now;

  _lastADC = readRawADC();

  if (_lastADC < _criticalADC) {
    _isCritical = true;
    _isLow = true;
    if (led != nullptr) {
      led->setAnimation(ANIM_DEAD_BATTERY);
    }
  } else if (_lastADC < _lowADC) {
    _isLow = true;
    _isCritical = false;
  } else {
    _isLow = false;
    _isCritical = false;
  }

  return true;
}
