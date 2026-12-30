/*
 * ============================================================================
 * GUITAR HERO - STRING CONTROLLER (LGT8F328P @ 32MHz)
 * ============================================================================
 * MCU: LogicGreen LGT8F328P (32MHz Internal RC / High-Speed AVR)
 * Mode: WIRELESS (Transmits to Dedicated Dongle)
 * ADC: 12-bit Resolution for Whammy bar (0-4095 mapped smoothly)
 * Clock: 32MHz (Double execution speed -> zero latency button scanning & SPI)
 * Radio: NRF24L01+ with 3.3V adapter (Fed from 5V pin via AMS1117)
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

// Pin Definitions for LGT8F328P Nano
#define CE_PIN        9
#define CSN_PIN       10
#define PIN_PAIR      A1
#define PIN_BATTERY   A7

#define PIN_LED_R     3
#define PIN_LED_G     5
#define PIN_LED_B     6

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

  // Initialize LED subsystem (Common Anode = true)
  led.begin(PIN_LED_R, PIN_LED_G, PIN_LED_B, true);

  // Initialize Device Identity
  device.begin(INSTRUMENT_TYPE);

  // Initialize Battery Monitoring
  battery.begin(PIN_BATTERY);

  // Initialize Guitar Inputs (12-bit ADC mode auto-detected on LGT8F)
  guitar.begin();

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
