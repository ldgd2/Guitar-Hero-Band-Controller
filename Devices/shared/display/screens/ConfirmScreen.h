/**
 * ============================================================================
 * GUITAR HERO BAND CONTROLLER - CONFIRM DIALOG SCREEN
 * ============================================================================
 * Modal yes/no confirmation dialog. navigate() moves between SI/NO,
 * confirm() fires the callback once. Non-blocking.
 * ============================================================================
 */

#ifndef CONFIRM_SCREEN_H
#define CONFIRM_SCREEN_H

#include <Arduino.h>
#include "IScreen.h"
#include "../widgets/Panel.h"

class ConfirmScreen : public IScreen {
public:
  typedef void (*ConfirmCallback)(bool accepted, void* ctx);

private:
  Panel _panel;
  const char* _message;
  ConfirmCallback _callback;
  void* _ctx;
  bool _cursorNo;      // false = SI selected, true = NO selected
  bool _fired;

public:
  ConfirmScreen()
    : _panel(2, 8, 112, 4, "CONFIRMAR"),
      _message("DESEAS CONTINUAR?"), _callback(nullptr), _ctx(nullptr),
      _cursorNo(false), _fired(false) {}

  void setMessage(const char* msg) { _message = msg; }
  void setCallback(ConfirmCallback cb, void* ctx = nullptr) {
    _callback = cb; _ctx = ctx;
  }

  void onEnter() override {
    _cursorNo = false;
    _fired = false;
  }

  void navigate(int8_t dir) {
    if (dir != 0) _cursorNo = !_cursorNo;
  }

  // Returns true when user confirmed (caller should close the dialog)
  bool confirm() {
    bool accepted = !_cursorNo;
    if (_callback) _callback(accepted, _ctx);
    _fired = true;
    return accepted;
  }

  bool wasFired() const { return _fired; }

  void render(DisplayGfx& gfx) override {
    if (!gfx.isAvailable()) return;
    gfx.clear();
    _panel.render(gfx);

    // Message centered in panel
    if (_message) {
      uint8_t len = strlen(_message);
      uint8_t tx = 64 - len * 3;
      gfx.printAt(3, tx > 8 ? tx : 8, _message);
    }

    // Options row
    gfx.printAt(5, 28, _cursorNo ? "  NO" : "> SI");
    gfx.printAt(5, 72, _cursorNo ? "> NO" : "  SI");
  }
};

#endif // CONFIRM_SCREEN_H
