/*
 * ============================================================================
 * GUITAR HERO BAND CONTROLLER - DRUM KIT (RASPBERRY PI PICO RP2040)
 * ============================================================================
 * Mode: DYNAMIC UNIVERSAL USB HID (1000Hz Ultra-Low Latency)
 * Supported Systems: PC, PS2, PS3, PS4, Xbox 360, Nintendo Switch
 *
 * PROFILE SWITCHING & DEDICATED TOGGLE:
 * - DEDICATED BUTTON (GP11): Press to cycle to the next console profile.
 * - OPTIONAL OLED DISPLAY: Connect I2C SSD1306 (SDA/SCL) to view active profile.
 * - PERSISTENT STORAGE: Saves active profile to Flash automatically.
 * - ZERO INTERFERENCE: Hitting pads or pedals during gameplay NEVER changes profiles.
 * ============================================================================
 */

#include <Arduino.h>
#include "../../shared/DrumInput.h"
#include <UsbProfiles.h>
#include <ProfileStorage.h>
#include <display/DisplayAll.h>
#include <display/PanelNav.h>
#include <link/GameLink.h>

#if defined(USE_TINYUSB) || defined(ARDUINO_ARCH_RP2040)
  #include <Adafruit_TinyUSB.h>
  #include <Adafruit_USBD_CDC.h>
#endif

// RP2040 GPIO Pin Mapping
#define PICO_PIN_MUX_S0          2
#define PICO_PIN_MUX_S1          3
#define PICO_PIN_MUX_S2          4
#define PICO_PIN_MUX_S3          5
#define PICO_PIN_MUX_SIG         26  // GP26 = ADC0

#define PICO_PIN_KICK            10  // Digital foot pedal switch to GND
#define PICO_PIN_PROFILE_TOGGLE  11  // Dedicated physical toggle button (to GND)
#define PICO_PIN_PANEL_UP        12  // Front-panel menu button UP (to GND)
#define PICO_PIN_PANEL_DOWN      13  // Front-panel menu button DOWN (to GND)
#define PICO_PIN_LED             25  // Onboard LED (GP25)

// Active console profile
ConsoleProfileId activeProfile = PROFILE_PS3_PS2_GH;
uint32_t lastToggleTime = 0;
volatile bool profileChangedFlag = false;   // core0 -> core1 mailbox

#if defined(USE_TINYUSB) || defined(ARDUINO_ARCH_RP2040)
Adafruit_USBD_HID usb_hid;
Adafruit_USBD_CDC gameCdc;                  // PC telemetry channel (begin() only on UNIVERSAL_PC)
PS3Report_t ps3Report;
SwitchReport_t switchReport;
UniversalGamepadReport_t gamepadReport;
#endif

// Shared Drum Input Engine
DrumInput drum;
ProfileOled oled;
GameLink gameLink;
NowPlayingScreen nowPlayingScreen;
DeviceMenu deviceMenu(oled.getEngine(), &nowPlayingScreen);
PanelNav panelNav(oled.getEngine(), deviceMenu, &gameLink.state());

#if defined(USE_TINYUSB) || defined(ARDUINO_ARCH_RP2040)
static bool cdcLinkConnected(void* ctx) {
  return ((Adafruit_USBD_CDC*)ctx)->dtr() > 0;
}
#endif

// High-speed scan timing
uint32_t lastScanTime = 0;
uint32_t lastUsbTime = 0;

void setup() {
  pinMode(PICO_PIN_LED, OUTPUT);
  pinMode(PICO_PIN_PROFILE_TOGGLE, INPUT_PULLUP);
  digitalWrite(PICO_PIN_LED, HIGH);

  // 1. Detect boot shortcut or load saved profile from Flash
  activeProfile = ProfileStorage::checkBootShortcut(PICO_PIN_KICK, -1, -1, -1, -1, PICO_PIN_LED);

  // 2. Initialize shared drum subsystem with RP2040 pins
  drum.begin(PICO_PIN_KICK,
             PICO_PIN_MUX_S0, PICO_PIN_MUX_S1,
             PICO_PIN_MUX_S2, PICO_PIN_MUX_S3,
             PICO_PIN_MUX_SIG);

  // 4. Configure Native USB stack dynamically based on active profile
  #if defined(USE_TINYUSB) || defined(ARDUINO_ARCH_RP2040)
  // PC telemetry channel: CDC serial interface ONLY on the universal PC
  // profile. Consoles/dongle paths never see it -> zero risk to emulation.
  if (activeProfile == PROFILE_UNIVERSAL_PC) {
    gameCdc.begin(115200);
    gameLink.attach(&gameCdc, cdcLinkConnected, &gameCdc);
  }

  if (activeProfile == PROFILE_PS3_PS2_GH) {
    TinyUSBDevice.setID(VID_REDOCTANE, PID_PS3_GH_DRUMS);
    TinyUSBDevice.setManufacturerDescriptor("RedOctane");
    TinyUSBDevice.setProductDescriptor("Guitar Hero Drum Kit for PlayStation(R)3");
    usb_hid.setReportDescriptor(DESC_PS3_GUITAR_HERO, sizeof(DESC_PS3_GUITAR_HERO));
  } else if (activeProfile == PROFILE_PS3_PS4_RB) {
    TinyUSBDevice.setID(VID_HARMONIX, PID_PS3_RB_DRUMS);
    TinyUSBDevice.setManufacturerDescriptor("Harmonix");
    TinyUSBDevice.setProductDescriptor("Rock Band Drum Kit for PlayStation(R)3/4");
    usb_hid.setReportDescriptor(DESC_PS3_GUITAR_HERO, sizeof(DESC_PS3_GUITAR_HERO));
  } else if (activeProfile == PROFILE_XINPUT_PC) {
    TinyUSBDevice.setID(VID_MICROSOFT, PID_XBOX360_PAD);
    TinyUSBDevice.setManufacturerDescriptor("Microsoft");
    TinyUSBDevice.setProductDescriptor("Rock Band Drum Kit for Xbox 360");
    usb_hid.setReportDescriptor(DESC_PS3_GUITAR_HERO, sizeof(DESC_PS3_GUITAR_HERO));
  } else if (activeProfile == PROFILE_SWITCH_WII) {
    TinyUSBDevice.setID(VID_HORI, PID_SWITCH_PAD);
    TinyUSBDevice.setManufacturerDescriptor("HORI");
    TinyUSBDevice.setProductDescriptor("Drum Controller for Nintendo Switch");
    usb_hid.setReportDescriptor(DESC_SWITCH_CONTROLLER, sizeof(DESC_SWITCH_CONTROLLER));
  } else {
    TinyUSBDevice.setID(0x1209, 0x2040);
    TinyUSBDevice.setManufacturerDescriptor("DIY Band");
    TinyUSBDevice.setProductDescriptor("Universal Rhythm Drum Gamepad");
    usb_hid.setReportDescriptor(DESC_UNIVERSAL_GAMEPAD, sizeof(DESC_UNIVERSAL_GAMEPAD));
  }

  // Force competitive 1000Hz USB polling (bInterval = 1ms)
  usb_hid.setPollInterval(1);
  usb_hid.begin();
  #endif

  lastScanTime = micros();
  lastUsbTime = micros();
}

