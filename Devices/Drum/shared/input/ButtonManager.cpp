#include "ButtonManager.h"

void ButtonManager::begin(int8_t start, int8_t select, int8_t up, int8_t down) {
  _pins[0] = start;
  _pins[1] = select;
  _pins[2] = up;
  _pins[3] = down;

  for (uint8_t i = 0; i < 4; i++) {
    if (_pins[i] >= 0) {
      pinMode((uint8_t)_pins[i], INPUT_PULLUP);
    }
  }
}

uint8_t ButtonManager::read() {
  uint8_t buttons = 0;
  // Bit order: START=0x80, SELECT=0x40, UP=0x20, DOWN=0x10
  static const uint8_t masks[4] = { 0x80, 0x40, 0x20, 0x10 };
  for (uint8_t i = 0; i < 4; i++) {
    if (_pins[i] >= 0 && digitalRead((uint8_t)_pins[i]) == LOW) {
      buttons |= masks[i];
    }
  }
  return buttons;
}
