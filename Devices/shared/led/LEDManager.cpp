#include "LEDManager.h"

LEDManager::LEDManager()
  : _pinR(0),
    _pinG(0),
    _pinB(0),
    _commonAnode(true),
    _blueIsDigital(false),
    _currentAnim(ANIM_NONE),
    _animStartTime(0),
    _flashEndTime(0),
    _isFlashing(false),
    _currentColor({255, 255, 255}),
    _targetColor({255, 255, 255}),
    _savedPreFlashColor({255, 255, 255}) {}

void LEDManager::begin(uint8_t pinR, uint8_t pinG, uint8_t pinB, bool commonAnode, bool blueIsDigital) {
  _pinR = pinR;
  _pinG = pinG;
  _pinB = pinB;
  _commonAnode = commonAnode;
  _blueIsDigital = blueIsDigital;

  pinMode(_pinR, OUTPUT);
  pinMode(_pinG, OUTPUT);
  pinMode(_pinB, OUTPUT);

  // Turn off initially
  uint8_t offVal = _commonAnode ? 255 : 0;
  setRawRGB(offVal, offVal, offVal);
  _currentColor = {offVal, offVal, offVal};
  _targetColor = {offVal, offVal, offVal};
}

void LEDManager::setRawRGB(uint8_t r, uint8_t g, uint8_t b) {
  uint8_t outR = _commonAnode ? r : (255 - r);
  uint8_t outG = _commonAnode ? g : (255 - g);
  uint8_t outB = _commonAnode ? b : (255 - b);

  analogWrite(_pinR, outR);
  analogWrite(_pinG, outG);

  if (_blueIsDigital) {
    // Non-PWM pin threshold
    digitalWrite(_pinB, (outB > 127) ? HIGH : LOW);
  } else {
    analogWrite(_pinB, outB);
  }
}

void LEDManager::setAnimation(AnimationType anim) {
  _currentAnim = anim;
  _animStartTime = millis();
}

void LEDManager::setTargetColor(RGB color) {
  _targetColor = color;
}

void LEDManager::setPlayerColor(uint8_t playerIndex) {
  if (playerIndex <= 4) {
    _targetColor = BAND_PLAYER_COLORS[playerIndex];
  }
}

void LEDManager::triggerFlash(uint8_t r, uint8_t g, uint8_t b, uint16_t durationMs) {
  if (!_isFlashing) {
    _savedPreFlashColor = _currentColor;
    _isFlashing = true;
  }
  _flashEndTime = millis() + durationMs;
  setRawRGB(r, g, b);
}

RGB LEDManager::lerpColor(RGB from, RGB to, uint8_t t) {
  RGB result;
  result.r = from.r + ((int16_t)(to.r - from.r) * t / 255);
  result.g = from.g + ((int16_t)(to.g - from.g) * t / 255);
  result.b = from.b + ((int16_t)(to.b - from.b) * t / 255);
  return result;
}

void LEDManager::update() {
  uint32_t now = millis();

  // If in quick flash, wait until end
  if (_isFlashing) {
    if (now >= _flashEndTime) {
      _isFlashing = false;
      setRawRGB(_savedPreFlashColor.r, _savedPreFlashColor.g, _savedPreFlashColor.b);
    } else {
      return;
    }
  }

  uint32_t elapsed = now - _animStartTime;

  switch (_currentAnim) {
    case ANIM_WAVE: {
      // Breathing wave: 2000ms cycle
      uint16_t phase = (elapsed % 2000) * 256 / 2000;
      uint8_t brightness = (phase < 128) ? (phase * 2) : ((255 - phase) * 2);

      // Common anode: 255 = off
      RGB c = _targetColor;
      c.r = 255 - ((255 - c.r) * brightness / 255);
      c.g = 255 - ((255 - c.g) * brightness / 255);
      c.b = 255 - ((255 - c.b) * brightness / 255);
      _currentColor = c;
      setRawRGB(c.r, c.g, c.b);
      break;
    }

    case ANIM_MORPH: {
      // Smooth linear transition over 1500ms
      if (elapsed >= 1500) {
        _currentColor = _targetColor;
        setAnimation(ANIM_SOLID);
        setRawRGB(_targetColor.r, _targetColor.g, _targetColor.b);
        return;
      }
      uint8_t t = elapsed * 255 / 1500;
      RGB c = lerpColor(_currentColor, _targetColor, t);
      setRawRGB(c.r, c.g, c.b);
      break;
    }

    case ANIM_HEARTBEAT: {
      // Pulse every 5000ms (standby)
      uint16_t phase = elapsed % 5000;
      uint8_t brightness = 204; // 80%

      if (phase < 200) {
        brightness = 204 + (phase * 51 / 200);
      } else if (phase < 400) {
        brightness = 255 - ((phase - 200) * 51 / 200);
      }

      RGB c = _targetColor;
      c.r = 255 - ((255 - c.r) * brightness / 255);
      c.g = 255 - ((255 - c.g) * brightness / 255);
      c.b = 255 - ((255 - c.b) * brightness / 255);
      _currentColor = c;
      setRawRGB(c.r, c.g, c.b);
      break;
    }

    case ANIM_SOLID: {
      _currentColor = _targetColor;
      setRawRGB(_targetColor.r, _targetColor.g, _targetColor.b);
      break;
    }

    case ANIM_DEAD_BATTERY: {
      // Red solid (common anode: R=0, G=255, B=255)
      setRawRGB(0, 255, 255);
      break;
    }

    default: {
      uint8_t off = _commonAnode ? 255 : 0;
      setRawRGB(off, off, off);
      break;
    }
  }
}
