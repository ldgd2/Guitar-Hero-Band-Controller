/**
 * ============================================================================
 * GUITAR HERO BAND CONTROLLER - EQUALIZER WIDGET
 * ============================================================================
 * Animated equalizer bars for boot/splash/music-vibe screens.
 * Deterministic pseudo-random heights driven by update() - no delay().
 * ============================================================================
 */

#ifndef EQUALIZER_WIDGET_H
#define EQUALIZER_WIDGET_H

#include <Arduino.h>
#include "../gfx/DisplayGfx.h"

class Equalizer {
private:
  static const uint8_t BAR_COUNT = 12;
  static const uint16_t STEP_MS = 90;

  uint8_t _page;
  uint8_t _col;
  uint8_t _width;      // total width in px
  uint8_t _heights[BAR_COUNT];
  uint16_t _intervalMs;
  uint32_t _lastStep;
  uint16_t _seed;

public:
  Equalizer(uint8_t page = 0, uint8_t col = 0, uint8_t width = 96,
            uint16_t intervalMs = STEP_MS)
    : _page(page), _col(col), _width(width),
      _intervalMs(intervalMs), _lastStep(0), _seed(0xACE1) {
    for (uint8_t i = 0; i < BAR_COUNT; i++) _heights[i] = 0;
  }

  void setPosition(uint8_t page, uint8_t col, uint8_t width) {
    _page = page;
    _col = col;
    _width = width;
  }

  void setInterval(uint16_t ms) { _intervalMs = ms; }

  void reset() {
    _seed = 0xACE1;
    for (uint8_t i = 0; i < BAR_COUNT; i++) _heights[i] = 0;
  }

  void update(uint32_t nowMs) {
    if (nowMs - _lastStep < _intervalMs) return;
    _lastStep = nowMs;

    // xorshift-ish LFSR for cheap deterministic randomness
    _seed ^= _seed << 7;
    _seed ^= _seed >> 9;
    _seed ^= _seed << 8;

    for (uint8_t i = 0; i < BAR_COUNT; i++) {
      uint8_t h = (_seed >> (i % 13)) & 0x07;      // 0..7
      // Smooth: average of previous and new target
      _heights[i] = (_heights[i] + h + 1) / 2;
      if (_heights[i] > 7) _heights[i] = 7;
    }
  }

  void render(DisplayGfx& gfx) {
    if (!gfx.isAvailable()) return;

    // Erase strip first
    gfx.clearArea(_page, _col, _width);

    uint8_t barW = _width / BAR_COUNT;             // px per bar slot
    for (uint8_t i = 0; i < BAR_COUNT; i++) {
      uint8_t h = _heights[i];                     // 0..7 -> mask bits
      if (h == 0) continue;
      // bottom-aligned: fill bits (8-h)..7
      uint8_t mask = (uint8_t)(0xFF << (8 - h));
      uint8_t x = _col + i * barW;
      // Bar occupies barW-1 px to keep 1px gap
      gfx.drawBox(_page, x, barW > 1 ? barW - 1 : 1, mask);
    }
  }
};

#endif // EQUALIZER_WIDGET_H
