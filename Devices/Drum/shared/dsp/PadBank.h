#ifndef PAD_BANK_H
#define PAD_BANK_H

#include <Arduino.h>
#include "../DrumKit.h"
#include "../adc/IAnalogSampler.h"
#include "PadChannel.h"

// Event emitted by a confirmed pad hit
struct PadEvent {
  uint8_t  padIndex;      // 0..numPads-1
  uint8_t  velocity;      // 1-255
  uint16_t peak;          // raw ADC peak (for debug/serial)
  uint8_t  outBit;        // packet bit index to set
};

// ============================================================================
// PadBank - owns N PadChannel instances (one per configured analog pad) and
// scans them all every cycle. Every pad has fully independent DSP state:
// ANY combination of simultaneous hits registers, zero blocking.
// ============================================================================
class PadBank {
public:
  void begin(const DrumKitConfig& cfg);

  // Scan all pads once. Fills `out` with confirmed hits, returns count.
  uint8_t scan(IAnalogSampler* sampler, uint32_t nowUs, uint32_t nowMs,
               PadEvent* out, uint8_t maxEvents);

  // Calibration API (hit index == pad index)
  void setThresholds(uint8_t pad, uint16_t minThreshold, uint16_t maxThreshold);
  void setRetriggerMs(uint8_t pad, uint8_t ms);
  PadChannel& channel(uint8_t pad) { return _channels[pad]; }

  uint8_t count() const { return _numPads; }
  const PadConfig& config(uint8_t pad) const { return _configs[pad]; }

private:
  PadChannel  _channels[DRUM_MAX_PADS];
  PadConfig   _configs[DRUM_MAX_PADS];
  uint8_t     _numPads;
};

#endif // PAD_BANK_H
