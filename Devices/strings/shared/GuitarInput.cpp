#include "GuitarInput.h"

GuitarInput::GuitarInput()
  : _pinGreen(DEFAULT_PIN_GREEN),
    _pinRed(DEFAULT_PIN_RED),
    _pinYellow(DEFAULT_PIN_YELLOW),
    _pinBlue(DEFAULT_PIN_BLUE),
    _pinOrange(DEFAULT_PIN_ORANGE),
    _pinStrumUp(DEFAULT_PIN_STRUM_UP),
    _pinStrumDown(DEFAULT_PIN_STRUM_DOWN),
    _pinStart(DEFAULT_PIN_START),
    _pinWhammy(DEFAULT_PIN_WHAMMY),
    _lastButtons(0),
    _lastWhammy(127),
    _devMode(false) {}

void GuitarInput::begin(uint8_t pinGreen, uint8_t pinRed, uint8_t pinYellow,
                        uint8_t pinBlue, uint8_t pinOrange,
                        uint8_t pinStrumUp, uint8_t pinStrumDown,
                        uint8_t pinStart, uint8_t pinWhammy) {
  _pinGreen = pinGreen;
  _pinRed = pinRed;
  _pinYellow = pinYellow;
  _pinBlue = pinBlue;
  _pinOrange = pinOrange;
  _pinStrumUp = pinStrumUp;
  _pinStrumDown = pinStrumDown;
  _pinStart = pinStart;
  _pinWhammy = pinWhammy;

  pinMode(_pinGreen, INPUT_PULLUP);
  pinMode(_pinRed, INPUT_PULLUP);
  pinMode(_pinYellow, INPUT_PULLUP);
  pinMode(_pinBlue, INPUT_PULLUP);
  pinMode(_pinOrange, INPUT_PULLUP);
  pinMode(_pinStrumUp, INPUT_PULLUP);
  pinMode(_pinStrumDown, INPUT_PULLUP);
  pinMode(_pinStart, INPUT_PULLUP);
}

void GuitarInput::handleSerialProtocol() {
  if (!Serial.available()) return;
  String line = Serial.readStringUntil('\n');
  line.trim();

  if (line == F("CMD:DEV_ENTER")) {
    _devMode = true;
    Serial.println(F("DEV_MODE:OK"));
  } else if (line == F("CMD:DEV_EXIT")) {
    _devMode = false;
    Serial.println(F("DEV_MODE:EXIT"));
  } else if (line.startsWith(F("CMD:TEST_BTN:"))) {
    String btn = line.substring(13);
    Serial.print(F("BTN:"));
    Serial.print(btn);
    Serial.println(F(":1"));
  } else if (line == F("CMD:SAVE_EEPROM")) {
    Serial.println(F("LOG:Configuracion de Guitarra guardada"));
  }
}

uint8_t GuitarInput::readButtons() {
  // Bit packing: [Start|Orange|Blue|Yellow|Red|Green|StrumDn|StrumUp]
  uint8_t buttons = 0;

  bool su = (digitalRead(_pinStrumUp) == LOW);
  bool sd = (digitalRead(_pinStrumDown) == LOW);
  bool g  = (digitalRead(_pinGreen) == LOW);
  bool r  = (digitalRead(_pinRed) == LOW);
  bool y  = (digitalRead(_pinYellow) == LOW);
  bool b  = (digitalRead(_pinBlue) == LOW);
  bool o  = (digitalRead(_pinOrange) == LOW);
  bool st = (digitalRead(_pinStart) == LOW);

  if (su) buttons |= 0x01;
  if (sd) buttons |= 0x02;
  if (g)  buttons |= 0x04;
  if (r)  buttons |= 0x08;
  if (y)  buttons |= 0x10;
  if (b)  buttons |= 0x20;
  if (o)  buttons |= 0x40;
  if (st) buttons |= 0x80;

  if (_devMode && buttons != _lastButtons) {
    if (g != (bool)(_lastButtons & 0x04)) { Serial.print(F("BTN:FRET_GREEN:")); Serial.println(g ? 1 : 0); }
    if (r != (bool)(_lastButtons & 0x08)) { Serial.print(F("BTN:FRET_RED:")); Serial.println(r ? 1 : 0); }
    if (y != (bool)(_lastButtons & 0x10)) { Serial.print(F("BTN:FRET_YELLOW:")); Serial.println(y ? 1 : 0); }
    if (b != (bool)(_lastButtons & 0x20)) { Serial.print(F("BTN:FRET_BLUE:")); Serial.println(b ? 1 : 0); }
    if (o != (bool)(_lastButtons & 0x40)) { Serial.print(F("BTN:FRET_ORANGE:")); Serial.println(o ? 1 : 0); }
    if (su != (bool)(_lastButtons & 0x01)) { Serial.print(F("BTN:STRUM_UP:")); Serial.println(su ? 1 : 0); }
    if (sd != (bool)(_lastButtons & 0x02)) { Serial.print(F("BTN:STRUM_DOWN:")); Serial.println(sd ? 1 : 0); }
  }

  _lastButtons = buttons;
  return buttons;
}

uint8_t GuitarInput::readWhammy() {
  uint16_t raw = analogRead(_pinWhammy);
  #if defined(ARDUINO_ARCH_RP2040) || defined(__LGT8F__) || defined(__LGT8FX8P__)
  uint8_t mapped = (uint8_t)(raw >> 4);
  #else
  uint8_t mapped = (uint8_t)map(raw, 0, 1023, 0, 255);
  #endif

  if (_devMode && abs((int)mapped - (int)_lastWhammy) > 3) {
    Serial.print(F("AXIS:WHAMMY:"));
    Serial.println(raw);
  }

  _lastWhammy = mapped;
  return mapped;
}

void GuitarInput::readPacket(InputPacket& packet) {
  packet.byte0 = readButtons();
  packet.byte1 = readWhammy();
}
