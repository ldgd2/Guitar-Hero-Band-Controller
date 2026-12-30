/**
 * ============================================================================
 * GUITAR HERO BAND CONTROLLER - LOADING SCREEN
 * ============================================================================
 * Generic loading/progress screen with title, subtitle, spinner, progress
 * bar and status line. Used for flashing, connecting, compiling states.
 * ============================================================================
 */

#ifndef LOADING_SCREEN_H
#define LOADING_SCREEN_H

#include <Arduino.h>
#include "IScreen.h"
#include "../widgets/StatusBar.h"
#include "../widgets/ProgressBar.h"
#include "../widgets/Spinner.h"

class LoadingScreen : public IScreen {
private:
  StatusBar _statusBar;
  const char* _title;
  const char* _subtitle;
  const char* _statusText;
  Spinner _spinner;
  ProgressBar _bar;
  uint8_t _percent;
  bool _indeterminate;

public:
  LoadingScreen(const char* title = "CARGANDO",
                const char* subtitle = nullptr,
                const char* statusText = "ESPERE...")
    : _statusBar("[SYS]", "TRABAJO"),
      _title(title), _subtitle(subtitle), _statusText(statusText),
      _spinner(110), _bar(5, 16, 96), _percent(0), _indeterminate(false) {}

  void setTitle(const char* t) { _title = t; _indeterminate = false; }
  void setSubtitle(const char* s) { _subtitle = s; }
  void setStatus(const char* s) { _statusText = s; }

  void setProgress(uint8_t percent) {
    _percent = (percent > 100) ? 100 : percent;
    _indeterminate = false;
  }

  void setIndeterminate(bool on) { _indeterminate = on; }

  void onEnter() override {
    _spinner = Spinner(110);
  }

  void update(uint32_t nowMs) override {
    _spinner.update(nowMs);
    if (_indeterminate) {
      // Fake motion: ping-pong 15..85 so the bar feels alive
      uint16_t t = (nowMs / 30) % 140;
      _percent = (t < 70) ? 15 + t / 2 : 85 - (t - 70) / 2;
    }
  }

  void render(DisplayGfx& gfx) override {
    if (!gfx.isAvailable()) return;

    gfx.clear();
    _statusBar.render(gfx);

    // Title + spinner row
    gfx.printAt(2, 8, _title ? _title : "");
    _spinner.render(gfx, 2, 110);

    if (_subtitle) {
      gfx.printAt(3, 8, _subtitle);
    }

    // Progress bar
    _bar.setPercent(_percent);
    _bar.render(gfx);

    // Percent readout + status
    gfx.setCursor(6, 16);
    gfx.printNumber(_percent);
    gfx.print("%");
    gfx.setCursor(6, 60);
    gfx.print(_statusText ? _statusText : "");
  }
};

#endif // LOADING_SCREEN_H
