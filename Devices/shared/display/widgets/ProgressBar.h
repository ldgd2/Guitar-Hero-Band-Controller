/**
 * ============================================================================
 * GUITAR HERO BAND CONTROLLER - PROGRESS BAR WIDGET
 * ============================================================================
 * Reusable dynamic bar widget for velocities, battery levels, calibration,
 * or whammy bar tension.
 * ============================================================================
 */

#ifndef PROGRESS_BAR_WIDGET_H
#define PROGRESS_BAR_WIDGET_H

#include <Arduino.h>
#include "../gfx/DisplayGfx.h"

class ProgressBar {
private:
  uint8_t _page;
  uint8_t _col;
  uint8_t _width;
  uint8_t _percent;
  const char* _label;

public:
  ProgressBar(uint8_t page = 4, uint8_t col = 4, uint8_t width = 120, const char* label = nullptr)
    : _page(page), _col(col), _width(width), _percent(0), _label(label) {}

  void setPosition(uint8_t page, uint8_t col, uint8_t width) {
    _page = page;
    _col = col;
    _width = width;
  }

  void setLabel(const char* label) {
    _label = label;
  }

  void setPercent(uint8_t percent) {
    _percent = (percent > 100) ? 100 : percent;
  }

  void setValue(uint16_t value, uint16_t maxValue) {
    if (maxValue == 0) {
      _percent = 0;
    } else {
      _percent = (static_cast<uint32_t>(value) * 100) / maxValue;
      if (_percent > 100) _percent = 100;
    }
  }

  uint8_t getPercent() const { return _percent; }

  void render(DisplayGfx& gfx) {
    if (!gfx.isAvailable()) return;

    uint8_t barCol = _col;
    uint8_t barWidth = _width;

    if (_label) {
      gfx.setCursor(_page, _col);
      gfx.print(_label);
      uint8_t labelLen = strlen(_label);
      uint8_t labelPx = labelLen * (Font5x7::CHAR_WIDTH + Font5x7::CHAR_SPACING) + 4;
      if (barWidth > labelPx) {
        barCol = _col + labelPx;
        barWidth = _width - labelPx;
      }
    }

    gfx.drawProgressBar(_page, barCol, barWidth, _percent);
  }
};

#endif // PROGRESS_BAR_WIDGET_H
