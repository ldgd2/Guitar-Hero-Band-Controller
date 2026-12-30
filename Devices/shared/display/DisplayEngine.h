/**
 * ============================================================================
 * GUITAR HERO BAND CONTROLLER - DISPLAY ENGINE (ORCHESTRATOR)
 * ============================================================================
 * Central manager coordinates the active screen, toast notifications,
 * and rate-limited rendering loop.
 *
 * Designed specifically for rhythm game controllers:
 * - 0% delay / 100% non-blocking via millis()
 * - Rate-limited rendering prevents I2C bus traffic from blocking 1000Hz USB polling
 * - Seamless view transitions and toast overlays
 * ============================================================================
 */

#ifndef DISPLAY_ENGINE_H
#define DISPLAY_ENGINE_H

#include <Arduino.h>
#include "core/IDisplayDriver.h"
#include "gfx/DisplayGfx.h"
#include "widgets/ToastMessage.h"
#include "screens/IScreen.h"

class DisplayEngine {
public:
  // Wipe direction for cinematic screen transitions
  enum WipeDir : uint8_t { WIPE_NONE = 0, WIPE_DOWN, WIPE_UP, WIPE_LEFT, WIPE_RIGHT };

  // Extended transition effects (all non-blocking, block-based - no framebuffer)
  enum TransitionFx : uint8_t {
    FX_BLINDS_H = 0,   // horizontal blinds (venetian)
    FX_BLINDS_V,       // vertical blinds
    FX_DITHER,         // ordered checkerboard dissolve (pseudo-fade)
    FX_DISSOLVE,       // random static column strips
    FX_GLITCH          // random block glitch
  };

private:
  IDisplayDriver* _driver;
  DisplayGfx _gfx;
  IScreen* _activeScreen;
  IScreen* _pendingScreen;
  ToastMessage _toast;
  uint16_t _renderIntervalMs;
  uint32_t _lastRenderTime;
  bool _needsRedraw;
  bool _lastToastState;

  // Transition state
  bool     _transitioning;
  WipeDir  _wipeDir;
  TransitionFx _fx;
  bool     _useFx;
  uint16_t _transitionMs;
  uint32_t _transitionStart;
  bool     _transitionSwapped;

public:
  DisplayEngine(IDisplayDriver* driver = nullptr, uint16_t renderIntervalMs = 50)
    : _driver(driver), _gfx(driver), _activeScreen(nullptr), _pendingScreen(nullptr),
      _renderIntervalMs(renderIntervalMs), _lastRenderTime(0),
      _needsRedraw(true), _lastToastState(false),
      _transitioning(false), _wipeDir(WIPE_NONE), _fx(FX_BLINDS_H), _useFx(false),
      _transitionMs(0), _transitionStart(0), _transitionSwapped(false) {}

  bool begin(IDisplayDriver* driver = nullptr) {
    if (driver) {
      _driver = driver;
      _gfx.setDriver(_driver);
    }
    if (!_driver) return false;

    bool ok = _driver->begin();
    if (ok) {
      _needsRedraw = true;
    }
    return ok;
  }

  bool isAvailable() const {
    return _driver && _driver->isAvailable();
  }

  DisplayGfx& getGfx() { return _gfx; }
  IDisplayDriver* getDriver() { return _driver; }

  void setRenderInterval(uint16_t ms) {
    _renderIntervalMs = ms;
  }

  void setScreen(IScreen* screen) {
    if (_transitioning) {
      // A transition is already running: finish it instantly, then swap
      _transitioning = false;
      _pendingScreen = nullptr;
      if (_activeScreen && _activeScreen != screen) _activeScreen->onExit();
      _activeScreen = screen;
      if (_activeScreen) _activeScreen->onEnter();
      _needsRedraw = true;
      return;
    }
    if (_activeScreen && _activeScreen != screen) {
      _activeScreen->onExit();
    }
    _activeScreen = screen;
    if (_activeScreen) {
      _activeScreen->onEnter();
    }
    _needsRedraw = true;
  }

  /**
   * Cinematic transition to a new screen: black bars wipe over the current
   * screen, the screen swaps at the midpoint, then the bars retract to
   * reveal the new one. Non-blocking - driven by update() ticks.
   * durationMs total (default 320ms). dir: WIPE_DOWN/UP/LEFT/RIGHT.
   */
  void transitionTo(IScreen* screen, WipeDir dir = WIPE_DOWN, uint16_t durationMs = 320) {
    if (!screen || screen == _activeScreen) return;
    if (!_driver || !isAvailable()) {
      setScreen(screen);
      return;
    }
    _pendingScreen = screen;
    _wipeDir = dir;
    _useFx = false;
    _transitionMs = durationMs;
    _transitionStart = millis();
    _transitionSwapped = false;
    _transitioning = true;
    _needsRedraw = true;
  }

