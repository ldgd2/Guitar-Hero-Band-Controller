#include "DrumKit.h"
#include <string.h>

// ============================================================================
// FACTORY: default kit
// ============================================================================
// Layout reproduces the legacy behaviour exactly:
//   - 6 analog pads on mux channels 0-5 (pad 5 = kick position on the mux)
//   - 1 digital kick switch whose hits are OR-ed into the same output bit 7
// To build a kit with an ANALOG kick pedal instead, set kicks[0].type =
// HIT_TYPE_ANALOG, source = its ADC channel, and give pads only 5 entries.
// ============================================================================
DrumKitConfig makeDefaultDrumKit() {
  DrumKitConfig cfg;
  memset(&cfg, 0, sizeof(cfg));

  cfg.numPads = NUM_DRUM_PADS; // 6
  cfg.numKicks = 1;
  cfg.adcType = DRUM_ADC_MUX;

  cfg.muxS0 = DEFAULT_MUX_S0;
  cfg.muxS1 = DEFAULT_MUX_S1;
  cfg.muxS2 = DEFAULT_MUX_S2;
  cfg.muxS3 = DEFAULT_MUX_S3;
  cfg.muxSig = DEFAULT_MUX_SIG;
  cfg.mcpCs = cfg.mcpSck = cfg.mcpMosi = cfg.mcpMiso = -1;

  cfg.btnStart  = DEFAULT_PIN_START;
  cfg.btnSelect = DEFAULT_PIN_SELECT;
  cfg.btnUp     = DEFAULT_PIN_UP;
  cfg.btnDown   = DEFAULT_PIN_DOWN;

  // ---- Calibrated noise floors per pad -------------------------------
  // Mechanical frame vibrations through plastic measure ~15-32 ADC (10-bit)
  // or ~60-130 ADC (12-bit). Direct drumstick strikes measure ~120-900
  // (10-bit) or ~500-3600 (12-bit). Thresholds sit between the two so frame
  // noise is filtered WITHOUT EVER BLOCKING SIMULTANEOUS COMBINATIONS.
  #if defined(__LGT8F__) || defined(__LGT8FX8P__)
  // 12-bit ADC (0 - 4095) for LGT8F328P @ 32MHz
  const uint16_t mins[NUM_DRUM_PADS] = { 180, 190, 190, 200, 170, 300 };
  const uint16_t maxs[NUM_DRUM_PADS] = { 3600, 3600, 3600, 3600, 3400, 3800 };
  #else
  // 10-bit ADC (0 - 1023) for standard ATmega / AVR / RP2040
  const uint16_t mins[NUM_DRUM_PADS] = { 45, 48, 48, 50, 42, 75 };
  const uint16_t maxs[NUM_DRUM_PADS] = { 900, 900, 900, 900, 850, 950 };
  #endif

  for (uint8_t i = 0; i < cfg.numPads; i++) {
    cfg.pads[i].adcChannel  = i;             // mux channel == pad index
    cfg.pads[i].thresholdMin = mins[i];
    cfg.pads[i].thresholdMax = maxs[i];
    cfg.pads[i].retriggerMs  = (i == DRUM_PAD_KICK) ? KICK_RETRIGGER_MS : PAD_RETRIGGER_MS;
    cfg.pads[i].outBit       = i + 2;        // GH layout: bits 2..7
  }

  // Digital kick switch: shares output bit 7 with pad 5 (kick position).
  cfg.kicks[0].type         = HIT_TYPE_DIGITAL;
  cfg.kicks[0].source       = DEFAULT_PIN_KICK;
  cfg.kicks[0].thresholdMin = 0;
  cfg.kicks[0].thresholdMax = 0;
  cfg.kicks[0].retriggerMs  = KICK_RETRIGGER_MS;
  cfg.kicks[0].velocity     = 255;
  cfg.kicks[0].outBit       = DRUM_PAD_KICK + 2; // bit 7

  return cfg;
}

// ============================================================================
// FACTORY: legacy pin-compatible kit
// ============================================================================
DrumKitConfig makeLegacyDrumKit(int8_t kickPin,
                                uint8_t s0, uint8_t s1, uint8_t s2, uint8_t s3, uint8_t sig) {
  DrumKitConfig cfg = makeDefaultDrumKit();
  cfg.kicks[0].source = kickPin;
  cfg.muxS0 = s0; cfg.muxS1 = s1; cfg.muxS2 = s2; cfg.muxS3 = s3; cfg.muxSig = sig;
  return cfg;
}
