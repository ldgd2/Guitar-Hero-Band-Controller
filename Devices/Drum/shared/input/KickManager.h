#ifndef KICK_MANAGER_H
#define KICK_MANAGER_H

#include <Arduino.h>
#include "../DrumKit.h"
#include "../adc/IAnalogSampler.h"
#include "../dsp/PadChannel.h"

// Event emitted by a confirmed kick hit
struct KickEvent {
  uint8_t kickIndex;     // 0..numKicks-1
  uint8_t velocity;
  uint16_t peak;         // raw peak (analog kicks; 0 for digital)
  uint8_t outBit;        // packet bit index to set
};

// ============================================================================
// KickManager - owns N kick inputs. Each kick is independently configured as:
//   - HIT_TYPE_ANALOG:  a piezo pedal read through the ADC sampler, processed
//                       by its own PadChannel (same attack detection as pads)
//   - HIT_TYPE_DIGITAL: a switch/reed on a GPIO pin (pull-up, active LOW)
//
// Kicks get their own logical hit IDs (numPads + kickIndex) but can share an
// outBit with a pad - e.g. the classic setup where the kick pedal switch and
// a kick-position piezo both feed the same game button.
// ============================================================================
class KickManager {
public:
  void begin(const DrumKitConfig& cfg);

  // Scan all kicks once. Fills `out`, returns count.
  uint8_t scan(IAnalogSampler* sampler, uint32_t nowUs, uint32_t nowMs,
               KickEvent* out, uint8_t maxEvents);

  // Manual injection (external trigger / test)
  void triggerHit(uint8_t kickIndex, uint8_t velocity);

  // Calibration API (only meaningful for analog kicks)
  void setThresholds(uint8_t kick, uint16_t minThreshold, uint16_t maxThreshold);

  uint8_t count() const { return _numKicks; }
  const KickConfig& config(uint8_t kick) const { return _configs[kick]; }

private:
  KickConfig  _configs[DRUM_MAX_KICKS];
  PadChannel  _analogChannels[DRUM_MAX_KICKS]; // only used by analog kicks
  uint32_t    _lastDigitalMs[DRUM_MAX_KICKS];  // retrigger state per kick
  uint8_t     _numKicks;
};

#endif // KICK_MANAGER_H
