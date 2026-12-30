/**
 * ============================================================================
 * GUITAR HERO BAND CONTROLLER - SSD1306 OLED DRIVER (I2C)
 * ============================================================================
 * Hardware driver for SSD1306 OLED displays (0.96" and 1.3" clones).
 * Communicates via Wire with safe 16-byte chunking (compatible with AVR 32-byte limit).
 * ============================================================================
 */

#ifndef SSD1306_DRIVER_H
#define SSD1306_DRIVER_H

#include <Arduino.h>
#include <Wire.h>
#include "IDisplayDriver.h"

class SSD1306Driver : public IDisplayDriver {
private:
  uint8_t _i2cAddr;
  uint8_t _width;
  uint8_t _height;
  uint8_t _pages;
  bool _available;

  void sendCommand(uint8_t cmd) {
    Wire.beginTransmission(_i2cAddr);
    Wire.write(0x00); // Co = 0, D/C# = 0 (Command stream)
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
  SSD1306Driver(uint8_t i2cAddr = 0x3C, uint8_t w = 128, uint8_t h = 64)
    : _i2cAddr(i2cAddr), _width(w), _height(h), _pages(h / 8), _available(false) {}

  bool begin() override {
    Wire.begin();
    #if defined(ARDUINO_ARCH_RP2040)
    Wire.setClock(400000); // 400kHz fast I2C on RP2040
    #elif defined(TWBR)
    TWBR = 12; // 400kHz on 16MHz AVR (ATmega328P / ATmega32U4)
    #endif

    // Ping address to check physical presence without hanging
    Wire.beginTransmission(_i2cAddr);
    if (Wire.endTransmission() != 0) {
      _available = false;
      return false;
    }

    _available = true;

    // SSD1306 Initialization Sequence (Page Addressing Mode)
    sendCommand(0xAE); // Display OFF
    sendCommand2(0xD5, 0x80); // Set clock divide ratio / oscillator frequency
    sendCommand2(0xA8, _height - 1); // Set multiplex ratio (63 for 64h, 31 for 32h)
    sendCommand2(0xD3, 0x00); // Display offset 0
    sendCommand(0x40);        // Set start line 0
    sendCommand2(0x8D, 0x14); // Enable internal charge pump
    sendCommand2(0x20, 0x02); // Set memory addressing mode: Page Addressing Mode
    sendCommand(0xA1);        // Segment remap (column 127 mapped to SEG0, flip H)
    sendCommand(0xC8);        // COM output scan direction: remapped (flip V)
    sendCommand2(0xDA, (_height == 32) ? 0x02 : 0x12); // COM pins configuration
    sendCommand2(0x81, 0xCF); // Contrast control (0xCF = standard bright)
    sendCommand2(0xD9, 0xF1); // Pre-charge period
    sendCommand2(0xDB, 0x40); // VCOMH deselect level
    sendCommand(0xA4);        // Entire display ON from RAM content
    sendCommand(0xA6);        // Normal display (non-inverted)
    sendCommand(0xAF);        // Display ON

    clear();
    return true;
  }

  bool isAvailable() const override {
    return _available;
  }

  void clear() override {
    if (!_available) return;
    for (uint8_t page = 0; page < _pages; page++) {
      setCursor(page, 0);
      Wire.beginTransmission(_i2cAddr);
      Wire.write(0x40); // Data stream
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

    sendCommand(0xB0 + (page & 0x07));
    sendCommand(0x00 + (col & 0x0F));
    sendCommand(0x10 + ((col >> 4) & 0x0F));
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

#endif // SSD1306_DRIVER_H
