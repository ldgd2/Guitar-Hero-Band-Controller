#ifndef I_ANALOG_SAMPLER_H
#define I_ANALOG_SAMPLER_H

#include <Arduino.h>

// ============================================================================
// IAnalogSampler - abstraction over the analog front-end.
// Every drum hit (pad or analog kick) reads raw ADC counts through this
// interface, so the DSP layer never knows whether the signal comes from a
// mux, an MCP3008 or a direct ADC pin.
// ============================================================================
class IAnalogSampler {
public:
  virtual ~IAnalogSampler() {}

  // Returns raw ADC counts for the given logical channel.
  // The meaning of "channel" depends on the implementation:
  //   AnalogMux   -> mux select line pattern (0-15)
  //   MCP3008     -> CH0..CH7
  //   InternalAdc -> analog pin number (A0, A1, ...)
  virtual uint16_t readChannel(uint8_t channel) = 0;
};

#endif // I_ANALOG_SAMPLER_H
