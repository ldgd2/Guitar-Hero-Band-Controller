/**
 * ============================================================================
 * GUITAR HERO BAND CONTROLLER - BIG TEXT RENDERER
 * ============================================================================
 * Scaled-up text (2x, 3x...) for splash numbers, hit feedback and titles.
 * Built on Font5x7 columns - each source pixel becomes `scale` device pixels.
 * ============================================================================
 */

#ifndef BIG_TEXT_WIDGET_H
#define BIG_TEXT_WIDGET_H

#include <Arduino.h>
#include "../gfx/DisplayGfx.h"
#include "../gfx/Font5x7.h"

class BigText {
private:
  uint8_t _scale;

public:
  BigText(uint8_t scale = 2) : _scale(scale < 1 ? 1 : scale) {}

  void setScale(uint8_t s) { _scale = (s < 1) ? 1 : s; }
  uint8_t scale() const { return _scale; }

  // Width in px of one char at current scale (incl. letter gap)
  uint8_t charWidth() const {
    return (Font5x7::CHAR_WIDTH + Font5x7::CHAR_SPACING) * _scale;
  }

  // Pixel height of one char at current scale
  uint8_t charHeight() const { return 8 * _scale; }

  /**
   * Prints a string with top-left corner at (page, col).
   * Returns the column after the last char (for chaining).
   */
  uint8_t print(DisplayGfx& gfx, uint8_t page, uint8_t col, const char* str) {
    if (!gfx.isAvailable() || !str) return col;
    IDisplayDriver* drv = gfx.getDriver();
    if (!drv) return col;

    uint8_t x = col;
    for (const char* p = str; *p; p++) {
      char c = *p;
      for (uint8_t srcCol = 0; srcCol < Font5x7::CHAR_WIDTH; srcCol++) {
        uint8_t colData = Font5x7::getColumn(c, srcCol);
        for (uint8_t srcRow = 0; srcRow < 8; srcRow++) {
          if (!(colData & (1 << srcRow))) continue;
          // Source pixel -> _scale x _scale block of device pixels
          for (uint8_t dy = 0; dy < _scale; dy++) {
            uint16_t devRow = (uint16_t)srcRow * _scale + dy;
            uint8_t targetPage = page + (uint8_t)(devRow / 8);
            if (targetPage >= drv->pages()) break;
            uint8_t bitInPage = devRow % 8;
            gfx.setCursor(targetPage, x);
            for (uint8_t dx = 0; dx < _scale; dx++) {
              drv->writeData(1 << bitInPage);
            }
          }
        }
        x += _scale;
      }
      x += Font5x7::CHAR_SPACING * _scale; // letter gap
    }
    return x;
  }
};

#endif // BIG_TEXT_WIDGET_H
