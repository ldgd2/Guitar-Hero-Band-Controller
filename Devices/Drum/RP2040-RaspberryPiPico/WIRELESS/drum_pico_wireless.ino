/*
 * ============================================================================
 * Mode: WIRELESS (Transmits to Dedicated Dongle)
 * MCU: Raspberry Pi Pico (RP2040)
 * Radio: NRF24L01+ with 3.3V adapter (2Mbps, 1-2ms air latency)
 * Expansion: CD74HC4067 16-Channel Multiplexer (Pads C0-C5, C6-C15 to GND)
 * Pair System: 1:1 Dynamic Marriage with Dedicated RP2040 Dongle

 * ============================================================================
 */

#include "../../../shared/BandController.h"
#include "../../shared/DrumInput.h"

// ============================================================================
// INSTRUMENT CONFIGURATION
// ============================================================================
#define INSTRUMENT_TYPE   INST_DRUM
#define DEFAULT_COLOR     4   // Magenta default for drums

// RP2040 NRF24L01 SPI0 Pin Mapping
#define PICO_PIN_CE       17
#define PICO_PIN_CSN      20
#define PICO_PIN_PAIR     15
#define PICO_PIN_BATTERY  27  // GP27 = ADC1 (Battery voltage divider)

// Multiplexer Pin Mapping on RP2040
#define PICO_MUX_S0       2
#define PICO_MUX_S1       3
#define PICO_MUX_S2       4
#define PICO_MUX_S3       5
#define PICO_MUX_SIG      26  // GP26 = ADC0
#define PICO_PIN_KICK     10  // Digital foot pedal switch

// RGB LED (Common Anode on RP2040 PWM pins GP6, GP7, GP8)
#define PICO_LED_R        6
#define PICO_LED_G        7
#define PICO_LED_B        8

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
  pinMode(PICO_PIN_PAIR, INPUT_PULLUP);

  // Initialize LED subsystem (Common Anode = true, All hardware PWM on RP2040)
  led.begin(PICO_LED_R, PICO_LED_G, PICO_LED_B, true, false);

  // Initialize Device Identity as Drum
  device.begin(INSTRUMENT_TYPE, DEFAULT_COLOR);

  // Initialize Battery Monitoring
  battery.begin(PICO_PIN_BATTERY);

  // Initialize Multiplexer and Sensors with RP2040 GPIOs
  // Menu buttons disabled: pins 6/7/8 are the RGB LED and this build has no menu UI.
  DrumKitConfig drumCfg = makeLegacyDrumKit(PICO_PIN_KICK,
                                            PICO_MUX_S0, PICO_MUX_S1,
                                            PICO_MUX_S2, PICO_MUX_S3,
                                            PICO_MUX_SIG);
  drumCfg.btnStart = -1;
  drumCfg.btnSelect = -1;
  drumCfg.btnUp = -1;
  drumCfg.btnDown = -1;
  drum.begin(drumCfg);

  // Initialize RF Wireless Comms (Connects to Dedicated Dongle)
  if (!radio.begin(PICO_PIN_CE, PICO_PIN_CSN, device, led)) {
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
  radio.checkPairButton(PICO_PIN_PAIR, device, led);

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
