#include "PadChannel.h"

void PadChannel::configure(uint16_t thresholdMin, uint16_t thresholdMax, uint8_t retriggerMs) {
  _thresholdMin = thresholdMin;
  _thresholdMax = thresholdMax;
  _retriggerMs  = retriggerMs;

  _dynamicThreshold = _thresholdMin;
  _currentPeak = 0;
  _strikeStartUs = 0;
  _isSamplingPeak = false;
  hitVelocity = 0;
  lastPeak = 0;
  lastHitMs = 0;
}

void PadChannel::setThresholds(uint16_t minThreshold, uint16_t maxThreshold) {
  _thresholdMin = minThreshold;
  _thresholdMax = maxThreshold;
  if (_dynamicThreshold < _thresholdMin) _dynamicThreshold = _thresholdMin;
}

void PadChannel::setRetriggerMs(uint8_t ms) {
  _retriggerMs = ms;
}

void PadChannel::decayDynamicThreshold(uint32_t nowMs) {
  if (_dynamicThreshold <= _thresholdMin) return;

  uint32_t elapsed = nowMs - lastHitMs;
  if (elapsed >= _retriggerMs) {
    _dynamicThreshold = _thresholdMin;
    return;
  }
  // Linear decay of the excess over thresholdMin across the retrigger window
  uint16_t excess = _dynamicThreshold - _thresholdMin;
  uint16_t step = (uint16_t)((uint32_t)excess * (elapsed + 2) / _retriggerMs);
  _dynamicThreshold -= min(step, excess);
}

uint8_t PadChannel::calculateVelocity(uint16_t peak) const {
  if (peak <= _thresholdMin) return 1;
  if (peak >= _thresholdMax) return 255;

  uint32_t scaled = (uint32_t)(peak - _thresholdMin) * 254 / (_thresholdMax - _thresholdMin) + 1;
  return (uint8_t)scaled;
}

bool PadChannel::poll(uint16_t rawValue, uint32_t nowUs, uint32_t nowMs) {
  // A. Dynamic threshold decay (anti-bounce of THIS channel's own ring-down)
  decayDynamicThreshold(nowMs);

  if (!_isSamplingPeak) {
    // Idle: watching for the attack transient to break the threshold
    if (rawValue >= _dynamicThreshold) {
      _isSamplingPeak = true;
      _strikeStartUs = nowUs;
      _currentPeak = rawValue;
    }
    return false;
  }

  // B. Inside the peak-capture window: track the maximum sample
  if (rawValue > _currentPeak) {
    _currentPeak = rawValue;
  }

  // C. Window elapsed -> confirm the hit
  if (nowUs - _strikeStartUs >= PEAK_SCAN_WINDOW_US) {
    hitVelocity = calculateVelocity(_currentPeak);
    lastPeak = _currentPeak;
    lastHitMs = nowMs;

    // Anti-bounce: jump threshold to 45% of the strike peak, decays over
    // retriggerMs. Only affects THIS channel.
    _dynamicThreshold = (uint16_t)(((uint32_t)_currentPeak * 45) / 100);
    if (_dynamicThreshold < _thresholdMin) _dynamicThreshold = _thresholdMin;

    _isSamplingPeak = false;
    _currentPeak = 0;
    return true;
  }

  return false;
}
