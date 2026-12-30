/**
 * ============================================================================
 * GUITAR HERO BAND CONTROLLER - DISPLAY UI KIT (UMBRELLA HEADER)
 * ============================================================================
 * Single include for the whole OLED UI kit: engine, gfx, drivers,
 * widgets, screens and the device menu facade.
 *
 *   #include "display/DisplayAll.h"
 * ============================================================================
 */

#ifndef DISPLAY_ALL_H
#define DISPLAY_ALL_H

// Core + gfx
#include "core/IDisplayDriver.h"
#include "core/SSD1306Driver.h"
#include "core/SH1106Driver.h"
#include "gfx/Font5x7.h"
#include "gfx/DisplayGfx.h"

// Widgets
#include "widgets/StatusBar.h"
#include "widgets/ProgressBar.h"
#include "widgets/MarqueeLabel.h"
#include "widgets/ToastMessage.h"
#include "widgets/Spinner.h"
#include "widgets/BatteryIcon.h"
#include "widgets/SignalBars.h"
#include "widgets/Equalizer.h"
#include "widgets/Checkbox.h"
#include "widgets/BigText.h"
#include "widgets/PadGrid.h"
#include "widgets/Panel.h"

// Screens
#include "screens/IScreen.h"
#include "screens/SplashScreen.h"
#include "screens/ProfileScreen.h"
#include "screens/PairingScreen.h"
#include "screens/CalibrationScreen.h"
#include "screens/MenuScreen.h"
#include "screens/BootScreen.h"
#include "screens/LoadingScreen.h"
#include "screens/HomeScreen.h"
#include "screens/ConfirmScreen.h"
#include "screens/PadTestScreen.h"
#include "screens/VisualizerScreen.h"
#include "screens/StatsScreen.h"
#include "screens/AboutScreen.h"
#include "screens/NowPlayingScreen.h"

// Engine + facades
#include "DisplayEngine.h"
#include "DeviceMenu.h"
#include "ProfileOled.h"

#endif // DISPLAY_ALL_H
