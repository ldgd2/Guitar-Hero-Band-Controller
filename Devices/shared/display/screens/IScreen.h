/**
 * ============================================================================
 * GUITAR HERO BAND CONTROLLER - SCREEN INTERFACE
 * ============================================================================
 * Abstract base class for all display views/screens.
 * Enables clean lifecycle management (render, update, onEnter, onExit).
 * ============================================================================
 */

#ifndef ISCREEN_H
#define ISCREEN_H

#include <Arduino.h>
#include "../gfx/DisplayGfx.h"

class IScreen {
public:
  virtual ~IScreen() {}

  /**
   * Renders the complete screen contents to the display.
   */
  virtual void render(DisplayGfx& gfx) = 0;

  /**
   * Periodic non-blocking update hook (for animations, countdowns, ticks).
   */
  virtual void update(uint32_t nowMs) {}

  /**
   * Called when this screen becomes the active view.
   */
  virtual void onEnter() {}

  /**
   * Called when switching away from this screen.
   */
  virtual void onExit() {}
};

#endif // ISCREEN_H
