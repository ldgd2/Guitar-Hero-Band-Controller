/**
 * ============================================================================
 * GUITAR HERO BAND CONTROLLER - BATTERY ICON WIDGET
 * ============================================================================
 * Battery outline + fill level, drawn with DisplayGfx primitives.
 * 16px wide x 8px tall on a single page. Optional percent text.
 * ============================================================================
 */

#ifndef BATTERY_ICON_WIDGET_H
#define BATTERY_ICON_WIDGET_H

#include <Arduino.h>
#include "../gfx/DisplayGfx.h"

class BatteryIcon {
private:
  uint8_t _page;
  uint8_t _col;
  uint8_t _percent;
  bool _showPercent;

public:
  BatteryIcon(uint8_t page = 0, uint8_t col = 0, bool showPercent = false)
    : _page(page), _col(col), _percent(0), _showPercent(showPercent) {}

  void setPosition(uint8_t page, uint8_t col) {
    _page = page;
    _col = col;
  }

  void setPercent(uint8_t percent) {
    _percent = (percent > 100) ? 100 : percent;
  }

  void setShowPercent(bool show) { _showPercent = show; }

  uint8_t getPercent() const { return _percent; }

  void render(DisplayGfx& gfx) {
    if (!gfx.isAvailable()) return;

    // Body: 14 cols wide, 8px tall (bits 0..7)
    //   top/bottom edges, side columns, positive terminal nub
    gfx.drawHLine(_page, _col, 14, 0x01);        // top edge (bit0)
    gfx.drawHLine(_page, _col, 14, 0x80);        // bottom edge (bit7)
    gfx.drawBox(_page, _col, 1, 0xFF);           // left edge
    gfx.drawBox(_page, _col + 13, 1, 0xFF);      // right edge
    gfx.drawBox(_page, _col + 14, 1, 0x3C);      // + terminal nub (bits 2..5)

    // Fill: interior cols 1..12 (12 cols), interior bits 1..6 = 0x7E
    uint8_t innerWidth = 12;
    uint8_t fillCols = (static_cast<uint16_t>(innerWidth) * _percent) / 100;
    for (uint8_t i = 0; i < fillCols; i++) {
      gfx.drawBox(_page, _col + 1 + i, 1, 0x7E);
    }

    if (_showPercent) {
      gfx.setCursor(_page, _col + 17);
      gfx.printNumber(_percent);
      gfx.print("%");
    }
  }
};

#endif // BATTERY_ICON_WIDGET_H
