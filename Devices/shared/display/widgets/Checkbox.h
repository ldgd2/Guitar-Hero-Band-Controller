/**
 * ============================================================================
 * GUITAR HERO BAND CONTROLLER - CHECKBOX WIDGET
 * ============================================================================
 * Boolean toggle indicator "[x]" / "[ ]" for settings menus.
 * ============================================================================
 */

#ifndef CHECKBOX_WIDGET_H
#define CHECKBOX_WIDGET_H

#include <Arduino.h>
#include "../gfx/DisplayGfx.h"

class Checkbox {
private:
  bool _checked;

public:
  Checkbox(bool checked = false) : _checked(checked) {}

  void setChecked(bool on) { _checked = on; }
  bool isChecked() const { return _checked; }
  void toggle() { _checked = !_checked; }

  // Renders "[x]" or "[ ]" at page/col. Returns width used (~18px).
  void render(DisplayGfx& gfx, uint8_t page, uint8_t col) {
    if (!gfx.isAvailable()) return;
    gfx.printAt(page, col, _checked ? "[x]" : "[ ]");
  }
};

#endif // CHECKBOX_WIDGET_H
