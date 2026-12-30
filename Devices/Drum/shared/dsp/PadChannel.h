#ifndef PAD_CHANNEL_H
#define PAD_CHANNEL_H

#include <Arduino.h>
#include "../DrumKit.h"

// ============================================================================
// PadChannel - per-channel piezo DSP state machine.
//
// ATTACK DETECTION (zero added latency philosophy):
//   1. Each scan compares the raw ADC value against a dynamic threshold.
//   2. On threshold break, the channel enters a short peak-capture window
//      (PEAK_SCAN_WINDOW_US = 800us) and records the maximum sample.
//   3. When the window closes, the hit is CONFIRMED with a velocity mapped
//      from the captured peak.
//
// The only latency is that 800us integration window - it exists to measure
// velocity accurately, not to delay detection. Nothing waits for the signal
// to decay (that is what made the old buffer-based approaches laggy).
//
// ANTI-BOUNCE (per channel, never global):
//   After a confirmed hit, the dynamic threshold jumps to 45% of the peak
//   and decays linearly back to thresholdMin over retriggerMs. This kills
//   the piezo's own ring-down on THIS channel only - every other channel
//   keeps its own independent state, so full combos always register.
// ============================================================================
class PadChannel {
public:
  void configure(uint16_t thresholdMin, uint16_t thresholdMax, uint8_t retriggerMs);

  // Feed one raw ADC sample. Returns true exactly once per confirmed hit;
  // the velocity is then available in hitVelocity and the raw peak in
  // lastPeak (both stay valid until the next hit on this channel).
  bool poll(uint16_t rawValue, uint32_t nowUs, uint32_t nowMs);

  // Runtime calibration (dev protocol / auto-calibration)
  void setThresholds(uint16_t minThreshold, uint16_t maxThreshold);
  void setRetriggerMs(uint8_t ms);
  uint16_t thresholdMin() const { return _thresholdMin; }

  // Last confirmed hit data
  uint8_t  hitVelocity;
  uint16_t lastPeak;
  uint32_t lastHitMs;

private:
  uint8_t calculateVelocity(uint16_t peak) const;
  void decayDynamicThreshold(uint32_t nowMs);

  uint16_t _thresholdMin;
  uint16_t _thresholdMax;
  uint8_t  _retriggerMs;

  // DSP state
  uint16_t _dynamicThreshold;
  uint16_t _currentPeak;
  uint32_t _strikeStartUs;
  bool     _isSamplingPeak;
};

#endif // PAD_CHANNEL_H