// ============================================================================
// CORE 1: display + PC telemetry (cosmetic path - never blocks inputs)
// ============================================================================
void setup1() {
  // OLED + DisplayEngine live entirely on core 1: the ~25ms I2C frame writes
  // can never stall the 500us piezo scan on core 0.
  oled.begin();
  nowPlayingScreen.bind(&gameLink.state());

  if (activeProfile == PROFILE_UNIVERSAL_PC) {
    // PC mode: NowPlaying dashboard + panel-button menu (song-gated)
    deviceMenu.begin();
  } else {
    oled.showProfile("BATERIA", activeProfile);
  }

  // Panel buttons: UP=GP12, DOWN=GP13 (to GND). Only meaningful while a
  // song is live on the PC link; harmless otherwise.
  panelNav.begin(PICO_PIN_PANEL_UP, PICO_PIN_PANEL_DOWN);
}

void loop1() {
  uint32_t nowMs = millis();

  // Drain PC telemetry -> GameState (only meaningful on UNIVERSAL_PC)
  gameLink.pump(nowMs);

  // Profile toggle feedback (button GPIO was already handled on core 0)
  if (profileChangedFlag) {
    profileChangedFlag = false;
    if (activeProfile == PROFILE_UNIVERSAL_PC) {
      oled.getEngine().showToast("[PERFIL]", "UNIVERSAL PC", "LINK ACTIVO", 1500);
    } else {
      oled.showProfileChanged(activeProfile);
      delay(400); // core 1 only: does NOT affect input scan on core 0
      oled.showProfile("BATERIA", activeProfile);
    }
  }

  // Panel buttons + menu + engine tick (covers oled.update via menu.update)
  panelNav.update(nowMs);
}

void loop() {
  uint32_t nowMicros = micros();

  // Dedicated button to cycle console profile (Completely independent from pads/pedals)
  // GPIO+EEPROM on core 0; all display work is deferred to core 1 via flag.
  if (ProfileStorage::checkToggleButton(PICO_PIN_PROFILE_TOGGLE, activeProfile, lastToggleTime, PICO_PIN_LED)) {
    profileChangedFlag = true;
  }

  // ========== PRIORITY 1: High-Frequency Piezo Scan (2000Hz = 500µs) ==========
  if (nowMicros - lastScanTime >= SCAN_INTERVAL_US) {
    drum.scanPiezos(nullptr);
    lastScanTime = nowMicros;
  }

  // ========== PRIORITY 2: Native USB HID Report (1000Hz = 1000µs) ==========
  if (nowMicros - lastUsbTime >= 1000) {
    InputPacket packet;
    drum.readPacket(packet);

    #if defined(USE_TINYUSB)
    if (TinyUSBDevice.mounted()) {
      if (activeProfile == PROFILE_PS3_PS2_GH || activeProfile == PROFILE_PS3_PS4_RB) {
        mapDrumPacketToPs3Gh(packet, ps3Report);
        usb_hid.sendReport(0, &ps3Report, sizeof(ps3Report));
      } else if (activeProfile == PROFILE_XINPUT_PC) {
        mapDrumPacketToXInput(packet, ps3Report);
        usb_hid.sendReport(0, &ps3Report, sizeof(ps3Report));
      } else if (activeProfile == PROFILE_SWITCH_WII) {
        mapDrumPacketToSwitch(packet, switchReport);
        usb_hid.sendReport(0, &switchReport, sizeof(switchReport));
      } else {
        mapDrumPacketToUniversal(packet, gamepadReport);
        usb_hid.sendReport(0, &gamepadReport, sizeof(gamepadReport));
      }

      // Visual pulse on impact
      if (packet.byte0 & 0xFC) {
        digitalWrite(PICO_PIN_LED, HIGH);
      } else {
        digitalWrite(PICO_PIN_LED, LOW);
      }
    }
    #endif

    lastUsbTime = nowMicros;
  }
}
