/**
 * ============================================================================
 * GUITAR HERO BAND CONTROLLER - HOME DASHBOARD SCREEN
 * ============================================================================
 * Idle home screen: instrument, console profile, connectivity mode,
 * battery and link quality. Fully data-driven via setters - the firmware
 * just pushes state, the screen renders it.
 * ============================================================================
 */

#ifndef HOME_SCREEN_H
#define HOME_SCREEN_H

#include <Arduino.h>
#include "IScreen.h"
#include "../widgets/StatusBar.h"
#include "../widgets/BatteryIcon.h"
#include "../widgets/SignalBars.h"
#include "../widgets/MarqueeLabel.h"

class HomeScreen : public IScreen {
private:
  StatusBar _statusBar;
  BatteryIcon _battery;
  SignalBars _signal;
  MarqueeLabel _instrument;
  MarqueeLabel _console;
  MarqueeLabel _link;

  const char* _connMode;   // "USB", "2.4G", "AMBOS", etc.
  uint32_t _lastAnim;
  uint8_t _blink;

public:
  HomeScreen()
    : _statusBar("[BAND CTRL]", "LISTO"),
      _battery(0, 104), _signal(0, 112),
      _instrument("BAJOS", 16, 400), _console("GH", 16, 400), _link("USB", 8, 200),
      _connMode("USB"), _lastAnim(0), _blink(0) {}

  // ---- Data setters (call whenever state changes) ----
  void setInstrument(const char* name) { _instrument.setText(name); }
  void setConsoleProfile(const char* name) { _console.setText(name); }
  void setConnectionMode(const char* mode) {
    _connMode = mode;
    _link.setText(mode);
  }
  void setBattery(uint8_t percent) { _battery.setPercent(percent); }
  void setSignalLevel(uint8_t level) { _signal.setLevel(level); }
  void setStatusBadge(const char* badge) { _statusBar.setBadge(badge); }

  void onEnter() override {
    _blink = 0;
    _lastAnim = millis();
  }

  void update(uint32_t nowMs) override {
    _instrument.update(nowMs);
    _console.update(nowMs);
    if (nowMs - _lastAnim >= 500) {
      _lastAnim = nowMs;
      _blink ^= 1;   // cursor blink for the link line
    }
  }

  void render(DisplayGfx& gfx) override {
    if (!gfx.isAvailable()) return;

    gfx.clear();
    _statusBar.render(gfx);

    // Row labels + marquee values
    gfx.printAt(2, 4, "INST:");
    _instrument.render(gfx, 2, 32);

    gfx.printAt(3, 4, "CONS:");
    _console.render(gfx, 3, 32);

    // Connectivity row with blinking cursor
    gfx.printAt(4, 4, "LINK:");
    _link.render(gfx, 4, 32);
    if (_blink) {
      gfx.drawBox(4, 32 + (_connMode ? strlen(_connMode) : 0) * 6 + 8, 4, 0x0F);
    }

    // Right side: battery + signal on top page
    _battery.render(gfx);
    _signal.render(gfx);

    // Footer hint
    gfx.printAt(7, 8, "SEL=PERFIL  MOD=CONNEXION");
  }
};

#endif // HOME_SCREEN_H
