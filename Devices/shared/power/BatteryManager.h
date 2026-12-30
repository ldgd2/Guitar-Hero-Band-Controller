#ifndef BAND_BATTERY_MANAGER_H
#define BAND_BATTERY_MANAGER_H

#include <Arduino.h>
#include "../led/LEDManager.h"

// Default ADC thresholds for 2x 18650 in parallel with 10k/10k divider
#define BAND_DEFAULT_BATT_CRITICAL_ADC  348   // ~3.4V
#define BAND_DEFAULT_BATT_LOW_ADC       378   // ~3.7V
#define BAND_DEFAULT_BATT_OK_ADC        400   // ~3.9V

class BatteryManager {
public:
  BatteryManager();

  void begin(uint8_t pinBattery, 
             uint16_t criticalADC = BAND_DEFAULT_BATT_CRITICAL_ADC,
             uint16_t lowADC = BAND_DEFAULT_BATT_LOW_ADC,
             uint32_t checkIntervalMs = 5000);

  // Periodic check (call in loop)
  bool update(LEDManager* led = nullptr);

  uint16_t readRawADC();
  bool isCritical() const { return _isCritical; }
  bool isLow() const      { return _isLow; }
  uint16_t getLastADC() const { return _lastADC; }

private:
  uint8_t  _pinBattery;
  uint16_t _criticalADC;
  uint16_t _lowADC;
  uint32_t _checkIntervalMs;
  uint32_t _lastCheckTime;
  uint16_t _lastADC;
  bool     _isCritical;
  bool     _isLow;
};

#endif // BAND_BATTERY_MANAGER_H
