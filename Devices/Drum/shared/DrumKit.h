#ifndef DRUM_KIT_H
#define DRUM_KIT_H

#include <Arduino.h>

// ============================================================================
// BOARD DEFAULT PINS (per architecture)
// ============================================================================
#if defined(ARDUINO_ARCH_RP2040) || defined(PICO_BOARD)
  #define DEFAULT_MUX_S0        2
  #define DEFAULT_MUX_S1        3
  #define DEFAULT_MUX_S2        4
  #define DEFAULT_MUX_S3        5
  #define DEFAULT_MUX_SIG       26 // GP26 = ADC0 on RP2040

  #define DEFAULT_PIN_START     6
  #define DEFAULT_PIN_SELECT    7
  #define DEFAULT_PIN_UP        8
  #define DEFAULT_PIN_DOWN      9
  #define DEFAULT_PIN_KICK      10
#else
  // Arduino Nano / Pro Micro (ATmega328P / ATmega32U4)
  #define DEFAULT_MUX_S0        2
  #define DEFAULT_MUX_S1        3
  #define DEFAULT_MUX_S2        4
  #define DEFAULT_MUX_S3        5
  #define DEFAULT_MUX_SIG       A0

  #define DEFAULT_PIN_START     6
  #define DEFAULT_PIN_SELECT    7
  #define DEFAULT_PIN_UP        8
  #define DEFAULT_PIN_DOWN      A1
  #define DEFAULT_PIN_KICK      12
#endif

// ============================================================================
// LEGACY PAD IDS (GH standard layout: bits 2..7 of packet byte0)
// ============================================================================
#define DRUM_PAD_SNARE   0   // Red Pad (Caja)
#define DRUM_PAD_TOM1    1   // Yellow Pad
#define DRUM_PAD_TOM2    2   // Blue Pad
#define DRUM_PAD_TOM3    3   // Orange Pad / Hi-Hat
#define DRUM_PAD_CYMBAL  4   // Green Pad / Crash
#define DRUM_PAD_KICK    5   // Kick Pedal output bit

#define NUM_DRUM_PADS    6   // Legacy constant: standard GH kit has 6 outputs

// ============================================================================
// CAPACITY LIMITS
// ============================================================================
#define DRUM_MAX_PADS    8    // Analog piezo pads scanned through the sampler
#define DRUM_MAX_KICKS   4    // Kick inputs (each analog piezo or digital switch)
#define DRUM_MAX_HITS    (DRUM_MAX_PADS + DRUM_MAX_KICKS) // 12 logical hits
#define HIT_BUFFER_SIZE  16

// ============================================================================
// TIMING CONSTANTS (EXPERT FULL-COMBO TUNED - ZERO PAD BLOCKING)
// ============================================================================
// Ultra-fast peak integration window (0.8ms): captures strike peak quickly.
// This is the ONLY latency the DSP adds on purpose: it waits for the attack
// transient to peak so velocity is accurate. It never delays threshold detect.
#define PEAK_SCAN_WINDOW_US   800

// Retrigger mask per hit: only applies to the SAME hit that was struck
// to prevent its own piezo from bouncing, without EVER affecting other hits!
#define PAD_RETRIGGER_MS      12
#define KICK_RETRIGGER_MS     15

// Multi-pad scanning interval: 500µs = 2000Hz scanner
#define SCAN_INTERVAL_US      500

// ============================================================================
// HIT / ADC TYPES
// ============================================================================
#define HIT_TYPE_ANALOG   0   // Piezo sensor read through the ADC sampler
#define HIT_TYPE_DIGITAL  1   // Switch / button on a GPIO pin (to GND)

#define DRUM_ADC_MUX        0  // 74HC4051/4067 mux + 1 analog pin
#define DRUM_ADC_MCP3008    1  // MCP3008 10-bit SPI ADC (up to 8 dedicated ch)
#define DRUM_ADC_INTERNAL   2  // Direct analogRead() on MCU pins

// ============================================================================
// CONFIG STRUCTS
// ============================================================================

// One analog piezo pad.
struct PadConfig {
  uint8_t  adcChannel;      // Physical ADC channel (mux ch, MCP3008 CH0-7, or analog pin)
  uint16_t thresholdMin;    // Noise floor (above frame vibration, below soft hits)
  uint16_t thresholdMax;    // Saturation value (maps to 100% velocity)
  uint8_t  retriggerMs;     // Anti-bounce cooldown for THIS pad only
  uint8_t  outBit;          // Packet bit index (2..15). Two pads may share a bit.
};

// One kick input: analog piezo pedal OR digital switch.
struct KickConfig {
  uint8_t  type;            // HIT_TYPE_ANALOG | HIT_TYPE_DIGITAL
  uint8_t  source;          // digital: GPIO pin | analog: ADC channel
  uint16_t thresholdMin;    // analog only
  uint16_t thresholdMax;    // analog only
  uint8_t  retriggerMs;     // digital: re-fire period while held | analog: anti-bounce
  uint8_t  velocity;        // digital: fixed velocity (analog ignores this)
  uint8_t  outBit;          // Packet bit index (2..15). Share a bit to merge inputs.
};

// Full kit description: how many pads, how many kicks, which are analog or
// digital, which ADC front-end, and where every pin lives.
struct DrumKitConfig {
  uint8_t numPads;
  PadConfig pads[DRUM_MAX_PADS];

  uint8_t numKicks;
  KickConfig kicks[DRUM_MAX_KICKS];

  // Analog front-end
  uint8_t adcType;          // DRUM_ADC_MUX | DRUM_ADC_MCP3008 | DRUM_ADC_INTERNAL

  // Mux pins (adcType == DRUM_ADC_MUX)
  int8_t muxS0, muxS1, muxS2, muxS3, muxSig;

  // MCP3008 pins, bit-banged SPI (adcType == DRUM_ADC_MCP3008)
  int8_t mcpCs, mcpSck, mcpMosi, mcpMiso;

  // Menu buttons (-1 = not installed)
  int8_t btnStart, btnSelect, btnUp, btnDown;
};

// Standard kit: 6 analog pads on mux channels 0-5 + 1 digital kick switch.
// The digital kick shares outBit 7 with pad 5, reproducing the legacy
// "piezo pedal on mux ch5 OR switch on pin" dual behaviour.
DrumKitConfig makeDefaultDrumKit();

// Legacy helper matching the old begin(kickPin, s0..s3, sig) signature.
DrumKitConfig makeLegacyDrumKit(int8_t kickPin,
                                uint8_t s0, uint8_t s1, uint8_t s2, uint8_t s3, uint8_t sig);

#endif // DRUM_KIT_H
