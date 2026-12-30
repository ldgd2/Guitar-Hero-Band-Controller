/**
 * ============================================================================
 * GUITAR HERO BAND CONTROLLER - BOOT SCREEN
 * ============================================================================
 * Animated power-on screen: title, animated equalizer, progress bar,
 * version and hint text. Fully configurable via setters.
 * ============================================================================
 */

#ifndef BOOT_SCREEN_H
#define BOOT_SCREEN_H

#include <Arduino.h>
#include "IScreen.h"
#include "../widgets/Equalizer.h"
#include "../widgets/ProgressBar.h"

class BootScreen : public IScreen {
private:
  const char* _title;
  const char* _subtitle;
  const char* _version;
  const char* _hint;
  Equalizer _eq;
  ProgressBar _bar;
  uint32_t _startTime;
  uint16_t _durationMs;
  bool _done;

public:
  BootScreen(const char* title = "GUITAR HERO",
             const char* subtitle = "BAND CONTROLLER",
             const char* version = "v1.0",
             uint16_t durationMs = 1800)
    : _title(title), _subtitle(subtitle), _version(version), _hint(nullptr),
      _eq(5, 16, 96), _bar(6, 16, 96),
      _startTime(0), _durationMs(durationMs), _done(false) {}

  void setTitle(const char* t) { _title = t; }
  void setSubtitle(const char* s) { _subtitle = s; }
  void setVersion(const char* v) { _version = v; }
  void setHint(const char* h) { _hint = h; }
  void setDuration(uint16_t ms) { _durationMs = ms; }

  bool isDone() const { return _done; }

  void onEnter() override {
    _startTime = millis();
    _done = false;
    _eq.reset();
  }

  void update(uint32_t nowMs) override {
    _eq.update(nowMs);
    if (!_done && nowMs - _startTime >= _durationMs) {
      _done = true;
      _bar.setPercent(100);
    } else if (!_done) {
      uint8_t pct = (uint8_t)((uint32_t)(nowMs - _startTime) * 100 / _durationMs);
      _bar.setPercent(pct);
    }
  }

  void render(DisplayGfx& gfx) override {
    if (!gfx.isAvailable()) return;

    gfx.clear();

    // Title block (pages 0-2)
    gfx.printAt(1, 24, _title ? _title : "");
    gfx.drawHLine(2, 24, 80, 0xFF);
    gfx.printAt(3, 32, _subtitle ? _subtitle : "");

    // Animated equalizer (page 4)
    _eq.render(gfx);

    // Progress + version (pages 6-7)
    _bar.render(gfx);
    gfx.setCursor(7, 100);
    gfx.print(_version ? _version : "");
    if (_hint) {
      gfx.setCursor(7, 8);
      gfx.print(_hint);
    }
  }
};

#endif // BOOT_SCREEN_H
