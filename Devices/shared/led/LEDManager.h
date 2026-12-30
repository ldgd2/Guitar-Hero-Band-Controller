#ifndef BAND_LED_MANAGER_H
#define BAND_LED_MANAGER_H

#include <Arduino.h>

enum AnimationType : uint8_t {
  ANIM_NONE = 0,
  ANIM_WAVE,        // Breathing wave (pairing / searching)
  ANIM_MORPH,       // Smooth color transition
  ANIM_HEARTBEAT,   // Subtle pulse (standby / lost sync)
  ANIM_SOLID,       // Steady playing color
  ANIM_DEAD_BATTERY,// Solid red critical shutdown
  ANIM_HIT_FLASH    // Brief flash on drum strike
};

struct RGB {
  uint8_t r;
  uint8_t g;
  uint8_t b;
};

// Player colors for Common ANODE: 255 = OFF, 0 = FULL ON
static const RGB BAND_PLAYER_COLORS[5] = {
  {128, 128, 128},  // 0: White (pairing)
  {0,   255, 255},  // 1: Red (Player 1)
  {255, 255, 0},    // 2: Blue (Player 2)
  {255, 0,   255},  // 3: Green (Player 3)
  {0,   255, 0}     // 4: Magenta (Player 4 / Drums default)
};

class LEDManager {
public:
  LEDManager();

  void begin(uint8_t pinR, uint8_t pinG, uint8_t pinB, bool commonAnode = true, bool blueIsDigital = false);
  
  // Non-blocking update (call in loop)
  void update();

  // Animation and color controls
  void setAnimation(AnimationType anim);
  AnimationType getAnimation() const { return _currentAnim; }

  void setRawRGB(uint8_t r, uint8_t g, uint8_t b);
  void setTargetColor(RGB color);
  void setPlayerColor(uint8_t playerIndex);
  void triggerFlash(uint8_t r = 200, uint8_t g = 200, uint8_t b = 200, uint16_t durationMs = 40);

  static RGB lerpColor(RGB from, RGB to, uint8_t t);

private:
  uint8_t _pinR;
  uint8_t _pinG;
  uint8_t _pinB;
  bool _commonAnode;
  bool _blueIsDigital;

  AnimationType _currentAnim;
  uint32_t _animStartTime;
  uint32_t _flashEndTime;
  bool _isFlashing;

  RGB _currentColor;
  RGB _targetColor;
  RGB _savedPreFlashColor;
};

#endif // BAND_LED_MANAGER_H
