/**
 * ============================================================================
 * GUITAR HERO BAND CONTROLLER - SIGNAL BARS WIDGET
 * ============================================================================
 * Vertical signal-strength indicator (0-4 levels), bottom-aligned bars.
 * Each bar is 3px wide with 1px gap. Level heights: 0,2,4,6,8 px.
 * ============================================================================
 */

#ifndef SIGNAL_BARS_WIDGET_H
#define SIGNAL_BARS_WIDGET_H

#include <Arduino.h>
#include "../gfx/DisplayGfx.h"

class SignalBars {
private:
  // bitmask for bottom-aligned heights in an 8px page (bit7 = bottom row)
  static const uint8_t LEVEL_MASK[5]; // level -> column mask
  uint8_t _page;
  uint8_t _col;
  uint8_t _level;      // 0..4
  uint8_t _barCount;

public:
  SignalBars(uint8_t page = 0, uint8_t col = 0, uint8_t barCount = 4)
    : _page(page), _col(col), _level(0), _barCount(barCount > 4 ? 4 : barCount) {}

  void setPosition(uint8_t page, uint8_t col) {
    _page = page;
    _col = col;
  }

  void setLevel(uint8_t level) {
    _level = (level > 4) ? 4 : level;
  }

  uint8_t getLevel() const { return _level; }

  void render(DisplayGfx& gfx) {
    if (!gfx.isAvailable()) return;

    // Erase area first (bars are variable height)
    gfx.clearArea(_page, _col, _barCount * 4 - 1);

    for (uint8_t b = 0; b < _level; b++) {
      uint8_t barCol = _col + b * 4;
      gfx.drawBox(_page, barCol, 3, LEVEL_MASK[b + 1]);
    }
  }
};

const uint8_t SignalBars::LEVEL_MASK[5] = { 0x00, 0xC0, 0xF0, 0xFC, 0xFF };

#endif // SIGNAL_BARS_WIDGET_H
