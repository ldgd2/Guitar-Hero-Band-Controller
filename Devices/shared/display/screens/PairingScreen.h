/**
 * ============================================================================
 * GUITAR HERO BAND CONTROLLER - WIRELESS PAIRING SCREEN (1:1 DEDICATED)
 * ============================================================================
 * Screen for Wireless Dongle or Instrument during discovery and linking.
 * Dedicated 1-to-1 pairing: Links exactly 1 instrument at a time (Guitar,
 * Bass, Drums, etc.) without clutter or multi-slot assumptions.
 * ============================================================================
 */

#ifndef PAIRING_SCREEN_H
#define PAIRING_SCREEN_H

#include <Arduino.h>
#include "IScreen.h"
#include "../widgets/StatusBar.h"

class PairingScreen : public IScreen {
private:
  StatusBar _statusBar;
  uint8_t _remainingSec;
  uint8_t _dotCount;
  uint32_t _lastDotTime;
  bool _paired;
  const char* _deviceName;

public:
  PairingScreen()
    : _statusBar("[VINCULACION]", nullptr),
      _remainingSec(30), _dotCount(0), _lastDotTime(0),
      _paired(false), _deviceName(nullptr) {}

  void setRemainingSeconds(uint8_t sec) {
    _remainingSec = sec;
  }

  void setPaired(bool paired, const char* deviceName = nullptr) {
    _paired = paired;
    _deviceName = deviceName;
  }

  bool isPaired() const {
    return _paired;
  }

  void update(uint32_t nowMs) override {
    if (!_paired && (nowMs - _lastDotTime >= 350)) {
      _lastDotTime = nowMs;
      _dotCount = (_dotCount + 1) % 4;
    }
  }

  void render(DisplayGfx& gfx) override {
    if (!gfx.isAvailable()) return;

    gfx.clear();
    _statusBar.render(gfx);

    if (!_paired) {
      // Estado: Buscando el instrumento único
      gfx.setCursor(3, 8);
      gfx.print("BUSCANDO DISPOSITIVO");
      for (uint8_t i = 0; i < _dotCount; i++) {
        gfx.print(".");
      }

      // Tiempo restante de búsqueda
      gfx.setCursor(5, 8);
      gfx.print("TIEMPO: ");
      gfx.printNumber(_remainingSec);
      gfx.print("s");

      // Indicación de acción para el usuario
      gfx.setCursor(7, 8);
      gfx.print("ESPERANDO ENLACE...");
    } else {
      // Estado: Vinculación completada con éxito
      gfx.setCursor(3, 8);
      gfx.print("DISPOSITIVO VINCULADO");

      gfx.setCursor(5, 8);
      gfx.print("TIPO: ");
      gfx.print(_deviceName ? _deviceName : "CONECTADO");

      gfx.setCursor(7, 8);
      gfx.print("LISTO PARA USAR");
    }
  }
};

#endif // PAIRING_SCREEN_H