  /**
   * Transition with an extended effect (blinds, dither, dissolve, glitch).
   * Same non-blocking semantics as transitionTo().
   */
  void transitionFx(IScreen* screen, TransitionFx fx, uint16_t durationMs = 400) {
    if (!screen || screen == _activeScreen) return;
    if (!_driver || !isAvailable()) {
      setScreen(screen);
      return;
    }
    _pendingScreen = screen;
    _fx = fx;
    _useFx = true;
    _transitionMs = durationMs;
    _transitionStart = millis();
    _transitionSwapped = false;
    _transitioning = true;
    _needsRedraw = true;
  }

  bool isTransitioning() const { return _transitioning; }

  IScreen* getActiveScreen() const {
    return _activeScreen;
  }

  /**
   * Displays a temporary non-blocking notification overlay.
   */
  void showToast(const char* title, const char* message, const char* subtext = nullptr, uint16_t durationMs = 2000) {
    _toast.show(title, message, subtext, durationMs);
    _needsRedraw = true;
    _lastToastState = true;
  }

  /**
   * Renders the wipe overlay for the active transition.
   * progress 0..100 = how much of the screen is covered by black bars.
   */
  void renderWipe(uint8_t progress) {
    if (progress == 0) return;
    if (_useFx) {
      renderFx(progress);
      return;
    }
    // 8 pages / 128 cols -> integer coverage in whole pages (chunky but solid)
    uint8_t totalPages = _driver ? _driver->pages() : 8;
    uint8_t covered = (uint8_t)((uint16_t)progress * totalPages / 100);
    if (covered > totalPages) covered = totalPages;
    for (uint8_t i = 0; i < covered; i++) {
      switch (_wipeDir) {
        case WIPE_DOWN:  _gfx.fillBlock(i, 0, 128, 1, 0x00); break;          // top -> bottom
        case WIPE_UP:    _gfx.fillBlock(totalPages - 1 - i, 0, 128, 1, 0x00); break;
        case WIPE_LEFT: {
          // vertical bar growing from left edge: cover 'covered' columns per page
          break;
        }
        case WIPE_RIGHT: {
          break;
        }
        default: break;
      }
    }
    // Horizontal wipes: covered columns grow across the width
    if (_wipeDir == WIPE_LEFT || _wipeDir == WIPE_RIGHT) {
      uint8_t cols = (uint8_t)((uint16_t)progress * 128 / 100);
      if (_wipeDir == WIPE_LEFT) {
        _gfx.fillBlock(0, 0, cols, totalPages, 0x00);
      } else {
        _gfx.fillBlock(0, 128 - cols, cols, totalPages, 0x00);
      }
    }
  }

  /**
   * LCG pseudo-random for deterministic effect orderings.
   */
  static uint16_t lcgNext(uint16_t& state) {
    state = state * 1103515245u + 12345u;
    return (uint16_t)(state >> 8);
  }

  /**
   * Extended transition effects. progress 0..100 = coverage.
   * All effects are symmetric: they cover fully at midpoint, then uncover.
   */
  void renderFx(uint8_t progress) {
    uint8_t totalPages = _driver ? _driver->pages() : 8;
    // Number of atomic units to cover at this progress
    switch (_fx) {

      case FX_BLINDS_H: {
        // 4 horizontal blinds (pairs of pages), revealed top->bottom
        uint8_t blinds = 4;
        uint8_t covered = (uint8_t)((uint16_t)progress * blinds / 100);
        for (uint8_t b = 0; b < covered; b++) {
          uint8_t p0 = b * (totalPages / blinds);
          uint8_t span = totalPages / blinds;
          _gfx.fillBlock(p0, 0, 128, span, 0x00);
        }
        break;
      }

      case FX_BLINDS_V: {
        // 8 vertical blinds of 16px with 16px gaps -> stripe width 16, period 32
        uint8_t stripes = 4; // 4 dark + 4 light alternating
        for (uint8_t s = 0; s < stripes; s++) {
          // stripe s covers when progress passes its threshold
          uint8_t threshold = (uint8_t)((uint16_t)(s + 1) * 100 / stripes);
          if (progress < threshold) continue;
          uint8_t x = s * 32;
          _gfx.fillBlock(0, x, 16, totalPages, 0x00);
        }
        break;
      }

      case FX_DITHER: {
        // Ordered-dither dissolve: 8x8px cells hashed into a fixed sequence.
        // Coverage grows smoothly -> looks like a classic ordered fade.
        const uint8_t CELL_W = 8;
        uint8_t cols = 128 / CELL_W;                 // 16 cell columns
        uint16_t totalCells = cols * totalPages;     // 128 cells
        uint16_t limit = (uint16_t)progress * totalCells / 100;
        for (uint16_t cy = 0; cy < totalPages; cy++) {
          for (uint16_t cx = 0; cx < cols; cx++) {
            // Deterministic scatter order (Bayer-ish)
            uint16_t rank = ((cx * 5 + cy * 11) ^ (cx * cy)) % totalCells;
            if (rank < limit) {
              _gfx.fillBlock(cy, cx * CELL_W, CELL_W, 1, 0x00);
            }
          }
        }
        break;
      }

      case FX_DISSOLVE: {
        // Random vertical strips (4px wide) appearing in LCG order.
        const uint8_t STRIP_W = 4;
        uint8_t strips = 128 / STRIP_W;        // 32
        uint16_t covered = (uint16_t)progress * strips / 100;
        uint32_t seen = 0;
        uint16_t placed = 0;
        uint16_t rng = 0x5EED;
        for (uint16_t tries = 0; tries < strips * 4 && placed < covered; tries++) {
          uint16_t r = lcgNext(rng) % strips;
          if (seen & (1UL << r)) continue;
          seen |= (1UL << r);
          placed++;
          _gfx.fillBlock(0, r * STRIP_W, STRIP_W, totalPages, 0x00);
        }
        break;
      }

      case FX_GLITCH: {
        // Random 16px x 1-page blocks appearing in LCG order.
        uint8_t bw = 16;
        uint8_t bh = 1; // pages per block
        uint8_t bx = 128 / bw;                 // 8
        uint8_t by = totalPages / bh;          // 8
        uint8_t blocks = bx * by;              // 64
        uint16_t covered = (uint16_t)progress * blocks / 100;
        uint32_t seen = 0;
        uint16_t placed = 0;
        uint16_t rng = 0xC0DE;
        for (uint16_t tries = 0; tries < blocks * 4 && placed < covered; tries++) {
          uint16_t r = lcgNext(rng) % blocks;
          if (seen & (1UL << r)) continue;
          seen |= (1UL << r);
          placed++;
          uint8_t byIdx = r / bx;
          uint8_t bxIdx = r % bx;
          _gfx.fillBlock(byIdx * bh, bxIdx * bw, bw, bh, 0x00);
        }
        break;
      }

      default: break;
    }
  }

