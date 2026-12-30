#include "PadBank.h"

void PadBank::begin(const DrumKitConfig& cfg) {
  _numPads = cfg.numPads;
  if (_numPads > DRUM_MAX_PADS) _numPads = DRUM_MAX_PADS;

  for (uint8_t i = 0; i < _numPads; i++) {
    _configs[i] = cfg.pads[i];
    _channels[i].configure(cfg.pads[i].thresholdMin,
                           cfg.pads[i].thresholdMax,
                           cfg.pads[i].retriggerMs);
  }
}

uint8_t PadBank::scan(IAnalogSampler* sampler, uint32_t nowUs, uint32_t nowMs,
                      PadEvent* out, uint8_t maxEvents) {
  uint8_t count = 0;

  for (uint8_t i = 0; i < _numPads; i++) {
    uint16_t raw = sampler->readChannel(_configs[i].adcChannel);

    if (_channels[i].poll(raw, nowUs, nowMs)) {
      if (count < maxEvents) {
        out[count].padIndex = i;
        out[count].velocity = _channels[i].hitVelocity;
        out[count].peak     = _channels[i].lastPeak;
        out[count].outBit   = _configs[i].outBit;
        count++;
      }
    }
  }
  return count;
}

void PadBank::setThresholds(uint8_t pad, uint16_t minThreshold, uint16_t maxThreshold) {
  if (pad < _numPads) {
    _configs[pad].thresholdMin = minThreshold;
    _configs[pad].thresholdMax = maxThreshold;
    _channels[pad].setThresholds(minThreshold, maxThreshold);
  }
}

void PadBank::setRetriggerMs(uint8_t pad, uint8_t ms) {
  if (pad < _numPads) {
    _configs[pad].retriggerMs = ms;
    _channels[pad].setRetriggerMs(ms);
  }
}
