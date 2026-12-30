#ifndef INTERNAL_ADC_H
#define INTERNAL_ADC_H

#include <Arduino.h>
#include "IAnalogSampler.h"

// ============================================================================
// InternalAdc - direct analogRead() on MCU pins (no mux, no external ADC).
// Channel = analog pin number (A0, A1, ...). Useful for small kits where
// every piezo has its own ADC pin.
// ============================================================================
class InternalAdc : public IAnalogSampler {
public:
  uint16_t readChannel(uint8_t channel) override {
    return analogRead(channel);
  }
};

#endif // INTERNAL_ADC_H
