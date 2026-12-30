/**
 * ============================================================================
 * GUITAR HERO BAND CONTROLLER - STATUS BAR WIDGET
 * ============================================================================
 * Clean header component displaying instrument/system title and divider.
 * Designed with strict neutral styling (clean lines, no neon, no pseudo-icons).
 * ============================================================================
 */

#ifndef STATUS_BAR_WIDGET_H
#define STATUS_BAR_WIDGET_H

#include <Arduino.h>
#include "../gfx/DisplayGfx.h"

class StatusBar {
private:
  const char* _title;
  const char* _badge;

public:
  StatusBar(const char* title = "[BAND CONTROLLER]", const char* badge = nullptr)
    : _title(title), _badge(badge) {}

  void setTitle(const char* title) { _title = title; }
  void setBadge(const char* badge) { _badge = badge; }

  void render(DisplayGfx& gfx) {
    if (!gfx.isAvailable()) return;

    // Line 0: Header text
    gfx.setCursor(0, 4);
    if (_title) {
      gfx.print(_title);
    }

    if (_badge) {
      // Calculate position for right-aligned badge
      uint8_t badgeLen = strlen(_badge);
      uint8_t badgeWidth = badgeLen * (Font5x7::CHAR_WIDTH + Font5x7::CHAR_SPACING);
      if (badgeWidth < 120) {
        gfx.setCursor(0, 124 - badgeWidth);
        gfx.print(_badge);
      }
    }

    // Line 1: Clean divider line
    gfx.drawHLine(1, 0, 128, 0x01);
  }
};

#endif // STATUS_BAR_WIDGET_H
