/*
 * ============================================================================
 * GUITAR HERO BAND CONTROLLER - STRING CONTROLLER (ARDUINO PRO MICRO)
 * ============================================================================
 * Mode: DYNAMIC UNIVERSAL USB HID (1000Hz Ultra-Low Latency)
 * Supported Systems: PC, PS2, PS3, PS4, Xbox 360, Nintendo Switch
 *
 * PROFILE SWITCHING & DEDICATED TOGGLE:
 * - DEDICATED BUTTON (Pin A2): Press to cycle to the next console profile.
 * - PERSISTENT STORAGE: Saves active profile to EEPROM automatically.
 * - ZERO INTERFERENCE: Holding notes during gameplay NEVER changes profiles.
 * ============================================================================
 */

#include <Arduino.h>
#include <HID-Project.h> // Library: "HID-Project" by NicoHood
#include "../../shared/GuitarInput.h"
#include <UsbProfiles.h>
#include <ProfileStorage.h>

// Pro Micro Pin Mapping for Guitar / Bass
#define PM_PIN_GREEN       2
#define PM_PIN_RED         3
#define PM_PIN_YELLOW      4
#define PM_PIN_BLUE        5
#define PM_PIN_ORANGE      6
#define PM_PIN_STRUM_UP    7
#define PM_PIN_STRUM_DOWN  8
#define PM_PIN_START       A1
#define PM_PIN_WHAMMY      A0
#define PM_PIN_PROFILE_TOGGLE A2 // Dedicated physical toggle button (to GND)

#define PM_PIN_LED_R       9
#define PM_PIN_LED_G       10

GuitarInput guitar;
uint32_t lastUsbTime = 0;
uint32_t lastToggleTime = 0;
ConsoleProfileId activeProfile = PROFILE_PS3_PS2_GH;

void setup() {
  pinMode(PM_PIN_LED_G, OUTPUT);
  pinMode(PM_PIN_PROFILE_TOGGLE, INPUT_PULLUP);
  digitalWrite(PM_PIN_LED_G, HIGH); // Default LED off (Common Anode)

  // 1. Detect boot shortcut or load saved profile from EEPROM
  activeProfile = ProfileStorage::checkBootShortcut(
    PM_PIN_GREEN, PM_PIN_RED, PM_PIN_YELLOW, PM_PIN_BLUE, PM_PIN_ORANGE, PM_PIN_LED_G
  );

  // 2. Initialize Guitar Hardware Inputs
  guitar.begin(PM_PIN_GREEN, PM_PIN_RED, PM_PIN_YELLOW,
               PM_PIN_BLUE, PM_PIN_ORANGE,
               PM_PIN_STRUM_UP, PM_PIN_STRUM_DOWN,
               PM_PIN_START, PM_PIN_WHAMMY);

  // 3. Initialize Native USB Gamepad
  Gamepad.begin();

  lastUsbTime = micros();
}

