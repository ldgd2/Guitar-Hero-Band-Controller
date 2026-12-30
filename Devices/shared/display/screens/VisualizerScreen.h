/**
 * ============================================================================
 * GUITAR HERO BAND CONTROLLER - VISUALIZER SCREEN
 * ============================================================================
 * Fullscreen animated equalizer "screensaver" for idle state.
 * Purely decorative - all animation is internal, zero input needed.
 * ============================================================================
 */

#ifndef VISUALIZER_SCREEN_H
#define VISUALIZER_SCREEN_H

#include <Arduino.h>
#include "IScreen.h"
#include "../widgets/Equalizer.h"
#include "../widgets/BigText.h"

class VisualizerScreen : public IScreen {
private:
  Equalizer _eq;
  BigText _big;
  const char* _centerText;
  uint32_t _lastTextSwap;
  uint8_t _textPhase;

public:
  VisualizerScreen(const char* centerText = nullptr)
    : _eq(3, 8, 112, 110), _big(3), _centerText(centerText),
      _lastTextSwap(0), _textPhase(0) {}

  void setCenterText(const char* t) { _centerText = t; }
  void setSpeed(uint16_t intervalMs) { _eq.setInterval(intervalMs); }

  void onEnter() override {
    _eq.reset();
    _textPhase = 0;
    _lastTextSwap = millis();
  }

  void update(uint32_t nowMs) override {
    _eq.update(nowMs);
    // Slowly cycle a subtle status blink
    if (nowMs - _lastTextSwap >= 2000) {
      _lastTextSwap = nowMs;
      _textPhase = (_textPhase + 1) % 4;
    }
  }

  void render(DisplayGfx& gfx) override {
    if (!gfx.isAvailable()) return;
    gfx.clear();

    // EQ band across middle pages
    _eq.render(gfx);

    // Optional big center text with breathing blink
    if (_centerText) {
      uint8_t len = strlen(_centerText);
      uint8_t w = len * _big.charWidth();
      uint8_t x = (128 - w) / 2;
      uint8_t y = (_textPhase < 2) ? 1 : 2; // subtle vertical drift
      _big.print(gfx, y, x, _centerText);
    }
  }
};

#endif // VISUALIZER_SCREEN_H
