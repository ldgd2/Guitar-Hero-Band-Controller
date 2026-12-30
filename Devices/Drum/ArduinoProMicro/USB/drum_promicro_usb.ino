/*
 * ============================================================================
 * GUITAR HERO BAND CONTROLLER - DRUM KIT (ARDUINO PRO MICRO ATMEGA32U4)
 * ============================================================================
 * Mode: DYNAMIC UNIVERSAL USB HID (1000Hz Ultra-Low Latency)
 * Supported Systems: PC, PS2, PS3, PS4, Xbox 360, Nintendo Switch
 *
 * PROFILE SWITCHING & DEDICATED TOGGLE:
 * - DEDICATED BUTTON (Pin A2): Press to cycle to the next console profile.
 * - PERSISTENT STORAGE: Saves active profile to EEPROM automatically.
 * - ZERO INTERFERENCE: Hitting pads or pedals during gameplay NEVER changes profiles.
 * ============================================================================
 */

#include <Arduino.h>
#include <HID-Project.h> // Library: "HID-Project" by NicoHood
#include "../../shared/DrumInput.h"
#include <UsbProfiles.h>
#include <ProfileStorage.h>

// Pin Definitions for Pro Micro (D5 and D6 are PWM; A3 is digital)
#define PIN_LED_R             5
#define PIN_LED_G             6
#define PIN_LED_B             A3
#define PM_PIN_PROFILE_TOGGLE A2 // Dedicated physical toggle button (to GND)

// Active console profile dynamically read from EEPROM/boot shortcut
ConsoleProfileId activeProfile = PROFILE_PS3_PS2_GH;
uint32_t lastToggleTime = 0;

// Shared Drum Input Engine
DrumInput drum;

uint32_t lastScanTime = 0;
uint32_t lastUsbTime = 0;

void setup() {
  pinMode(PIN_LED_R, OUTPUT);
  pinMode(PIN_LED_G, OUTPUT);
  pinMode(PIN_LED_B, OUTPUT);
  pinMode(PM_PIN_PROFILE_TOGGLE, INPUT_PULLUP);

  // Default LED off (Common Anode = HIGH)
  digitalWrite(PIN_LED_R, HIGH);
  digitalWrite(PIN_LED_G, HIGH);
  digitalWrite(PIN_LED_B, HIGH);

  // 1. Detect dynamic boot shortcut from pedal/buttons and store/load from EEPROM
  activeProfile = ProfileStorage::checkBootShortcut(DEFAULT_PIN_KICK, DEFAULT_PIN_START, DEFAULT_PIN_SELECT, DEFAULT_PIN_UP, DEFAULT_PIN_DOWN, PIN_LED_G);

  // 2. Initialize shared drum engine with Pro Micro pins
  //    START button disabled: pin 6 is the green LED channel.
  DrumKitConfig drumCfg = makeDefaultDrumKit();
  drumCfg.btnStart = -1;
  drum.begin(drumCfg);

  // 3. Initialize Native USB Gamepad
  Gamepad.begin();

  lastScanTime = micros();
  lastUsbTime = micros();
}

void loop() {
  uint32_t nowMicros = micros();

  // Dedicated button to cycle console profile (Independent from pads/pedals)
  ProfileStorage::checkToggleButton(PM_PIN_PROFILE_TOGGLE, activeProfile, lastToggleTime, PIN_LED_G);

  // ========== PRIORITY 1: High-Frequency Piezo Scan (2000Hz = 500µs) ==========
  if (nowMicros - lastScanTime >= SCAN_INTERVAL_US) {
    drum.scanPiezos(nullptr);
    lastScanTime = nowMicros;
  }

  // ========== PRIORITY 2: USB HID Report (1000Hz = 1000µs) ==========
  if (nowMicros - lastUsbTime >= 1000) {
    InputPacket packet;
    drum.readPacket(packet);

    if (activeProfile == PROFILE_PS3_PS2_GH || activeProfile == PROFILE_PS3_PS4_RB) {
      // --- PlayStation 2, PlayStation 3 & PlayStation 4 Drum Layout ---
      // Snare (Red Pad)      -> Circle (Button 2)
      // Tom 1 (Yellow Pad)   -> Triangle (Button 4)
      // Tom 2 (Blue Pad)     -> Square (Button 3)
      // Tom 3 (Orange Pad)   -> L1 (Button 5)
      // Cymbal (Green Pad)   -> Cross (Button 1)
      // Kick Pedal           -> L2 (Button 7)
      if (packet.byte0 & (1 << 2)) Gamepad.press(2); else Gamepad.release(2);
      if (packet.byte0 & (1 << 3)) Gamepad.press(4); else Gamepad.release(4);
      if (packet.byte0 & (1 << 4)) Gamepad.press(3); else Gamepad.release(3);
      if (packet.byte0 & (1 << 5)) Gamepad.press(5); else Gamepad.release(5);
      if (packet.byte0 & (1 << 6)) Gamepad.press(1); else Gamepad.release(1);
      if (packet.byte0 & (1 << 7)) Gamepad.press(7); else Gamepad.release(7);
      Gamepad.write();
    } else if (activeProfile == PROFILE_XINPUT_PC) {
      // --- PC & Xbox 360 Drum Layout ---
      // Snare (Red Pad)      -> B (Button 2)
      // Tom 1 (Yellow Pad)   -> Y (Button 4)
      // Tom 2 (Blue Pad)     -> X (Button 3)
      // Tom 3 (Orange Pad)   -> LB (Button 5)
      // Cymbal (Green Pad)   -> A (Button 1)
      // Kick Pedal           -> RB (Button 6)
      if (packet.byte0 & (1 << 2)) Gamepad.press(2); else Gamepad.release(2);
      if (packet.byte0 & (1 << 3)) Gamepad.press(4); else Gamepad.release(4);
      if (packet.byte0 & (1 << 4)) Gamepad.press(3); else Gamepad.release(3);
      if (packet.byte0 & (1 << 5)) Gamepad.press(5); else Gamepad.release(5);
      if (packet.byte0 & (1 << 6)) Gamepad.press(1); else Gamepad.release(1);
      if (packet.byte0 & (1 << 7)) Gamepad.press(6); else Gamepad.release(6);
      Gamepad.write();
    } else if (activeProfile == PROFILE_SWITCH_WII) {
      // --- Nintendo Switch Drum Layout ---
      if (packet.byte0 & (1 << 2)) Gamepad.press(2); else Gamepad.release(2);
      if (packet.byte0 & (1 << 3)) Gamepad.press(1); else Gamepad.release(1);
      if (packet.byte0 & (1 << 4)) Gamepad.press(3); else Gamepad.release(3);
      if (packet.byte0 & (1 << 5)) Gamepad.press(4); else Gamepad.release(4);
      if (packet.byte0 & (1 << 6)) Gamepad.press(5); else Gamepad.release(5);
      if (packet.byte0 & (1 << 7)) Gamepad.press(7); else Gamepad.release(7);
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
      Gamepad.write();
    }

    // Visual feedback on hit
    if (packet.byte0 & 0xFC) {
      digitalWrite(PIN_LED_G, LOW); // Flash Green (Common Anode)
    } else {
      digitalWrite(PIN_LED_G, HIGH);
    }

    lastUsbTime = nowMicros;
  }
}
