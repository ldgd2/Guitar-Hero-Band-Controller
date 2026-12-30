/**
 * ============================================================================
 * GUITAR HERO BAND CONTROLLER - DISPLAY DRIVER INTERFACE
 * ============================================================================
 * Hardware abstraction interface for monochrome OLED / LCD displays.
 * Pure virtual interface allowing plug-and-play drivers (SSD1306, SH1106, etc.)
 * ============================================================================
 */

#ifndef IDISPLAY_DRIVER_H
#define IDISPLAY_DRIVER_H

#include <Arduino.h>

class IDisplayDriver {
public:
  virtual ~IDisplayDriver() {}

  /**
   * Initializes hardware bus (I2C/SPI) and sends startup command sequence.
   * Returns true if display acknowledged on the bus, false if disconnected.
   */
  virtual bool begin() = 0;

  /**
   * Returns true if display was detected and is responsive.
   */
  virtual bool isAvailable() const = 0;

  /**
   * Clears the entire display memory.
   */
  virtual void clear() = 0;

  /**
   * Sets page (0 to pages-1) and column (0 to width-1) address.
   */
  virtual void setCursor(uint8_t page, uint8_t col) = 0;

  /**
   * Writes a single 8-pixel vertical slice data byte at current cursor.
   */
  virtual void writeData(uint8_t data) = 0;

  /**
   * Writes a contiguous buffer of data bytes, handling hardware bus chunking.
   */
  virtual void writeDataChunk(const uint8_t* buffer, uint16_t length) = 0;

  /**
   * Sets display hardware contrast (0 to 255).
   */
  virtual void setContrast(uint8_t contrast) = 0;

  /**
   * Inverts display output (true = black pixels on white background).
   */
  virtual void setInverted(bool inverted) = 0;

  /**
   * Powers display panel ON or OFF (sleep mode for battery saving).
   */
  virtual void setPower(bool on) = 0;

  /**
   * Display dimensions in pixels and memory pages.
   */
  virtual uint8_t width() const = 0;
  virtual uint8_t height() const = 0;
  virtual uint8_t pages() const = 0;
};

#endif // IDISPLAY_DRIVER_H
