#ifndef MCP3008_H
#define MCP3008_H

#include <Arduino.h>
#include "IAnalogSampler.h"

// ============================================================================
// MCP3008 - 10-bit 8-channel SPI ADC, bit-banged (no SPI library needed).
// Every piezo gets a DEDICATED channel: no mux settling, no dummy reads,
// and the piezo front-end (Schottky clamps + RC filter) sees a clean input.
//
// Timing: 24 clocks per conversion at ~1-2MHz effective SCK ~= 15-30us per
// channel. Scanning 6 channels costs ~100-180us, comparable to the mux.
// Protocol per datasheet sec 6.1 (single-ended mode):
//   send 0x01 | (0x80 | ch<<4) | 0x00  ->  receive 3 bytes
//   result = ((byte1 & 0x07) << 8) | byte2   (10 bits, 0-1023)
// ============================================================================
class MCP3008 : public IAnalogSampler {
public:
  void begin(int8_t cs, int8_t sck, int8_t mosi, int8_t miso);

  uint16_t readChannel(uint8_t channel) override; // channel = CH0..CH7

private:
  uint8_t transferByte(uint8_t data);

  int8_t _cs, _sck, _mosi, _miso;
};

#endif // MCP3008_H
