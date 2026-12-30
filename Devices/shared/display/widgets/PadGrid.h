/**
 * ============================================================================
 * GUITAR HERO BAND CONTROLLER - PAD GRID WIDGET
 * ============================================================================
 * Visual drum-kit pad grid for hit feedback (test mode, now-playing,
 * performance monitor). Each pad lights up briefly when triggered.
 * ============================================================================
 */

#ifndef PAD_GRID_WIDGET_H
#define PAD_GRID_WIDGET_H

#include <Arduino.h>
#include "../gfx/DisplayGfx.h"

class PadGrid {
public:
  static const uint8_t MAX_PADS = 8;

private:
  // Layout: 2 rows x 4 cols of pad cells
  static const uint8_t COLS = 4;
  static const uint8_t PAD_W = 26;   // px
  static const uint8_t PAD_H_PAGES = 2; // 16px tall
  static const uint8_t GAP = 4;

  uint8_t _page;
  uint8_t _col;
  uint8_t _padCount;
  const char* _labels[MAX_PADS];
  uint16_t _flashUntil[MAX_PADS];  // tick counters (relative)
  uint16_t _tick;

public:
  PadGrid(uint8_t page = 1, uint8_t col = 4, uint8_t padCount = 5)
    : _page(page), _col(col),
      _padCount(padCount > MAX_PADS ? MAX_PADS : padCount),
      _tick(0) {
    for (uint8_t i = 0; i < MAX_PADS; i++) {
      _labels[i] = nullptr;
      _flashUntil[i] = 0;
    }
  }

  void setPosition(uint8_t page, uint8_t col) { _page = page; _col = col; }

  void setPadCount(uint8_t n) {
    _padCount = (n > MAX_PADS) ? MAX_PADS : n;
  }

  void setPadLabel(uint8_t pad, const char* label) {
    if (pad < MAX_PADS) _labels[pad] = label;
  }

  // Call when a pad hit arrives - lights it for ~300ms
  void trigger(uint8_t pad) {
    if (pad < MAX_PADS) _flashUntil[pad] = _tick + 3;
  }

  void update(uint32_t nowMs) {
    // ~100ms per tick for flash decay
    static uint32_t last = 0;
    if (nowMs - last >= 100) {
      last = nowMs;
      _tick++;
    }
  }

  void render(DisplayGfx& gfx) {
    if (!gfx.isAvailable()) return;

    for (uint8_t i = 0; i < _padCount; i++) {
      uint8_t row = i / COLS;
      uint8_t colIdx = i % COLS;
      uint8_t px = _col + colIdx * (PAD_W + GAP);
      uint8_t py = _page + row * (PAD_H_PAGES * 8 / 8 + 1); // +1 page gap

      bool lit = (_flashUntil[i] > _tick);
      uint8_t pattern = lit ? 0xFF : 0x01;

      // Pad cell: border box, filled when lit
      gfx.drawRect(py, px, PAD_W, PAD_H_PAGES);
      if (lit) {
        gfx.fillRect(py + 1, px + 1, PAD_W - 2, PAD_H_PAGES - 1, 0x7E);
      }

      // Label centered at bottom of cell
      if (_labels[i]) {
        uint8_t len = strlen(_labels[i]);
        uint8_t tx = px + (PAD_W - len * 6) / 2;
        gfx.printAt(py + PAD_H_PAGES, tx, _labels[i]);
      }
    }
  }
};

#endif // PAD_GRID_WIDGET_H
