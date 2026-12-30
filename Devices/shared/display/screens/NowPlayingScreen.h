/**
 * ============================================================================
 * GUITAR HERO BAND CONTROLLER - NOW PLAYING SCREEN (PC TELEMETRY)
 * ============================================================================
 * Live song/status display fed by GameLink (PC-only CDC telemetry):
 *   - Song title + artist marquee (shown when a track starts)
 *   - STAR POWER indicator (blinks/inverts while active)
 *   - Rock meter bar with GREEN/YELLOW/RED zones + live marker
 *   - Multiplier + combo readout
 *
 * Render cost is tiny: 1 marquee + 1 bar + few labels per frame.
 * ============================================================================
 */

#ifndef NOW_PLAYING_SCREEN_H
#define NOW_PLAYING_SCREEN_H

#include <Arduino.h>
#include "IScreen.h"
#include "../widgets/StatusBar.h"
#include "../widgets/MarqueeLabel.h"
#include "../widgets/ProgressBar.h"
#include "../../link/GameLink.h"

class NowPlayingScreen : public IScreen {
private:
  StatusBar _statusBar;
  MarqueeLabel _song;
  ProgressBar _meter;
  const GameState* _state;
  uint32_t _lastBlink;
  bool _blinkOn;
  char _lastSong[64];   // dedupe: only reset marquee when song changes

  // Rock meter zones (percent thresholds): RED < 34, YELLOW < 67, GREEN >= 67
  static const uint8_t ZONE_RED_END    = 34;
  static const uint8_t ZONE_YELLOW_END = 67;

public:
  NowPlayingScreen()
    : _statusBar("[EN VIVO]", "PC LINK"),
      _song("--", 20, 300),
      _meter(5, 12, 104),
      _state(nullptr), _lastBlink(0), _blinkOn(false), _lastSong("") {}

  void bind(const GameState* state) { _state = state; }

  void onEnter() override {
    _lastBlink = millis();
    _blinkOn = false;
    refreshSong();
  }

  void update(uint32_t nowMs) override {
    _song.update(nowMs);
    if (_state && _state->songValid) {
      // Refresh marquee text only when the song actually changes
      refreshSong();
    }
    if (nowMs - _lastBlink >= 400) {
      _lastBlink = nowMs;
      _blinkOn = !_blinkOn;
    }
  }

  void render(DisplayGfx& gfx) override {
    if (!gfx.isAvailable()) return;
    gfx.clear();
    _statusBar.render(gfx);

    const GameState& s = _state ? *_state : _emptyState();

    // --- Song title (pages 2-3) -------------------------------------------
    gfx.printAt(2, 6, "TEMA:");
    _song.render(gfx, 2, 34);
    gfx.printAt(3, 6, "ART:");
    if (s.songValid && s.songArtist[0]) {
      gfx.print(s.songArtist);
    } else {
      gfx.print("--");
    }

    // --- STAR POWER indicator (page 4) ------------------------------------
    gfx.printAt(4, 6, "STAR:");
    if (s.starActive) {
      // Inverted block + blinking label while active
      if (_blinkOn) {
        gfx.fillRect(4, 34, 60, 1, 0xFF);
        gfx.printAt(4, 38, "PWR!");
      } else {
        gfx.printAt(4, 34, "PWR!");
      }
    } else {
      gfx.printAt(4, 34, "----");
    }

    // --- Rock meter with zones (pages 5-6) ---------------------------------
    gfx.printAt(5, 6, "NIVEL:");
    uint8_t pct = (uint8_t)((uint16_t)s.meter * 100 / 255);
    _meter.setPercent(pct);
    _meter.render(gfx);

    // Zone threshold ticks on the bar (page 5, bar starts col 12 width 104)
    uint8_t barX = 12, barW = 104;
    gfx.drawVLine(barX + barW * ZONE_RED_END / 100, 5, 5, 0x42);
    gfx.drawVLine(barX + barW * ZONE_YELLOW_END / 100, 5, 5, 0x42);

    // Status word by zone
    gfx.setCursor(6, 6);
    if (pct >= ZONE_YELLOW_END) {
      gfx.print("BIEN");
    } else if (pct >= ZONE_RED_END) {
      gfx.print("REGULAR");
    } else {
      gfx.print("MAL!");
    }
    gfx.setCursor(6, 70);
    gfx.print("x");
    gfx.printNumber(s.multiplier);
    gfx.print(" C:");
    gfx.printNumber(s.combo);

    // Connection hint on last line
    gfx.setCursor(7, 6);
    gfx.print(_state ? "PC->OLED ACTIVO" : "SIN LINK PC");
  }

private:
  static const GameState& _emptyState() {
    static GameState empty;
    return empty;
  }

  void refreshSong() {
    if (!_state || !_state->songValid) return;
    // Build "Title - Artist" into a static buffer for the marquee
    static char buf[64];
    if (_state->songArtist[0]) {
      snprintf(buf, sizeof(buf), "%s - %s", _state->songTitle, _state->songArtist);
    } else {
      strncpy(buf, _state->songTitle, sizeof(buf) - 1);
      buf[sizeof(buf) - 1] = '\0';
    }
    // Only reset the marquee scroll when the song actually changes
    if (strcmp(buf, _lastSong) != 0) {
      strncpy(_lastSong, buf, sizeof(_lastSong) - 1);
      _lastSong[sizeof(_lastSong) - 1] = '\0';
      _song.setText(_lastSong);
    }
  }
};

#endif // NOW_PLAYING_SCREEN_H
