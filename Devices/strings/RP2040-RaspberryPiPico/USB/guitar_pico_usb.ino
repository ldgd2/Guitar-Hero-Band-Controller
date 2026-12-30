/*
 * ============================================================================
 * GUITAR HERO BAND CONTROLLER - GUITAR & BASS (RASPBERRY PI PICO RP2040)
 * ============================================================================
 * Mode: DYNAMIC UNIVERSAL USB HID (1000Hz Ultra-Low Latency)
 * Supported Systems: PC, PS2, PS3, PS4, Xbox 360, Nintendo Switch
 *
 * PROFILE SWITCHING & DEDICATED TOGGLE:
 * - DEDICATED BUTTON (GP10): Press to cycle to the next console profile.
 * - OPTIONAL OLED DISPLAY: Connect I2C SSD1306 (SDA/SCL) to view active profile.
 * - PERSISTENT STORAGE: Saves active profile to Flash automatically.
 * - ZERO INTERFERENCE: Holding notes during gameplay NEVER changes profiles.
 * ============================================================================
 */

#include <Arduino.h>
#include "../../shared/GuitarInput.h"
#include <UsbProfiles.h>
#include <ProfileStorage.h>
#include <display/ProfileOled.h>

#if defined(USE_TINYUSB) || defined(ARDUINO_ARCH_RP2040)
  #include <Adafruit_TinyUSB.h>
#endif

// RP2040 GPIO Pin Mapping for Guitar / Bass
#define PICO_PIN_GREEN            2
#define PICO_PIN_RED              3
#define PICO_PIN_YELLOW           4
#define PICO_PIN_BLUE             5
#define PICO_PIN_ORANGE           6

#define PICO_PIN_STRUM_UP         7
#define PICO_PIN_STRUM_DOWN       8
#define PICO_PIN_START            9
#define PICO_PIN_PROFILE_TOGGLE   10 // Dedicated physical toggle button (to GND)
#define PICO_PIN_WHAMMY           26 // GP26 = ADC0
#define PICO_PIN_LED              25 // Onboard LED

// Active console profile
ConsoleProfileId activeProfile = PROFILE_PS3_PS2_GH;
uint32_t lastToggleTime = 0;

#if defined(USE_TINYUSB)
Adafruit_USBD_HID usb_hid;
PS3Report_t ps3Report;
SwitchReport_t switchReport;
UniversalGamepadReport_t gamepadReport;
#endif

GuitarInput guitar;
ProfileOled oled;
uint32_t lastUsbTime = 0;

