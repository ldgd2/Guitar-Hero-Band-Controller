/**
 * ============================================================================
 * GUITAR HERO BAND CONTROLLER - SPINNER WIDGET
 * ============================================================================
 * Animated non-blocking spinner for "busy" states (pairing, compiling,
 * connecting). Cycles through line-rotation frames driven by update().
 * ============================================================================
 */

#ifndef SPINNER_WIDGET_H
#define SPINNER_WIDGET_H

#include <Arduino.h>
#include "../gfx/DisplayGfx.h"

class Spinner {
private:
  static const char* FRAMES[8];
  uint16_t _intervalMs;
  uint32_t _lastStep;
  uint8_t _frame;

public:
  Spinner(uint16_t intervalMs = 120)
    : _intervalMs(intervalMs), _lastStep(0), _frame(0) {}

  void setInterval(uint16_t ms) { _intervalMs = ms; }

  void update(uint32_t nowMs) {
    if (nowMs - _lastStep >= _intervalMs) {
      _lastStep = nowMs;
      _frame = (_frame + 1) % 8;
    }
  }

  void render(DisplayGfx& gfx, uint8_t page, uint8_t col) {
    if (!gfx.isAvailable()) return;
    gfx.printAt(page, col, FRAMES[_frame]);
  }
};

const char* Spinner::FRAMES[8] = { "|", "/", "-", "\\", "|", "/", "-", "\\" };

#endif // SPINNER_WIDGET_H
