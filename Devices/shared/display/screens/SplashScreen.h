/**
 * ============================================================================
 * GUITAR HERO BAND CONTROLLER - SPLASH / BOOT SCREEN
 * ============================================================================
 * Clean boot screen with animated initialization progress bar.
 * Non-blocking progress interpolation using millis().
 * ============================================================================
 */

#ifndef SPLASH_SCREEN_H
#define SPLASH_SCREEN_H

#include <Arduino.h>
#include "IScreen.h"
#include "../widgets/ProgressBar.h"

class SplashScreen : public IScreen {
private:
  const char* _title;
  const char* _subtitle;
  const char* _version;
  uint32_t _startTime;
  uint16_t _durationMs;
  ProgressBar _progressBar;
  bool _finished;

public:
  SplashScreen(const char* title = "GUITAR HERO",
               const char* subtitle = "BAND CONTROLLER",
               const char* version = "FW v3.0",
               uint16_t durationMs = 1500)
    : _title(title), _subtitle(subtitle), _version(version),
      _startTime(0), _durationMs(durationMs),
      _progressBar(5, 14, 100, nullptr), _finished(false) {}

  void onEnter() override {
    _startTime = millis();
    _finished = false;
    _progressBar.setPercent(0);
  }

  bool isFinished() const { return _finished; }

  void update(uint32_t nowMs) override {
    if (_finished) return;

    uint32_t elapsed = nowMs - _startTime;
    if (elapsed >= _durationMs) {
      _finished = true;
      _progressBar.setPercent(100);
    } else {
      uint8_t pct = (elapsed * 100) / _durationMs;
      _progressBar.setPercent(pct);
    }
  }

  void render(DisplayGfx& gfx) override {
    if (!gfx.isAvailable()) return;

    gfx.clear();

    // Line 1: Title
    gfx.setCursor(1, 14);
    if (_title) gfx.print(_title);

    // Line 2: Subtitle
    gfx.setCursor(2, 14);
    if (_subtitle) gfx.print(_subtitle);

    // Line 3: Thin divider
    gfx.drawHLine(3, 14, 100, 0x01);

    // Line 5: Progress bar
    _progressBar.render(gfx);

    // Line 7: Version info footer
    gfx.setCursor(7, 40);
    if (_version) gfx.print(_version);
  }
};

#endif // SPLASH_SCREEN_H
