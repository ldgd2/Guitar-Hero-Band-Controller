/**
 * ============================================================================
 * GUITAR HERO BAND CONTROLLER - PAD TEST SCREEN
 * ============================================================================
 * Live drum-pad hit tester: shows the PadGrid lighting on every hit plus
 * a velocity readout. Perfect for verifying wiring/thresholds on-device.
 * ============================================================================
 */

#ifndef PAD_TEST_SCREEN_H
#define PAD_TEST_SCREEN_H

#include <Arduino.h>
#include "IScreen.h"
#include "../widgets/StatusBar.h"
#include "../widgets/PadGrid.h"

class PadTestScreen : public IScreen {
private:
  StatusBar _statusBar;
  PadGrid _grid;
  const char* _lastPad;
  uint8_t _lastVelocity;
  uint32_t _lastHitTime;
  uint32_t _hitCount;

public:
  PadTestScreen()
    : _statusBar("[TEST PADS]", "EN VIVO"),
      _grid(2, 4, 6), _lastPad("-"), _lastVelocity(0),
      _lastHitTime(0), _hitCount(0) {
    _grid.setPadLabel(0, "SNARE");
    _grid.setPadLabel(1, "TOM L");
    _grid.setPadLabel(2, "TOM R");
    _grid.setPadLabel(3, "CYM L");
    _grid.setPadLabel(4, "CYM R");
    _grid.setPadLabel(5, "KICK");
  }

  void setPadCount(uint8_t n) { _grid.setPadCount(n); }
  void setPadLabel(uint8_t pad, const char* label) { _grid.setPadLabel(pad, label); }

  // Call from the input ISR/loop when a hit is detected
  void onPadHit(uint8_t pad, uint8_t velocity) {
    _grid.trigger(pad);
    _lastPad = _padName(pad);
    _lastVelocity = velocity;
    _lastHitTime = millis();
    _hitCount++;
  }

  uint32_t hitCount() const { return _hitCount; }

  void render(DisplayGfx& gfx) override {
    if (!gfx.isAvailable()) return;
    gfx.clear();
    _statusBar.render(gfx);

    _grid.render(gfx);

    // Last hit readout
    gfx.printAt(7, 8, "ULT:");
    gfx.print(_lastPad);
    gfx.print(" V=");
    gfx.printNumber(_lastVelocity);

    // Hit counter right side
    gfx.setCursor(7, 96);
    gfx.print("HITS:");
    gfx.printNumber(_hitCount);
  }

private:
  static const char* _padName(uint8_t pad) {
    static const char* NAMES[] = { "SNARE", "TOM L", "TOM R", "CYM L", "CYM R", "KICK", "P6", "P7" };
    return (pad < 8) ? NAMES[pad] : "?";
  }
};

#endif // PAD_TEST_SCREEN_H
