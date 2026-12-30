/*
 * ============================================================================
 * GUITAR HERO - BITSTREAM DRUM CONTROLLER (ATmega328PB / ATmega328P / ATmega32U4)
 * ============================================================================
 * MCU: Microchip ATmega328P / ATmega328PB / ATmega32U4 (16MHz)
 * Mode: WIRELESS (Transmits to Dedicated Dongle)
 * ADC: Standard 10-bit Resolution (1024 levels, Prescaler 16 = 1MHz ADC Clock)
 * Radio: NRF24L01+ with 3.3V adapter (2Mbps, 1-2ms air latency)
 * Expansion: CD74HC4067 16-Channel Multiplexer (Pads C0-C5, C6-C15 to GND)
 * Power: 2x 18650 + TP4056 + Step-Up 5V
 *
 * Author: Guitar Hero DIY Project
 * License: MIT
 * ============================================================================
 */

#include "../../../shared/BandController.h"
#include "../../shared/DrumInput.h"

// ============================================================================
// INSTRUMENT CONFIGURATION
// ============================================================================
#define INSTRUMENT_TYPE   INST_DRUM
#define DEFAULT_COLOR     4   // Magenta default for drums

// Pin Definitions for Classic Nano
#define CE_PIN        9
#define CSN_PIN       10
#define PIN_PAIR      A2
#define PIN_BATTERY   A6

// RGB Pins (Pins 5, 6 PWM; A3 digital)
#define PIN_LED_R     5
#define PIN_LED_G     6
#define PIN_LED_B     A3

// ============================================================================
// SYSTEM MODULES
// ============================================================================
DeviceManager   device;
LEDManager      led;
BatteryManager  battery;
RadioManager    radio;
DrumInput       drum;

// Timing State
uint32_t lastScanTime = 0;
uint32_t lastTxTime = 0;
uint32_t lastAnimFrame = 0;

void setup() {
  // Pin setup for pair button
  pinMode(PIN_PAIR, INPUT_PULLUP);

  // Initialize LED subsystem (Common Anode = true, Blue is digital = true)
  led.begin(PIN_LED_R, PIN_LED_G, PIN_LED_B, true, true);

  // Initialize Device Identity as Drum
  device.begin(INSTRUMENT_TYPE, DEFAULT_COLOR);

  // Initialize Battery Monitoring
  battery.begin(PIN_BATTERY);

  // Initialize Multiplexer and Sensors (10-bit AVR ADC with Prescaler 16)
  // Menu buttons disabled: wireless build has no menu UI and pin 6 is LED_G.
  DrumKitConfig drumCfg = makeDefaultDrumKit();
  drumCfg.btnStart = -1;
  drumCfg.btnSelect = -1;
  drumCfg.btnUp = -1;
  drumCfg.btnDown = -1;
  drum.begin(drumCfg);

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

  lastScanTime = micros();
  lastTxTime = micros();
  lastAnimFrame = millis();
}

void loop() {
  uint32_t nowMicros = micros();
  uint32_t nowMillis = millis();

  // ========== PRIORITY 1: High-Frequency Piezo Scan (2000Hz = 500µs) ==========
  if (nowMicros - lastScanTime >= SCAN_INTERVAL_US) {
    drum.scanPiezos(&led);
    lastScanTime = nowMicros;
  }

  // ========== PRIORITY 2: Battery Monitoring (5s Interval) ==========
  battery.update(&led);

  // Safe halt on critical battery
  if (battery.isCritical()) {
    led.setRawRGB(0, 255, 255); // Red solid
    delay(1000);
    return;
  }

  // ========== PRIORITY 3: Check Pair Button (Hold 3s) ==========
  radio.checkPairButton(PIN_PAIR, device, led);

  // ========== PRIORITY 4: Pairing State Machine ==========
  if (device.isPairing()) {
    radio.handlePairing(device, led);
    led.update();
    return;
  }

  // ========== PRIORITY 5: Transmit Input Packet to Dongle (500Hz = 2ms) ==========
  if (device.isConnected() && (nowMicros - lastTxTime >= BAND_TX_INTERVAL_US)) {
    InputPacket packet;
    drum.readPacket(packet);
    radio.transmit((const uint8_t*)&packet, sizeof(packet), device, led);
    lastTxTime = nowMicros;
  }

  // ========== PRIORITY 6: LED Animations (50 FPS = 20ms) ==========
  if (nowMillis - lastAnimFrame >= BAND_ANIM_FRAME_MS) {
    led.update();
    lastAnimFrame = nowMillis;
  }
}
