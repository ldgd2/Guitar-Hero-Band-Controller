#ifndef BUTTON_MANAGER_H
#define BUTTON_MANAGER_H

#include <Arduino.h>

// ============================================================================
// ButtonManager - the kit's menu/config buttons (START, SELECT, UP, DOWN).
// Completely independent from pads and kicks: pressing them can NEVER
// interfere with gameplay input, and vice versa.
// Output bitmask matches the legacy encoding:
//   START=0x80  SELECT=0x40  UP=0x20  DOWN=0x10
// Pins set to -1 are treated as not installed.
// ============================================================================
class ButtonManager {
public:
  void begin(int8_t start, int8_t select, int8_t up, int8_t down);

  // Returns the button bitmask (active LOW inputs with pull-ups).
  uint8_t read();

private:
  int8_t _pins[4];
};

#endif // BUTTON_MANAGER_H
