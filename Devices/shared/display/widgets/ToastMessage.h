/**
 * ============================================================================
 * GUITAR HERO BAND CONTROLLER - TOAST NOTIFICATION WIDGET
 * ============================================================================
 * Non-blocking temporary overlay banner. Displays events (e.g. profile toggle,
 * calibration saved, pairing success) for a specified duration without
 * blocking main MCU execution loops.
 * ============================================================================
 */

#ifndef TOAST_MESSAGE_WIDGET_H
#define TOAST_MESSAGE_WIDGET_H

#include <Arduino.h>
#include "../gfx/DisplayGfx.h"

class ToastMessage {
private:
  const char* _title;
  const char* _message;
  const char* _subtext;
  uint32_t _startTime;
  uint16_t _durationMs;
  bool _active;

public:
  ToastMessage()
    : _title(nullptr), _message(nullptr), _subtext(nullptr),
      _startTime(0), _durationMs(0), _active(false) {}

  void show(const char* title, const char* message, const char* subtext = nullptr, uint16_t durationMs = 2000) {
    _title = title;
    _message = message;
    _subtext = subtext;
    _durationMs = durationMs;
    _startTime = millis();
    _active = true;
  }

  void dismiss() {
    _active = false;
  }

  bool isActive() const {
    return _active;
  }

  void update(uint32_t nowMs) {
    if (!_active) return;
    if (nowMs - _startTime >= _durationMs) {
      _active = false;
    }
  }

  void render(DisplayGfx& gfx) {
    if (!_active || !gfx.isAvailable()) return;

    gfx.clear();

    // Line 0: Notification header
    if (_title) {
      gfx.setCursor(0, 8);
      gfx.print(_title);
    }

    // Line 1: Divider
    gfx.drawHLine(1, 0, 128, 0x01);

    // Line 3: Main message
    if (_message) {
      gfx.setCursor(3, 8);
      gfx.print(_message);
    }

    // Line 5: Subtext / Detail
    if (_subtext) {
      gfx.setCursor(5, 12);
      gfx.print("> ");
      gfx.print(_subtext);
    }

    // Line 7: Footer divider / dismiss hint
    gfx.drawHLine(7, 0, 128, 0x01);
  }
};

#endif // TOAST_MESSAGE_WIDGET_H
