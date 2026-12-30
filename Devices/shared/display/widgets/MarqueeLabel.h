/**
 * ============================================================================
 * GUITAR HERO BAND CONTROLLER - MARQUEE LABEL WIDGET
 * ============================================================================
 * Text label with non-blocking auto-scrolling for strings longer than the
 * screen width. Automatically steps using millis() without any delay calls.
 * ============================================================================
 */

#ifndef MARQUEE_LABEL_WIDGET_H
#define MARQUEE_LABEL_WIDGET_H

#include <Arduino.h>
#include "../gfx/DisplayGfx.h"

class MarqueeLabel {
private:
  const char* _text;
  uint8_t _maxChars;
  uint16_t _stepIntervalMs;
  uint32_t _lastStepTime;
  uint8_t _offset;
  uint8_t _textLen;

public:
  MarqueeLabel(const char* text = nullptr, uint8_t maxChars = 20, uint16_t stepIntervalMs = 280)
    : _text(text), _maxChars(maxChars), _stepIntervalMs(stepIntervalMs),
      _lastStepTime(0), _offset(0), _textLen(0) {
    if (_text) _textLen = strlen(_text);
  }

  void setText(const char* text) {
    _text = text;
    _textLen = text ? strlen(text) : 0;
    _offset = 0;
  }

  void update(uint32_t nowMs) {
    if (_textLen <= _maxChars || _textLen == 0) return;

    if (nowMs - _lastStepTime >= _stepIntervalMs) {
      _lastStepTime = nowMs;
      _offset++;
      // Loop with pause at end
      if (_offset > (_textLen + 3)) {
        _offset = 0;
      }
    }
  }

  void render(DisplayGfx& gfx, uint8_t page, uint8_t col) {
    if (!gfx.isAvailable() || !_text) return;

    if (_textLen <= _maxChars) {
      gfx.printAt(page, col, _text);
      return;
    }

    char windowBuf[22];
    uint8_t copyLen = 0;

    for (uint8_t i = 0; i < _maxChars; i++) {
      uint8_t charIdx = _offset + i;
      if (charIdx < _textLen) {
        windowBuf[copyLen++] = _text[charIdx];
      } else if (charIdx < _textLen + 3) {
        windowBuf[copyLen++] = ' '; // Spacer before repeat
      } else {
        uint8_t wrapIdx = charIdx - (_textLen + 3);
        windowBuf[copyLen++] = (wrapIdx < _textLen) ? _text[wrapIdx] : ' ';
      }
    }
    windowBuf[copyLen] = '\0';

    gfx.printAt(page, col, windowBuf);
  }
};

#endif // MARQUEE_LABEL_WIDGET_H
