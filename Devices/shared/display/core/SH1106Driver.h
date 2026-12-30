/**
 * ============================================================================
 * GUITAR HERO BAND CONTROLLER - SH1106 OLED DRIVER (I2C)
 * ============================================================================
 * Hardware driver for 1.3" OLED displays using the SH1106 controller.
 * Differences from SSD1306:
 * - 132x64 internal RAM buffer requires a 2-pixel column offset for 128-wide panels.
 * - Charge pump sequence differs slightly.
 * ============================================================================
 */

#ifndef SH1106_DRIVER_H
#define SH1106_DRIVER_H

#include <Arduino.h>
#include <Wire.h>
#include "IDisplayDriver.h"

class SH1106Driver : public IDisplayDriver {
private:
  uint8_t _i2cAddr;
  uint8_t _width;
  uint8_t _height;
  uint8_t _pages;
  uint8_t _colOffset;
  bool _available;

  void sendCommand(uint8_t cmd) {
    Wire.beginTransmission(_i2cAddr);
    Wire.write(0x00);
    Wire.write(cmd);
    Wire.endTransmission();
  }

  void sendCommand2(uint8_t c1, uint8_t c2) {
    Wire.beginTransmission(_i2cAddr);
    Wire.write(0x00);
    Wire.write(c1);
    Wire.write(c2);
    Wire.endTransmission();
  }

public:
  SH1106Driver(uint8_t i2cAddr = 0x3C, uint8_t w = 128, uint8_t h = 64, uint8_t colOffset = 2)
    : _i2cAddr(i2cAddr), _width(w), _height(h), _pages(h / 8), _colOffset(colOffset), _available(false) {}

  bool begin() override {
    Wire.begin();
    #if defined(ARDUINO_ARCH_RP2040)
    Wire.setClock(400000);
    #elif defined(TWBR)
    TWBR = 12;
    #endif

    Wire.beginTransmission(_i2cAddr);
    if (Wire.endTransmission() != 0) {
      _available = false;
      return false;
    }

    _available = true;

    // SH1106 Startup Sequence
    sendCommand(0xAE); // Display OFF
    sendCommand2(0xD5, 0x80); // Set clock divide
    sendCommand2(0xA8, _height - 1); // Set multiplex
    sendCommand2(0xD3, 0x00); // Display offset 0
    sendCommand(0x40);        // Start line 0
    sendCommand2(0xAD, 0x8B); // DC-DC control mode: built-in DC-DC ON
    sendCommand2(0x32, 0x00); // Set pump voltage
    sendCommand(0xA1);        // Segment remap (column 131 mapped to SEG0)
    sendCommand(0xC8);        // COM scan direction (flip V)
    sendCommand2(0xDA, 0x12); // Alternative COM pin config
    sendCommand2(0x81, 0xCF); // Contrast
    sendCommand2(0xD9, 0x22); // Pre-charge
    sendCommand2(0xDB, 0x35); // VCOM deselect
    sendCommand(0xA4);        // Normal display mode
    sendCommand(0xA6);        // Non-inverted
    sendCommand(0xAF);        // Display ON

    clear();
    return true;
  }

  bool isAvailable() const override { return _available; }

  void clear() override {
    if (!_available) return;
    for (uint8_t page = 0; page < _pages; page++) {
      setCursor(page, 0);
      Wire.beginTransmission(_i2cAddr);
      Wire.write(0x40);
      for (uint8_t col = 0; col < _width; col++) {
        Wire.write(0x00);
        if ((col & 0x0F) == 0x0F) {
          Wire.endTransmission();
          Wire.beginTransmission(_i2cAddr);
          Wire.write(0x40);
        }
      }
      Wire.endTransmission();
    }
  }

  void setCursor(uint8_t page, uint8_t col) override {
    if (!_available) return;
    if (page >= _pages) page = _pages - 1;
    if (col >= _width) col = _width - 1;

    uint8_t targetCol = col + _colOffset;
    sendCommand(0xB0 + (page & 0x07));
    sendCommand(0x00 + (targetCol & 0x0F));
    sendCommand(0x10 + ((targetCol >> 4) & 0x0F));
  }

  void writeData(uint8_t data) override {
    if (!_available) return;
    Wire.beginTransmission(_i2cAddr);
    Wire.write(0x40);
    Wire.write(data);
    Wire.endTransmission();
  }

  void writeDataChunk(const uint8_t* buffer, uint16_t length) override {
    if (!_available || !buffer || length == 0) return;
    uint16_t sent = 0;
    while (sent < length) {
      uint8_t chunkSize = (length - sent > 16) ? 16 : (length - sent);
      Wire.beginTransmission(_i2cAddr);
      Wire.write(0x40);
      for (uint8_t i = 0; i < chunkSize; i++) {
        Wire.write(buffer[sent++]);
      }
      Wire.endTransmission();
    }
  }

  void setContrast(uint8_t contrast) override {
    if (!_available) return;
    sendCommand2(0x81, contrast);
  }

  void setInverted(bool inverted) override {
    if (!_available) return;
    sendCommand(inverted ? 0xA7 : 0xA6);
  }

  void setPower(bool on) override {
    if (!_available) return;
    sendCommand(on ? 0xAF : 0xAE);
  }

  uint8_t width() const override { return _width; }
  uint8_t height() const override { return _height; }
  uint8_t pages() const override { return _pages; }
};

#endif // SH1106_DRIVER_H
