/*
 * ============================================================================
 * GUITAR HERO - STRING CONTROLLER (ARDUINO PRO MICRO - ATmega32U4)
 * ============================================================================
 * Mode: WIRELESS (Transmits to Dedicated Dongle)
 * MCU: Arduino Pro Micro / Leonardo (ATmega32U4 - 5V 16MHz)
 * Radio: NRF24L01+ with 3.3V adapter (2Mbps, 1-2ms air latency)
 * SPI: Hardware SPI (MISO 14, SCK 15, MOSI 16) + CE 9, CSN 10
 * Instrument: Guitar / Bass (Configurable via INSTRUMENT_TYPE)
 * Power: 2x 18650 + TP4056 + Step-Up 5V
 *
 * Author: Guitar Hero DIY Project
 * License: MIT
 * ============================================================================
 */

#include "../../../shared/BandController.h"
#include "../../shared/GuitarInput.h"

// ============================================================================
// INSTRUMENT CONFIGURATION
// ============================================================================
#define INSTRUMENT_TYPE   INST_GUITAR   // Change to INST_BASS for Bass

// Pro Micro NRF24L01 Hardware SPI Pinout
#define CE_PIN        9
#define CSN_PIN       10
#define PIN_PAIR      A1
#define PIN_BATTERY   A3

// Guitar Hardware Inputs
#define PM_PIN_GREEN       2
#define PM_PIN_RED         3
#define PM_PIN_YELLOW      4
#define PM_PIN_BLUE        5
#define PM_PIN_ORANGE      6
#define PM_PIN_STRUM_UP    7
#define PM_PIN_STRUM_DOWN  8
#define PM_PIN_START       A2
#define PM_PIN_WHAMMY      A0

// RGB LED (Common Anode on Pro Micro pins)
#define PIN_LED_R     A4
#define PIN_LED_G     A5
#define PIN_LED_B     A6

// ============================================================================
// SYSTEM MODULES
// ============================================================================
DeviceManager   device;
LEDManager      led;
BatteryManager  battery;
RadioManager    radio;
GuitarInput     guitar;

// Timing State
uint32_t lastTxTime = 0;
uint32_t lastAnimFrame = 0;

void setup() {
  // Pin setup for pair button
  pinMode(PIN_PAIR, INPUT_PULLUP);

  // Initialize LED subsystem (Common Anode = true, all digital on analog pins)
  led.begin(PIN_LED_R, PIN_LED_G, PIN_LED_B, true, true);

  // Initialize Device Identity
  device.begin(INSTRUMENT_TYPE);

  // Initialize Battery Monitoring
  battery.begin(PIN_BATTERY);

  // Initialize Guitar Inputs
  guitar.begin(PM_PIN_GREEN, PM_PIN_RED, PM_PIN_YELLOW,
               PM_PIN_BLUE, PM_PIN_ORANGE,
               PM_PIN_STRUM_UP, PM_PIN_STRUM_DOWN,
               PM_PIN_START, PM_PIN_WHAMMY);

  // Initialize RF Wireless Comms (Connects to Dedicated Dongle)
  if (!radio.begin(CE_PIN, CSN_PIN, device, led)) {
    // Radio failed: rapid red flashing alert
    while (1) {
      led.setRawRGB(0, 255, 255);
      delay(50);
      led.setRawRGB(255, 255, 255);
      delay(50);
    }
  }

  lastTxTime = micros();
  lastAnimFrame = millis();
}

void loop() {
  uint32_t nowMicros = micros();
  uint32_t nowMillis = millis();

  // ========== PRIORITY 1: Battery Monitoring (5s Interval) ==========
  battery.update(&led);

  // Safe halt if critical battery reached to prevent cell damage
  if (battery.isCritical()) {
    led.setRawRGB(0, 255, 255); // Red solid
    delay(1000);
    return;
  }

  // ========== PRIORITY 2: Check Pair Button (Hold 3s) ==========
  radio.checkPairButton(PIN_PAIR, device, led);

  // ========== PRIORITY 3: Pairing State Machine ==========
  if (device.isPairing()) {
    radio.handlePairing(device, led);
    led.update();
    return;
  }

  // ========== PRIORITY 4: Transmit Input Packet to Dongle (500Hz = 2ms) ==========
  if (device.isConnected() && (nowMicros - lastTxTime >= BAND_TX_INTERVAL_US)) {
    InputPacket packet;
    guitar.readPacket(packet);
    radio.transmit((const uint8_t*)&packet, sizeof(packet), device, led);
    lastTxTime = nowMicros;
  }

  // ========== PRIORITY 5: LED Animations (50 FPS = 20ms) ==========
  if (nowMillis - lastAnimFrame >= BAND_ANIM_FRAME_MS) {
    led.update();
    lastAnimFrame = nowMillis;
  }
}