void setup() {
  pinMode(PICO_PIN_LED, OUTPUT);
  pinMode(PICO_PIN_PROFILE_TOGGLE, INPUT_PULLUP);
  digitalWrite(PICO_PIN_LED, HIGH);

  // 1. Detect boot shortcut or restore saved profile from non-volatile memory
  activeProfile = ProfileStorage::checkBootShortcut(
    PICO_PIN_GREEN, PICO_PIN_RED, PICO_PIN_YELLOW, PICO_PIN_BLUE, PICO_PIN_ORANGE, PICO_PIN_LED
  );

  // 2. Initialize optional OLED display
  oled.begin();
  oled.showProfile("GUITARRA", activeProfile);

  // 3. Initialize Guitar Hardware Inputs
  guitar.begin(PICO_PIN_GREEN, PICO_PIN_RED, PICO_PIN_YELLOW,
               PICO_PIN_BLUE, PICO_PIN_ORANGE,
               PICO_PIN_STRUM_UP, PICO_PIN_STRUM_DOWN,
               PICO_PIN_START, PICO_PIN_WHAMMY);

  // 4. Configure Native USB stack dynamically based on active profile
  #if defined(USE_TINYUSB)
  if (activeProfile == PROFILE_PS3_PS2_GH) {
    TinyUSBDevice.setID(VID_REDOCTANE, PID_PS3_GH_GUITAR);
    TinyUSBDevice.setManufacturerDescriptor("RedOctane");
    TinyUSBDevice.setProductDescriptor("Guitar Hero for PlayStation(R)3");
    usb_hid.setReportDescriptor(DESC_PS3_GUITAR_HERO, sizeof(DESC_PS3_GUITAR_HERO));
  } else if (activeProfile == PROFILE_PS3_PS4_RB) {
    TinyUSBDevice.setID(VID_HARMONIX, PID_PS3_RB_GUITAR);
    TinyUSBDevice.setManufacturerDescriptor("Harmonix");
    TinyUSBDevice.setProductDescriptor("Rock Band Guitar for PlayStation(R)3/4");
    usb_hid.setReportDescriptor(DESC_PS3_GUITAR_HERO, sizeof(DESC_PS3_GUITAR_HERO));
  } else if (activeProfile == PROFILE_XINPUT_PC) {
    TinyUSBDevice.setID(VID_MICROSOFT, PID_XBOX360_PAD);
    TinyUSBDevice.setManufacturerDescriptor("Microsoft");
    TinyUSBDevice.setProductDescriptor("Guitar Hero X-Plorer");
    usb_hid.setReportDescriptor(DESC_PS3_GUITAR_HERO, sizeof(DESC_PS3_GUITAR_HERO));
  } else if (activeProfile == PROFILE_SWITCH_WII) {
    TinyUSBDevice.setID(VID_HORI, PID_SWITCH_PAD);
    TinyUSBDevice.setManufacturerDescriptor("HORI");
    TinyUSBDevice.setProductDescriptor("Guitar Controller for Nintendo Switch");
    usb_hid.setReportDescriptor(DESC_SWITCH_CONTROLLER, sizeof(DESC_SWITCH_CONTROLLER));
  } else {
    TinyUSBDevice.setID(0x1209, 0x2040);
    TinyUSBDevice.setManufacturerDescriptor("DIY Band");
    TinyUSBDevice.setProductDescriptor("Universal Rhythm Gamepad");
    usb_hid.setReportDescriptor(DESC_UNIVERSAL_GAMEPAD, sizeof(DESC_UNIVERSAL_GAMEPAD));
  }

  // Force competitive 1000Hz USB polling (bInterval = 1ms)
  usb_hid.setPollInterval(1);
  usb_hid.begin();
  #endif

  lastUsbTime = micros();
}

void loop() {
  uint32_t nowMicros = micros();

  // Dedicated button to cycle profile (Completely independent from frets)
  if (ProfileStorage::checkToggleButton(PICO_PIN_PROFILE_TOGGLE, activeProfile, lastToggleTime, PICO_PIN_LED)) {
    oled.showProfileChanged(activeProfile);
    delay(400);
    oled.showProfile("GUITARRA", activeProfile);
  }

  // 1000Hz USB Polling Cycle (1ms = Sub-1ms Latency)
  if (nowMicros - lastUsbTime >= 1000) {
    InputPacket packet;
    guitar.readPacket(packet);

    #if defined(USE_TINYUSB)
    if (TinyUSBDevice.mounted()) {
      if (activeProfile == PROFILE_PS3_PS2_GH || activeProfile == PROFILE_PS3_PS4_RB) {
        mapGuitarPacketToPs3Gh(packet, ps3Report);
        usb_hid.sendReport(0, &ps3Report, sizeof(ps3Report));
      } else if (activeProfile == PROFILE_XINPUT_PC) {
        mapGuitarPacketToXInput(packet, ps3Report);
        usb_hid.sendReport(0, &ps3Report, sizeof(ps3Report));
      } else if (activeProfile == PROFILE_SWITCH_WII) {
        mapGuitarPacketToSwitch(packet, switchReport);
        usb_hid.sendReport(0, &switchReport, sizeof(switchReport));
      } else {
        mapGuitarPacketToUniversal(packet, gamepadReport);
        usb_hid.sendReport(0, &gamepadReport, sizeof(gamepadReport));
      }

      // Visual feedback on strum
      if (packet.byte0 & 0x03) {
        digitalWrite(PICO_PIN_LED, HIGH);
      } else {
        digitalWrite(PICO_PIN_LED, LOW);
      }
    }
    #endif

    lastUsbTime = nowMicros;
  }
}
