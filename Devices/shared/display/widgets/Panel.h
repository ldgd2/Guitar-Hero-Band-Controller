/**
 * ============================================================================
 * GUITAR HERO BAND CONTROLLER - PANEL WIDGET
 * ============================================================================
 * Bordered panel with optional title for consistent screen chrome.
 * Draws a rect and writes the title into the top border area.
 * ============================================================================
 */

#ifndef PANEL_WIDGET_H
#define PANEL_WIDGET_H

#include <Arduino.h>
#include "../gfx/DisplayGfx.h"

class Panel {
private:
  uint8_t _page;
  uint8_t _col;
  uint8_t _width;
  uint8_t _pageSpan;
  const char* _title;

public:
  Panel(uint8_t page = 1, uint8_t col = 2, uint8_t width = 124,
        uint8_t pageSpan = 6, const char* title = nullptr)
    : _page(page), _col(col), _width(width), _pageSpan(pageSpan), _title(title) {}

  void setTitle(const char* t) { _title = t; }
  void setBounds(uint8_t page, uint8_t col, uint8_t width, uint8_t pageSpan) {
    _page = page; _col = col; _width = width; _pageSpan = pageSpan;
  }

  void render(DisplayGfx& gfx) {
    if (!gfx.isAvailable()) return;
    gfx.drawRect(_page, _col, _width, _pageSpan);

    if (_title && _title[0]) {
      // Title sits on the top border line: erase a gap then print
      uint8_t len = strlen(_title);
      uint8_t tx = _col + (_width - len * 6) / 2;
      gfx.clearArea(_page, tx - 2, len * 6 + 4);
      gfx.printAt(_page, tx, _title);
    }
  }
};

#endif // PANEL_WIDGET_H
