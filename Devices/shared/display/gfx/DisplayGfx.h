/**
 * ============================================================================
 * GUITAR HERO BAND CONTROLLER - DISPLAY GRAPHICS ENGINE (GFX)
 * ============================================================================
 * Hardware-independent graphics and text rendering primitives.
 * Operates directly on any IDisplayDriver implementation without allocating
 * a full RAM framebuffer, ensuring 100% compatibility with low-RAM microcontrollers.
 * ============================================================================
 */

#ifndef DISPLAY_GFX_H
#define DISPLAY_GFX_H

#include <Arduino.h>
#include "../core/IDisplayDriver.h"
#include "Font5x7.h"

class DisplayGfx {
private:
  IDisplayDriver* _driver;
  uint8_t _currentPage;
  uint8_t _currentCol;

public:
  DisplayGfx(IDisplayDriver* driver = nullptr)
    : _driver(driver), _currentPage(0), _currentCol(0) {}

  void setDriver(IDisplayDriver* driver) {
    _driver = driver;
  }

  IDisplayDriver* getDriver() const {
    return _driver;
  }

  bool isAvailable() const {
    return _driver && _driver->isAvailable();
  }

  void clear() {
    if (_driver) _driver->clear();
    _currentPage = 0;
    _currentCol = 0;
  }

  void setCursor(uint8_t page, uint8_t col) {
    _currentPage = page;
    _currentCol = col;
    if (_driver) _driver->setCursor(page, col);
  }

  uint8_t getCursorPage() const { return _currentPage; }
  uint8_t getCursorCol() const { return _currentCol; }

  /**
   * Clears a single page row (128x8 strip).
   */
  void clearPage(uint8_t page) {
    if (!_driver || !_driver->isAvailable()) return;
    _driver->setCursor(page, 0);
    for (uint8_t i = 0; i < _driver->width(); i++) {
      _driver->writeData(0x00);
    }
  }

  /**
   * Clears a rectangular window within a specific page.
   */
  void clearArea(uint8_t page, uint8_t col, uint8_t width) {
    if (!_driver || !_driver->isAvailable()) return;
    _driver->setCursor(page, col);
    for (uint8_t i = 0; i < width; i++) {
      _driver->writeData(0x00);
    }
  }

  /**
   * Prints an ASCII string at current cursor position.
   */
  void print(const char* str) {
    if (!_driver || !_driver->isAvailable() || !str) return;

    while (*str) {
      char c = *str++;
      // Auto-wrap check
      if (_currentCol + Font5x7::CHAR_WIDTH >= _driver->width()) {
        _currentPage++;
        _currentCol = 0;
        if (_currentPage >= _driver->pages()) break;
        _driver->setCursor(_currentPage, _currentCol);
      }

      for (uint8_t col = 0; col < Font5x7::CHAR_WIDTH; col++) {
        uint8_t colData = Font5x7::getColumn(c, col);
        _driver->writeData(colData);
        _currentCol++;
      }

      // 1-pixel gap between letters
      _driver->writeData(0x00);
      _currentCol++;
    }
  }

  /**
   * Prints an integer number.
   */
  void printNumber(int32_t num) {
    char buf[12];
    ltoa(num, buf, 10);
    print(buf);
  }

  /**
   * Convenience: positions cursor and writes text.
   */
  void printAt(uint8_t page, uint8_t col, const char* str) {
    setCursor(page, col);
    print(str);
  }

  /**
   * Draws a horizontal divider line across the page.
   * Default pattern 0x01 creates a 1-pixel line along the top of the page.
   */
  void drawHLine(uint8_t page, uint8_t startCol, uint8_t width, uint8_t pattern = 0x01) {
    if (!_driver || !_driver->isAvailable()) return;
    _driver->setCursor(page, startCol);
    for (uint8_t i = 0; i < width; i++) {
      _driver->writeData(pattern);
    }
  }

  /**
   * Draws a full solid or patterned block.
   */
  void drawBox(uint8_t page, uint8_t col, uint8_t width, uint8_t pattern = 0xFF) {
    if (!_driver || !_driver->isAvailable()) return;
    _driver->setCursor(page, col);
    for (uint8_t i = 0; i < width; i++) {
      _driver->writeData(pattern);
    }
  }

