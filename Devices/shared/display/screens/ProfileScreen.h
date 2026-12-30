/**
 * ============================================================================
 * GUITAR HERO BAND CONTROLLER - PROFILE STATUS SCREEN
 * ============================================================================
 * Displays instrument type, active console emulation profile, and connection.
 * ============================================================================
 */

#ifndef PROFILE_SCREEN_H
#define PROFILE_SCREEN_H

#include <Arduino.h>
#include "IScreen.h"
#include "../widgets/StatusBar.h"

class ProfileScreen : public IScreen {
private:
  StatusBar _statusBar;
  const char* _instrumentName;
  const char* _profileName;
  const char* _statusText;

public:
  ProfileScreen(const char* instrumentName = "GUITARRA", const char* profileName = "PC / XINPUT")
    : _statusBar("[BAND CONTROLLER]", nullptr),
      _instrumentName(instrumentName),
      _profileName(profileName),
      _statusText("ACTIVO") {}

  void setInstrument(const char* name) { _instrumentName = name; }
  void setProfile(const char* profile) { _profileName = profile; }
  void setStatus(const char* status) { _statusText = status; }

  void render(DisplayGfx& gfx) override {
    if (!gfx.isAvailable()) return;

    gfx.clear();

    // Line 0 & 1: Header + divider
    _statusBar.render(gfx);

    // Line 3: Instrument type
    gfx.setCursor(3, 4);
    gfx.print("TIPO: ");
    if (_instrumentName) gfx.print(_instrumentName);

    // Line 5: Emulation Profile mode
    gfx.setCursor(5, 4);
    gfx.print("MODO: ");
    if (_profileName) gfx.print(_profileName);

    // Line 7: Status
    gfx.setCursor(7, 4);
    gfx.print("ESTADO: ");
    if (_statusText) gfx.print(_statusText);
  }
};

#endif // PROFILE_SCREEN_H
