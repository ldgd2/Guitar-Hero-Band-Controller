/**
 * ============================================================================
 * GUITAR HERO BAND CONTROLLER - PROFILE OLED (MODULAR FACADE)
 * ============================================================================
 * Backward-compatible facade preserving legacy API calls (showProfile,
 * showProfileChanged) while delegating all hardware and graphics tasks
 * to the new modular DisplayEngine, SSD1306Driver, and ProfileScreen.
 * ============================================================================
 */

#ifndef PROFILE_OLED_H
#define PROFILE_OLED_H

#include <Arduino.h>
#include <Wire.h>
#include "../usb/UsbProfiles.h"
#include "../usb/ProfileStorage.h"
#include "core/SSD1306Driver.h"
#include "gfx/DisplayGfx.h"
#include "screens/ProfileScreen.h"
#include "DisplayEngine.h"

class ProfileOled {
private:
  SSD1306Driver _driver;
  DisplayEngine _engine;
  ProfileScreen _profileScreen;

public:
  ProfileOled(uint8_t i2cAddr = 0x3C)
    : _driver(i2cAddr, 128, 64),
      _engine(&_driver),
      _profileScreen("GUITARRA", "PC / XINPUT") {}

  /**
   * Initializes hardware bus and display.
   */
  bool begin() {
    bool ok = _engine.begin(&_driver);
    if (ok) {
      _engine.setScreen(&_profileScreen);
    }
    return ok;
  }

  bool isAvailable() const {
    return _engine.isAvailable();
  }

  DisplayEngine& getEngine() { return _engine; }
  DisplayGfx& getGfx() { return _engine.getGfx(); }
  SSD1306Driver& getDriver() { return _driver; }

  void clear() {
    _engine.getGfx().clear();
  }

  void setCursor(uint8_t page, uint8_t col) {
    _engine.getGfx().setCursor(page, col);
  }

  void print(const char* str) {
    _engine.getGfx().print(str);
  }

  void clearLine(uint8_t page) {
    _engine.getGfx().clearPage(page);
  }

  void drawDivider(uint8_t page) {
    _engine.getGfx().drawHLine(page, 0, 128, 0x01);
  }

  /**
   * Displays active profile screen.
   */
  void showProfile(const char* instrumentName, ConsoleProfileId profile) {
    if (!isAvailable()) return;

    _profileScreen.setInstrument(instrumentName);
    _profileScreen.setProfile(ProfileStorage::getProfileName(profile));
    _profileScreen.setStatus("CONECTADO");

    _engine.setScreen(&_profileScreen);
    _engine.forceRender();
  }

  /**
   * Displays temporary toast notification when profile is cycled.
   */
  void showProfileChanged(ConsoleProfileId newProfile) {
    if (!isAvailable()) return;

    _engine.showToast(
      "[PERFIL CAMBIADO]",
      ProfileStorage::getProfileName(newProfile),
      "GUARDADO EN MEMORIA",
      1500
    );
    _engine.forceRender();
  }

  /**
   * Periodic non-blocking update.
   */
  void update(uint32_t nowMs = 0) {
    _engine.update(nowMs);
  }
};

#endif // PROFILE_OLED_H
