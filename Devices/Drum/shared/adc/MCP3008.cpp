#include "MCP3008.h"

void MCP3008::begin(int8_t cs, int8_t sck, int8_t mosi, int8_t miso) {
  _cs = cs; _sck = sck; _mosi = mosi; _miso = miso;

  pinMode(_cs, OUTPUT);
  pinMode(_sck, OUTPUT);
  pinMode(_mosi, OUTPUT);
  pinMode(_miso, INPUT);

  digitalWrite(_cs, HIGH);
  digitalWrite(_sck, LOW);
  digitalWrite(_mosi, LOW);
}

uint8_t MCP3008::transferByte(uint8_t data) {
  uint8_t rx = 0;
  for (int8_t i = 7; i >= 0; i--) {
    digitalWrite(_mosi, (data >> i) & 0x01);
    digitalWrite(_sck, HIGH);
    // SPI mode 0: slave updates MISO on the falling edge, so the bit is
    // stable while SCK is high - sample it here, before pulling SCK low.
    rx = (rx << 1) | (digitalRead(_miso) ? 1 : 0);
    digitalWrite(_sck, LOW);
  }
  return rx;
}

uint16_t MCP3008::readChannel(uint8_t channel) {
  if (channel > 7) return 0;

  digitalWrite(_cs, LOW);
  delayMicroseconds(1);    // tCS setup before first clock

  transferByte(0x01);                    // start bit + SGL/DIF frame
  uint8_t b1 = transferByte(0x80 | (channel << 4)); // single-ended + D2..D0
  uint8_t b2 = transferByte(0x00);

  digitalWrite(_cs, HIGH);

  return ((uint16_t)(b1 & 0x07) << 8) | b2;
}
