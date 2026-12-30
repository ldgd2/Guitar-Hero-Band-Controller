/**
 * ============================================================================
 * GUITAR HERO BAND CONTROLLER - MENU SCREEN (OLED SETTINGS MENU)
 * ============================================================================
 * Generic on-device settings menu for 128x64 OLED displays.
 *
 * - Scrollable list of items, each with a label and a live value
 * - Cursor navigation (UP/DOWN), value adjust (LEFT/RIGHT), select/confirm
 * - All callbacks receive a user context pointer - the screen stays generic
 * - Non-blocking: rendering is driven by DisplayEngine's rate limiter
 * ============================================================================
 */

#ifndef MENU_SCREEN_H
#define MENU_SCREEN_H

#include <Arduino.h>
#include "IScreen.h"
#include "../widgets/StatusBar.h"

class MenuScreen : public IScreen {
public:
  static const uint8_t MAX_ITEMS   = 8;
  static const uint8_t VISIBLE_ROWS = 6;   // pages 2..7 on a 128x64 display
  static const uint8_t FIRST_ROW_PAGE = 2;

  // One menu row. All callbacks are optional except getValue may be null.
  struct Item {
    const char* label;
    const char* (*getValue)(void* ctx);        // live value text (right aligned)
    void (*onAdjust)(void* ctx, int8_t dir);   // LEFT(-1) / RIGHT(+1)
    void (*onSelect)(void* ctx);               // confirm press
  };

  MenuScreen(const char* title = "[MENU]")
    : _title(title), _items(nullptr), _count(0), _cursor(0), _scroll(0), _ctx(nullptr) {}

  void setItems(Item* items, uint8_t count, void* ctx = nullptr) {
    _items = items;
    _count = (count > MAX_ITEMS) ? MAX_ITEMS : count;
    _ctx = ctx;
    if (_cursor >= _count) _cursor = (_count > 0) ? _count - 1 : 0;
    _scroll = 0;
  }

  uint8_t cursor() const { return _cursor; }
  uint8_t count() const { return _count; }

  // Navigation API - call from button handlers in the main loop
  void moveCursor(int8_t dir) {
    if (_count == 0) return;
    if (dir < 0) {
      if (_cursor > 0) _cursor--;
    } else {
      if (_cursor < _count - 1) _cursor++;
    }
    // Keep cursor inside the visible window
    if (_cursor < _scroll) _scroll = _cursor;
    if (_cursor >= _scroll + VISIBLE_ROWS) _scroll = _cursor - VISIBLE_ROWS + 1;
  }

  void adjust(int8_t dir) {
    if (_items && _cursor < _count && _items[_cursor].onAdjust) {
      _items[_cursor].onAdjust(_ctx, dir);
    }
  }

  void select() {
    if (_items && _cursor < _count && _items[_cursor].onSelect) {
      _items[_cursor].onSelect(_ctx);
    }
  }

  /**
   * Panel-style activation: fires onSelect if defined, otherwise cycles the
   * value forward via onAdjust(+1). For 2-button panels (no LEFT/RIGHT).
   */
  void activate() {
    if (!_items || _cursor >= _count) return;
    Item& it = _items[_cursor];
    if (it.onSelect) {
      it.onSelect(_ctx);
    } else if (it.onAdjust) {
      it.onAdjust(_ctx, +1);
    }
  }

  void render(DisplayGfx& gfx) override {
    if (!gfx.isAvailable()) return;

    gfx.clear();

    // Header
    gfx.setCursor(0, 4);
    if (_title) gfx.print(_title);
    gfx.drawHLine(1, 0, 128, 0x01);

    if (!_items || _count == 0) {
      gfx.setCursor(3, 10);
      gfx.print("(VACIO)");
      return;
    }

    // Visible rows
    for (uint8_t row = 0; row < VISIBLE_ROWS; row++) {
      uint8_t idx = _scroll + row;
      if (idx >= _count) break;

      uint8_t page = FIRST_ROW_PAGE + row;
      bool isCursor = (idx == _cursor);

      // Cursor marker
      gfx.setCursor(page, 2);
      gfx.print(isCursor ? ">" : " ");

      // Label
      gfx.setCursor(page, 8);
      if (_items[idx].label) gfx.print(_items[idx].label);

      // Right-aligned live value
      const char* val = (_items[idx].getValue) ? _items[idx].getValue(_ctx) : nullptr;
      if (val && val[0]) {
        uint8_t len = strlen(val);
        uint8_t col = 124 - len * (Font5x7::CHAR_WIDTH + Font5x7::CHAR_SPACING);
        if (col < 60) col = 60; // never overlap the label
        gfx.setCursor(page, col);
        gfx.print(val);
      }
    }
  }

private:
  const char* _title;
  Item* _items;
  uint8_t _count;
  uint8_t _cursor;
  uint8_t _scroll;
  void* _ctx;
};

#endif // MENU_SCREEN_H
