#ifndef GUITAR_INPUT_H
#define GUITAR_INPUT_H

#include <Arduino.h>
#include "../../shared/devices/DeviceTypes.h"

// Architecture-Aware Pin Mapping
#if defined(ARDUINO_ARCH_RP2040) || defined(PICO_BOARD)
  #define DEFAULT_PIN_GREEN       2
  #define DEFAULT_PIN_RED         3
  #define DEFAULT_PIN_YELLOW      4
  #define DEFAULT_PIN_BLUE        5
  #define DEFAULT_PIN_ORANGE      6

  #define DEFAULT_PIN_STRUM_UP    7
  #define DEFAULT_PIN_STRUM_DOWN  8
  #define DEFAULT_PIN_START       9
  #define DEFAULT_PIN_SELECT      10

  #define DEFAULT_PIN_WHAMMY      26 // GP26 = ADC0 on RP2040
  #define DEFAULT_PIN_TILT        11 // Tilt / Star Power sensor
#else
  // Arduino Nano / Pro Micro (ATmega328P / ATmega32U4)
  #define DEFAULT_PIN_GREEN       2
  #define DEFAULT_PIN_RED         4
  #define DEFAULT_PIN_YELLOW      7
  #define DEFAULT_PIN_BLUE        8
  #define DEFAULT_PIN_ORANGE      A3

  #define DEFAULT_PIN_STRUM_UP    A4
  #define DEFAULT_PIN_STRUM_DOWN  A5
  #define DEFAULT_PIN_START       A2
  #define DEFAULT_PIN_SELECT      A6

  #define DEFAULT_PIN_WHAMMY      A0
  #define DEFAULT_PIN_TILT        A1
#endif

class GuitarInput {
public:
  GuitarInput();

  void begin(uint8_t pinGreen = DEFAULT_PIN_GREEN,
             uint8_t pinRed = DEFAULT_PIN_RED,
             uint8_t pinYellow = DEFAULT_PIN_YELLOW,
             uint8_t pinBlue = DEFAULT_PIN_BLUE,
             uint8_t pinOrange = DEFAULT_PIN_ORANGE,
             uint8_t pinStrumUp = DEFAULT_PIN_STRUM_UP,
             uint8_t pinStrumDown = DEFAULT_PIN_STRUM_DOWN,
             uint8_t pinStart = DEFAULT_PIN_START,
             uint8_t pinWhammy = DEFAULT_PIN_WHAMMY);

  void readPacket(InputPacket& packet);

  uint8_t readButtons();
  uint8_t readWhammy();
  void handleSerialProtocol();
  bool isDevMode() const { return _devMode; }

private:
  uint8_t _pinGreen, _pinRed, _pinYellow, _pinBlue, _pinOrange;
  uint8_t _pinStrumUp, _pinStrumDown, _pinStart, _pinWhammy;

  uint8_t _lastButtons;
  uint8_t _lastWhammy;
  bool    _devMode;
};

#endif // GUITAR_INPUT_H