void loop() {
  uint32_t nowMicros = micros();

  // Dedicated button to cycle console profile (Independent from frets)
  ProfileStorage::checkToggleButton(PM_PIN_PROFILE_TOGGLE, activeProfile, lastToggleTime, PM_PIN_LED_G);

  // 1000Hz USB Polling Cycle (1ms)
  if (nowMicros - lastUsbTime >= 1000) {
    InputPacket packet;
    guitar.readPacket(packet);

    if (activeProfile == PROFILE_PS3_PS2_GH || activeProfile == PROFILE_PS3_PS4_RB) {
      // --- PlayStation 2, PlayStation 3 & PlayStation 4 Profile ---
      bool strumUp = (packet.byte0 & 0x01);
      bool strumDn = (packet.byte0 & 0x02);
      if (strumUp && !strumDn) {
        Gamepad.dPad1(GAMEPAD_DPAD_UP);
      } else if (strumDn && !strumUp) {
        Gamepad.dPad1(GAMEPAD_DPAD_DOWN);
      } else {
        Gamepad.dPad1(GAMEPAD_DPAD_CENTERED);
      }

      if (packet.byte0 & (1 << 2)) Gamepad.press(1); else Gamepad.release(1); // Green -> Cross
      if (packet.byte0 & (1 << 3)) Gamepad.press(2); else Gamepad.release(2); // Red -> Circle
      if (packet.byte0 & (1 << 4)) Gamepad.press(4); else Gamepad.release(4); // Yellow -> Triangle
      if (packet.byte0 & (1 << 5)) Gamepad.press(3); else Gamepad.release(3); // Blue -> Square
      if (packet.byte0 & (1 << 6)) Gamepad.press(5); else Gamepad.release(5); // Orange -> L1
      if (packet.byte0 & (1 << 7)) Gamepad.press(10); else Gamepad.release(10); // Start -> Start

      Gamepad.xAxis((int8_t)(packet.byte1 - 128));
      Gamepad.write();

    } else if (activeProfile == PROFILE_XINPUT_PC) {
      // --- PC & Xbox 360 (XInput Layout) ---
      bool strumUp = (packet.byte0 & 0x01);
      bool strumDn = (packet.byte0 & 0x02);
      if (strumUp && !strumDn) {
        Gamepad.dPad1(GAMEPAD_DPAD_UP);
      } else if (strumDn && !strumUp) {
        Gamepad.dPad1(GAMEPAD_DPAD_DOWN);
      } else {
        Gamepad.dPad1(GAMEPAD_DPAD_CENTERED);
      }

      if (packet.byte0 & (1 << 2)) Gamepad.press(1); else Gamepad.release(1); // Green -> A
      if (packet.byte0 & (1 << 3)) Gamepad.press(2); else Gamepad.release(2); // Red -> B
      if (packet.byte0 & (1 << 4)) Gamepad.press(4); else Gamepad.release(4); // Yellow -> Y
      if (packet.byte0 & (1 << 5)) Gamepad.press(3); else Gamepad.release(3); // Blue -> X
      if (packet.byte0 & (1 << 6)) Gamepad.press(5); else Gamepad.release(5); // Orange -> LB
      if (packet.byte0 & (1 << 7)) Gamepad.press(8); else Gamepad.release(8); // Start -> Start

      Gamepad.xAxis((int8_t)(packet.byte1 - 128));
      Gamepad.write();

    } else if (activeProfile == PROFILE_SWITCH_WII) {
      // --- Nintendo Switch & Wii Layout ---
      bool strumUp = (packet.byte0 & 0x01);
      bool strumDn = (packet.byte0 & 0x02);
      if (strumUp && !strumDn) {
        Gamepad.dPad1(GAMEPAD_DPAD_UP);
      } else if (strumDn && !strumUp) {
        Gamepad.dPad1(GAMEPAD_DPAD_DOWN);
      } else {
        Gamepad.dPad1(GAMEPAD_DPAD_CENTERED);
      }

      if (packet.byte0 & (1 << 2)) Gamepad.press(2); else Gamepad.release(2); // Green -> B
      if (packet.byte0 & (1 << 3)) Gamepad.press(1); else Gamepad.release(1); // Red -> A
      if (packet.byte0 & (1 << 4)) Gamepad.press(4); else Gamepad.release(4); // Yellow -> X
      if (packet.byte0 & (1 << 5)) Gamepad.press(3); else Gamepad.release(3); // Blue -> Y
      if (packet.byte0 & (1 << 6)) Gamepad.press(5); else Gamepad.release(5); // Orange -> L
      if (packet.byte0 & (1 << 7)) Gamepad.press(10); else Gamepad.release(10); // Start -> Plus

      Gamepad.xAxis((int8_t)(packet.byte1 - 128));
      Gamepad.write();

    } else {
      // --- Universal DirectInput Layout ---
      for (uint8_t i = 0; i < 8; i++) {
        if (packet.byte0 & (1 << i)) {
          Gamepad.press(i + 1);
        } else {
          Gamepad.release(i + 1);
        }
      }
      Gamepad.xAxis((int8_t)(packet.byte1 - 128));
      Gamepad.write();
    }

    // Visual feedback on strum
    if (packet.byte0 & 0x03) {
      digitalWrite(PM_PIN_LED_G, LOW); // Flash LED
    } else {
      digitalWrite(PM_PIN_LED_G, HIGH);
    }

    lastUsbTime = nowMicros;
  }
}
