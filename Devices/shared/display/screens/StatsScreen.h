/**
 * ============================================================================
 * GUITAR HERO BAND CONTROLLER - STATS SCREEN
 * ============================================================================
 * Session statistics: total hits, per-pad counters, streak and accuracy.
 * Feed it from the input pipeline - renders on demand.
 * ============================================================================
 */

#ifndef STATS_SCREEN_H
#define STATS_SCREEN_H

#include <Arduino.h>
#include "IScreen.h"
#include "../widgets/StatusBar.h"
#include "../widgets/Panel.h"

class StatsScreen : public IScreen {
public:
  static const uint8_t MAX_PADS = 8;

private:
  StatusBar _statusBar;
  Panel _panel;
  uint32_t _padHits[MAX_PADS];
  uint8_t _padCount;
  uint32_t _totalHits;
  uint32_t _sessionStart;
  uint8_t _bestStreak;
  uint8_t _curStreak;

public:
  StatsScreen()
    : _statusBar("[ESTADISTICAS]", "SESION"),
      _panel(2, 4, 120, 5, "GOLPES"),
      _padCount(6), _totalHits(0), _sessionStart(0),
      _bestStreak(0), _curStreak(0) {
    for (uint8_t i = 0; i < MAX_PADS; i++) _padHits[i] = 0;
  }

  void setPadCount(uint8_t n) { _padCount = (n > MAX_PADS) ? MAX_PADS : n; }

  void onEnter() override {
    _sessionStart = millis();
  }

  void onPadHit(uint8_t pad) {
    if (pad < MAX_PADS) _padHits[pad]++;
    _totalHits++;
    _curStreak++;
    if (_curStreak > _bestStreak) _bestStreak = _curStreak;
  }

  void onMiss() { _curStreak = 0; }

  void reset() {
    for (uint8_t i = 0; i < MAX_PADS; i++) _padHits[i] = 0;
    _totalHits = 0;
    _bestStreak = 0;
    _curStreak = 0;
  }

  void render(DisplayGfx& gfx) override {
    if (!gfx.isAvailable()) return;
    gfx.clear();
    _statusBar.render(gfx);
    _panel.render(gfx);

    // Per-pad rows inside panel (pages 3..7)
    for (uint8_t i = 0; i < _padCount && i < 5; i++) {
      gfx.setCursor(3 + i, 10);
      gfx.print("P");
      gfx.printNumber(i + 1);
      gfx.print(":");
      gfx.printNumber(_padHits[i]);
    }

    // Totals at bottom
    gfx.setCursor(7, 8);
    gfx.print("TOTAL:");
    gfx.printNumber(_totalHits);
    gfx.setCursor(7, 64);
    gfx.print("RACHA:");
    gfx.printNumber(_bestStreak);
  }
};

#endif // STATS_SCREEN_H
