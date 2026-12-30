#ifndef ANALOG_MUX_H
#define ANALOG_MUX_H

#include <Arduino.h>
#include "IAnalogSampler.h"

// ============================================================================
// AnalogMux - 74HC4051/74HC4067 analog multiplexer driver.
// One ADC pin reads N piezo channels by switching S0..S3.
// Includes the anti-ghosting double read: a dummy conversion discharges the
// ADC sample-and-hold capacitance before the real reading.
// ============================================================================
class AnalogMux : public IAnalogSampler {
public:
  void begin(uint8_t s0, uint8_t s1, uint8_t s2, uint8_t s3, uint8_t sig);

  uint16_t readChannel(uint8_t channel) override;

private:
  void selectChannel(uint8_t channel);

  uint8_t _s0, _s1, _s2, _s3, _sig;
};

#endif // ANALOG_MUX_H