  /**
   * Forces an immediate redraw bypassing the rate limiter.
   */
  void forceRender() {
    if (!isAvailable()) return;

    if (_toast.isActive()) {
      _toast.render(_gfx);
    } else if (_activeScreen) {
      _activeScreen->render(_gfx);
      renderWipe(_transitionProgress());
    }
    _needsRedraw = false;
    _lastRenderTime = millis();
  }

  uint8_t _transitionProgress() {
    if (!_transitioning) return 0;
    uint32_t elapsed = millis() - _transitionStart;
    uint16_t half = _transitionMs / 2;
    if (elapsed < half) {
      return (uint8_t)((uint32_t)elapsed * 100 / half);
    } else if (elapsed < _transitionMs) {
      // Retract phase: coverage goes 100 -> 0
      uint32_t rem = elapsed - half;
      uint16_t remTotal = _transitionMs - half;
      return (uint8_t)(100 - (uint32_t)rem * 100 / remTotal);
    }
    return 0;
  }

  void tickTransition() {
    if (!_transitioning) return;
    uint32_t elapsed = millis() - _transitionStart;
    uint16_t half = _transitionMs / 2;

    if (!_transitionSwapped && elapsed >= half) {
      // Midpoint: swap screens while fully covered
      _transitionSwapped = true;
      if (_activeScreen) _activeScreen->onExit();
      _activeScreen = _pendingScreen;
      _pendingScreen = nullptr;
      if (_activeScreen) _activeScreen->onEnter();
    }

    if (elapsed >= _transitionMs) {
      _transitioning = false;
      _pendingScreen = nullptr;
      _needsRedraw = true;
    }
  }

  /**
   * Master non-blocking update tick.
   * Call in Arduino loop(). Never blocks.
   */
  void update(uint32_t nowMs = 0) {
    if (!isAvailable()) return;
    if (nowMs == 0) nowMs = millis();

    // 0. Drive any running screen transition
    bool wasTransitioning = _transitioning;
    tickTransition();
    if (_transitioning) {
      // Animate the wipe at up to ~30fps without flooding the I2C bus
      if (nowMs - _lastRenderTime >= 33) {
        forceRender();
      }
      return;
    }
    if (wasTransitioning) {
      // Just finished: one clean redraw of the new screen
      _needsRedraw = true;
    }

    // 1. Update toast lifecycle
    bool prevToastActive = _toast.isActive();
    _toast.update(nowMs);
    bool currentToastActive = _toast.isActive();

    // Trigger redraw when toast expires to restore the underlying screen
    if (prevToastActive && !currentToastActive) {
      _needsRedraw = true;
    }

    // 2. Update active screen animations/ticks
    if (_activeScreen) {
      _activeScreen->update(nowMs);
    }

    // 3. Rate-limited render pass
    if (nowMs - _lastRenderTime >= _renderIntervalMs) {
      if (_needsRedraw || currentToastActive || (_activeScreen != nullptr)) {
        forceRender();
      }
    }
  }
};

#endif // DISPLAY_ENGINE_H
