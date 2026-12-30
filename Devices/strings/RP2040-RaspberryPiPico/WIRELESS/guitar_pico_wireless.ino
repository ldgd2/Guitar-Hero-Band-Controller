/*
 * ============================================================================
 * Mode: WIRELESS (Transmits to Dedicated Dongle)
 * MCU: Raspberry Pi Pico (RP2040)
 * Radio: NRF24L01+ with 3.3V adapter (2Mbps, 1-2ms air latency)
 * Instrument: Guitar / Bass (Configurable via INSTRUMENT_TYPE)
 * Pair System: 1:1 Dynamic Marriage with Dedicated RP2040 Dongle
 * ============================================================================
 */

#include "../../../shared/BandController.h"
#include "../../shared/GuitarInput.h"

// ============================================================================
// INSTRUMENT CONFIGURATION
// ============================================================================
#define INSTRUMENT_TYPE   INST_GUITAR   // Change to INST_BASS for Bass

// RP2040 NRF24L01 SPI0 Pin Mapping
#define PICO_PIN_CE       17
#define PICO_PIN_CSN      20
#define PICO_PIN_PAIR     15
#define PICO_PIN_BATTERY  27  // GP27 = ADC1 (Battery voltage divider)

// RP2040 Guitar Hardware Pins
#define PICO_PIN_GREEN    2
#define PICO_PIN_RED      3
#define PICO_PIN_YELLOW   4
#define PICO_PIN_BLUE     5
#define PICO_PIN_ORANGE   6
#define PICO_PIN_STRUM_UP 7
#define PICO_PIN_STRUM_DN 8
#define PICO_PIN_START    9
#define PICO_PIN_WHAMMY   26  // GP26 = ADC0

// RGB LED (Common Anode on RP2040 PWM pins GP12, GP13, GP14)
#define PICO_LED_R        12
#define PICO_LED_G        13
#define PICO_LED_B        14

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
  pinMode(PICO_PIN_PAIR, INPUT_PULLUP);

  // Initialize LED subsystem (Common Anode = true, All hardware PWM on RP2040)
  led.begin(PICO_LED_R, PICO_LED_G, PICO_LED_B, true, false);

  // Initialize Device Identity
  device.begin(INSTRUMENT_TYPE);

  // Initialize Battery Monitoring
  battery.begin(PICO_PIN_BATTERY);

  // Initialize Guitar Inputs with RP2040 GPIOs
  guitar.begin(PICO_PIN_GREEN, PICO_PIN_RED, PICO_PIN_YELLOW,
               PICO_PIN_BLUE, PICO_PIN_ORANGE,
               PICO_PIN_STRUM_UP, PICO_PIN_STRUM_DN,
               PICO_PIN_START, PICO_PIN_WHAMMY);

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
  radio.checkPairButton(PICO_PIN_PAIR, device, led);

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
