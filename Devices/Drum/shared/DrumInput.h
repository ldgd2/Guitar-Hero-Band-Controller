#ifndef DRUM_INPUT_H
#define DRUM_INPUT_H

#include <Arduino.h>
#include "../../shared/devices/DeviceTypes.h"
#include "../../shared/led/LEDManager.h"
#include "DrumKit.h"
#include "adc/IAnalogSampler.h"
#include "adc/AnalogMux.h"
#include "adc/MCP3008.h"
#include "adc/InternalAdc.h"
#include "dsp/PadBank.h"
#include "input/KickManager.h"
#include "input/ButtonManager.h"

struct DrumHit {
  uint8_t hitId;        // logical hit id: pads 0..numPads-1, kicks numPads..
  uint8_t velocity;
  uint32_t timestamp;
};

// ============================================================================
// DrumInput - facade over the modular drum input stack:
//
//   DrumKitConfig  -> describes the kit (N pads, N kicks, ADC type, pins)
//   IAnalogSampler -> AnalogMux | MCP3008 | InternalAdc
//   PadBank        -> N analog piezo pads (attack detection, per-pad DSP)
//   KickManager    -> N kicks, each analog piezo or digital switch
//   ButtonManager  -> menu buttons, fully independent
//
// Public API is backward compatible with the legacy firmware:
//   drum.begin();                                  // default kit
//   drum.begin(kickPin, s0, s1, s2, s3, sig);       // legacy pins
//   drum.begin(customConfig);                      // fully custom kit
//   drum.scanPiezos(&led);  drum.readPacket(packet);
// ============================================================================
class DrumInput {
public:
  DrumInput();

  // --- begin() variants -------------------------------------------------
  void begin();                                                        // default kit
  void begin(int8_t kickPin, uint8_t s0, uint8_t s1, uint8_t s2,
             uint8_t s3, uint8_t sig);                                 // legacy pins
  void begin(const DrumKitConfig& cfg);                                // custom kit

  // --- main loop ---------------------------------------------------------
  void scanPiezos(LEDManager* led = nullptr);
  void readPacket(InputPacket& packet);

  // --- debug / calibration API -------------------------------------------
  uint8_t  readMenuButtons();
  uint16_t readMuxChannel(uint8_t channel);   // raw read through active sampler
  void     triggerKickHit(uint8_t velocity = 255, LEDManager* led = nullptr);

  // hitId: pads are 0..numPads-1, kicks are numPads..numPads+numKicks-1
  void setPadThreshold(uint8_t pad, uint16_t minThreshold, uint16_t maxThreshold = 950);
  void setRetriggerMask(uint8_t pad, uint8_t maskMs);
  void setDigitalKickPin(int8_t pin);
  void handleSerialProtocol();
  bool isDevMode() const { return _devMode; }

  // Live config access (advanced users building custom kits)
  const DrumKitConfig& kitConfig() const { return _cfg; }
  uint8_t numHits() const { return _cfg.numPads + _cfg.numKicks; }

private:
  void applyConfig(const DrumKitConfig& cfg);
  void addHitToBuffer(uint8_t hitId, uint8_t velocity, uint16_t peak);
  void emitHit(uint8_t hitId, uint8_t velocity, uint16_t peak,
               uint8_t outBit, LEDManager* led);
  void runAutoCalibration();

  DrumKitConfig   _cfg;
  IAnalogSampler* _sampler;

  AnalogMux   _mux;
  MCP3008     _mcp;
  InternalAdc _internalAdc;

  PadBank       _pads;
  KickManager   _kicks;
  ButtonManager _buttons;

  volatile DrumHit _hitBuffer[HIT_BUFFER_SIZE];
  volatile uint8_t _hitBufferHead;
  volatile uint8_t _hitBufferTail;

  volatile uint16_t _pendingHits;   // bit N set = outBit N pending in packet
  bool    _devMode;
};

#endif // DRUM_INPUT_H
