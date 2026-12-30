/**
 * ============================================================================
 * GUITAR HERO BAND CONTROLLER - LIVE CALIBRATION SCREEN
 * ============================================================================
 * Real-time monitoring screen showing dynamic input response bars
 * (e.g., drum pad velocity, piezos threshold, whammy tension, or fret triggers).
 * ============================================================================
 */

#ifndef CALIBRATION_SCREEN_H
#define CALIBRATION_SCREEN_H

#include <Arduino.h>
#include "IScreen.h"
#include "../widgets/StatusBar.h"
#include "../widgets/ProgressBar.h"

class CalibrationScreen : public IScreen {
private:
  StatusBar _statusBar;
  struct Channel {
    const char* label;
    uint8_t percent;
  } _channels[4];

public:
  CalibrationScreen()
    : _statusBar("[CALIBRACION]", "VIVO") {
    _channels[0] = { "CH1", 0 };
    _channels[1] = { "CH2", 0 };
    _channels[2] = { "CH3", 0 };
    _channels[3] = { "CH4", 0 };
  }

  void setChannel(uint8_t index, const char* label, uint8_t percent) {
    if (index < 4) {
      _channels[index].label = label;
      _channels[index].percent = (percent > 100) ? 100 : percent;
    }
  }

  void render(DisplayGfx& gfx) override {
    if (!gfx.isAvailable()) return;

    gfx.clear();
    _statusBar.render(gfx);

    // Render up to 4 dynamic channels on pages 2, 3, 4, 5
    // Page 2: CH1
    // Page 3: CH2
    // Page 4: CH3
    // Page 5: CH4
    for (uint8_t i = 0; i < 4; i++) {
      uint8_t page = 2 + i;
      gfx.setCursor(page, 4);
      if (_channels[i].label) {
        gfx.print(_channels[i].label);
      }
      gfx.drawProgressBar(page, 32, 90, _channels[i].percent);
    }

    // Page 7: hint
    gfx.setCursor(7, 4);
    gfx.print("SENSIBILIDAD PIEZO/FRET");
  }
};

#endif // CALIBRATION_SCREEN_H