  /**
   * Draws a bordered progress bar / velocity meter.
   * Format: [====      ]
   * Height is 6 pixels centered in the 8-pixel page (bits 1 to 6).
   */
  void drawProgressBar(uint8_t page, uint8_t col, uint8_t width, uint8_t percent) {
    if (!_driver || !_driver->isAvailable() || width < 4) return;
    if (percent > 100) percent = 100;

    _driver->setCursor(page, col);

    // Left border bracket
    _driver->writeData(0x7E); // Vertical line bits 1..6

    uint8_t innerWidth = width - 2;
    uint8_t fillWidth = (static_cast<uint16_t>(innerWidth) * percent) / 100;

    // Inner filled or empty section
    for (uint8_t i = 0; i < innerWidth; i++) {
      if (i < fillWidth) {
        // Filled: top border (bit 1), bottom border (bit 6), filled interior (bits 2..5)
        _driver->writeData(0x7E);
      } else {
        // Empty: top and bottom borders only (bit 1 and bit 6)
        _driver->writeData(0x42);
      }
    }

    // Right border bracket
    _driver->writeData(0x7E);
  }

  /**
   * Draws a vertical line at a fixed column spanning whole pages.
   * pattern applies to every page (0xFF = solid, 0x01 = top px only, etc).
   */
  void drawVLine(uint8_t col, uint8_t pageStart, uint8_t pageEnd, uint8_t pattern = 0xFF) {
    if (!_driver || !_driver->isAvailable()) return;
    if (pageEnd >= _driver->pages()) pageEnd = _driver->pages() - 1;
    for (uint8_t p = pageStart; p <= pageEnd; p++) {
      _driver->setCursor(p, col);
      _driver->writeData(pattern);
    }
  }

  /**
   * Draws a rectangle border spanning pageStart..pageEnd vertically
   * and col..col+width-1 horizontally. 1px border.
   */
  void drawRect(uint8_t pageStart, uint8_t col, uint8_t width, uint8_t pageSpan) {
    if (!_driver || !_driver->isAvailable() || pageSpan < 2 || width < 2) return;
    uint8_t pageEnd = pageStart + pageSpan - 1;
    if (pageEnd >= _driver->pages()) pageEnd = _driver->pages() - 1;

    // Top + bottom edges (1px rows at top of first/last page)
    drawHLine(pageStart, col, width, 0x01);
    drawHLine(pageEnd, col, width, 0x01);

    // Side edges: solid columns across the whole span (corners stay solid)
    for (uint8_t p = pageStart; p <= pageEnd; p++) {
      _driver->setCursor(p, col);
      _driver->writeData(0xFF);
      _driver->setCursor(p, col + width - 1);
      _driver->writeData(0xFF);
    }
  }

  /**
   * Fills a solid rectangle spanning whole pages.
   */
  void fillRect(uint8_t pageStart, uint8_t col, uint8_t width, uint8_t pageSpan, uint8_t pattern = 0xFF) {
    fillBlock(pageStart, col, width, pageSpan, pattern);
  }

  /**
   * Fills a rectangular block spanning whole pages.
   * pattern 0xFF = solid white, 0x00 = solid black (used by transitions,
   * icons and overlays).
   */
  void fillBlock(uint8_t page, uint8_t col, uint8_t width, uint8_t pageSpan, uint8_t pattern = 0xFF) {
    if (!_driver || !_driver->isAvailable()) return;
    for (uint8_t p = 0; p < pageSpan; p++) {
      uint8_t target = page + p;
      if (target >= _driver->pages()) break;
      _driver->setCursor(target, col);
      for (uint8_t i = 0; i < width; i++) {
        _driver->writeData(pattern);
      }
    }
  }

  /**
   * Draws a PROGMEM-stored monochrome bitmap.
   * width: in columns (pixels)
   * heightPages: height in 8-pixel pages
   */
  void drawBitmap(uint8_t page, uint8_t col, uint8_t width, uint8_t heightPages, const uint8_t* bitmap) {
    if (!_driver || !_driver->isAvailable() || !bitmap) return;

    for (uint8_t p = 0; p < heightPages; p++) {
      uint8_t targetPage = page + p;
      if (targetPage >= _driver->pages()) break;

      _driver->setCursor(targetPage, col);
      for (uint8_t c = 0; c < width; c++) {
        uint16_t idx = static_cast<uint16_t>(p) * width + c;
        uint8_t val = pgm_read_byte(&(bitmap[idx]));
        _driver->writeData(val);
      }
    }
  }
};

#endif // DISPLAY_GFX_H
