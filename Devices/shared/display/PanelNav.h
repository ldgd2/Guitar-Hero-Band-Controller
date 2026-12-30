/**
 * ============================================================================
 * GUITAR HERO BAND CONTROLLER - PANEL NAV (FRONT-PANEL BUTTONS -> MENU)
 * ============================================================================
 * Drives the device menu from the physical panel buttons (UP/DOWN to GND,
 * INPUT_PULLUP). Interaction model:
 *
 *   - TAP  UP/DOWN  -> move menu cursor
 *   - HOLD UP       -> confirm / activate option (cycles values on adjust-items)
 *   - HOLD DOWN     -> back / cancel (closes menu)
 *
 * Gating rule: the menu ONLY opens while a song is live on the PC link
 * (GameState.songValid && telemetry fresh). In game menus / no-song states
 * the buttons do nothing and the gameplay screen keeps rendering.
 *
 * Closing the menu returns to the gameplay screen (NowPlaying) which resumes
 * drawing exactly where it left off. Menu auto-closes on idle timeout via
 * DeviceMenu::update() (15s).
 *
 * IMPORTANT: call update() only from loop1() (core 1) - never on the input core.
 * ============================================================================
 */

#ifndef PANEL_NAV_H
#define PANEL_NAV_H

#include <Arduino.h>
#include "DisplayEngine.h"
#include "DeviceMenu.h"
#include "../link/GameLink.h"

class PanelNav {
public:
  static const uint32_t HOLD_MS        = 550;    // press-and-hold threshold
  static const uint32_t TAP_MAX_MS     = 400;    // shorter = tap
  static const uint32_t SONG_STALE_MS  = 20000;  // no telemetry this long -> not in song

private:
  enum BtnId : uint8_t { BTN_UP = 0, BTN_DOWN = 1, BTN_COUNT = 2 };

  struct BtnState {
    bool     down;
    bool     holdFired;
    bool     consumed;   // press that opened the menu - ignore until release
    uint32_t pressMs;
    BtnState() : down(false), holdFired(false), consumed(false), pressMs(0) {}
  };

  DisplayEngine& _engine;
  DeviceMenu&    _menu;
  const GameState* _song;

  int8_t _pins[BTN_COUNT];
  BtnState _btn[BTN_COUNT];

public:
  PanelNav(DisplayEngine& engine, DeviceMenu& menu, const GameState* songState)
    : _engine(engine), _menu(menu), _song(songState),
      _pins{-1, -1} {}

  void setSongState(const GameState* s) { _song = s; }

  // Call from setup1() on core 1. Pins to GND, active LOW.
  void begin(int8_t pinUp, int8_t pinDown) {
    _pins[BTN_UP] = pinUp;
    _pins[BTN_DOWN] = pinDown;
    for (uint8_t i = 0; i < BTN_COUNT; i++) {
      if (_pins[i] >= 0) pinMode(_pins[i], INPUT_PULLUP);
    }
  }

  // Call every loop1() tick.
  void update(uint32_t nowMs) {
    _menu.update();   // engine tick + DeviceMenu idle auto-close (15s)

    bool inSong = isInSong(nowMs);

    // Song ended (track finished / bridge went quiet): don't leave the
    // menu hanging over the gameplay screen - close it immediately.
    if (_menu.isOpen() && !inSong) {
      _menu.toggle();
    }

    for (uint8_t b = 0; b < BTN_COUNT; b++) {
      sampleButton(b, nowMs, inSong);
    }
  }

  bool isMenuOpen() const { return _menu.isOpen(); }

private:
  bool isInSong(uint32_t nowMs) const {
    if (!_song || !_song->songValid) return false;
    // Telemetry must be fresh: if the bridge stopped sending, treat as
    // "game in menus" -> buttons stay dead.
    if (_song->lastUpdateMs == 0) return true; // never timestamped: trust flag
    return (nowMs - _song->lastUpdateMs) < SONG_STALE_MS;
  }

  void sampleButton(uint8_t b, uint32_t nowMs, bool inSong) {
    int8_t pin = _pins[b];
    if (pin < 0) return;

    bool pressed = (digitalRead(pin) == LOW);
    BtnState& s = _btn[b];

    if (pressed) {
      if (!s.down) {
        // Rising edge
        s.down = true;
        s.holdFired = false;
        s.pressMs = nowMs;
        if (inSong && !_menu.isOpen()) {
          // Open the menu and swallow this press entirely
          _menu.toggle();
          s.consumed = true;
        } else {
          s.consumed = false;
        }
      }
      // Hold detection (only for non-consumed presses)
      if (!s.consumed && !s.holdFired && (nowMs - s.pressMs) >= HOLD_MS) {
        s.holdFired = true;
        if (_menu.isOpen()) {
          if (b == BTN_UP) {
            _menu.confirm();        // hold UP = confirm/activate
          } else {
            _menu.toggle();         // hold DOWN = back/cancel
          }
        }
      }
    } else if (s.down) {
      // Release
      uint32_t held = nowMs - s.pressMs;
      bool wasConsumed = s.consumed;
      s.down = false;
      s.consumed = false;
      if (!wasConsumed && held < TAP_MAX_MS && _menu.isOpen() && inSong) {
        // Tap = navigate (only while menu open)
        _menu.navigate(b == BTN_UP ? -1 : +1);
      }
    }
  }
};

#endif // PANEL_NAV_H
