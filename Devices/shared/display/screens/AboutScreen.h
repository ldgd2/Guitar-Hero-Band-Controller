/**
 * ============================================================================
 * GUITAR HERO BAND CONTROLLER - ABOUT SCREEN
 * ============================================================================
 * Device info page: name, version, firmware build, link mode, memory.
 * ============================================================================
 */

#ifndef ABOUT_SCREEN_H
#define ABOUT_SCREEN_H

#include <Arduino.h>
#include "IScreen.h"
#include "../widgets/StatusBar.h"
#include "../widgets/Panel.h"
#include "../widgets/BigText.h"

class AboutScreen : public IScreen {
private:
  StatusBar _statusBar;
  Panel _panel;
  BigText _big;
  const char* _deviceName;
  const char* _version;
  const char* _buildDate;
  const char* _extra;

public:
  AboutScreen(const char* deviceName = "GH BAND CTRL",
              const char* version = "v1.0",
              const char* buildDate = "2025")
    : _statusBar("[INFO]", "SISTEMA"),
      _panel(2, 8, 112, 5, "DISPOSITIVO"),
      _big(2),
      _deviceName(deviceName), _version(version),
      _buildDate(buildDate), _extra(nullptr) {}

  void setDeviceName(const char* n) { _deviceName = n; }
  void setVersion(const char* v) { _version = v; }
  void setBuildDate(const char* d) { _buildDate = d; }
  void setExtra(const char* e) { _extra = e; }

  void render(DisplayGfx& gfx) override {
    if (!gfx.isAvailable()) return;
    gfx.clear();
    _statusBar.render(gfx);
    _panel.render(gfx);

    // Big device name
    if (_deviceName) {
      uint8_t len = strlen(_deviceName);
      uint8_t w = len * _big.charWidth();
      uint8_t x = (128 - w) / 2;
      _big.print(gfx, 3, x > 4 ? x : 4, _deviceName);
    }

    // Info rows
    gfx.setCursor(6, 20);
    gfx.print("FW:");
    gfx.print(_version ? _version : "?");
    gfx.print("  BUILD:");
    gfx.print(_buildDate ? _buildDate : "?");

    if (_extra) {
      gfx.setCursor(7, 20);
      gfx.print(_extra);
    }
  }
};

#endif // ABOUT_SCREEN_H
