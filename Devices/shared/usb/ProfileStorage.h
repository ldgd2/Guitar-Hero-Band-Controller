/**
 * ============================================================================
 * GUITAR HERO BAND CONTROLLER - PERSISTENT CONSOLE PROFILE STORAGE
 * ============================================================================
 * Manages EEPROM / Flash persistence of the active console profile across
 * reboots and power cycles.
 *
 * Supports dynamic boot shortcuts (holding a fret/pad on USB plug-in):
 * - GREEN  fret / Kick  held on plug-in -> PC & Xbox 360 (XInput)
 * - RED    fret / Snare held on plug-in -> PlayStation 3 & PS2 (Guitar Hero)
 * - YELLOW fret / Tom 1 held on plug-in -> PlayStation 4 & PS3 (Rock Band)
 * - BLUE   fret / Tom 2 held on plug-in -> Nintendo Switch & Wii
 * - ORANGE fret / Cymbal held on plug-in -> PC Universal (DirectInput)
 *
 * When a shortcut is detected, it is permanently saved in EEPROM/Flash.
 * On normal boot (no frets held), it restores the saved profile automatically.
 * ============================================================================
 */

#ifndef PROFILE_STORAGE_H
#define PROFILE_STORAGE_H

#include <Arduino.h>
#include <EEPROM.h>
#include "UsbProfiles.h"

#define EEPROM_MAGIC_BYTE   0xA5
#define EEPROM_ADDR_MAGIC   0
#define EEPROM_ADDR_PROFILE 1

class ProfileStorage {
public:
  /**
   * Loads the saved console profile from non-volatile memory.
   */
  static ConsoleProfileId loadProfile() {
    #if defined(ARDUINO_ARCH_RP2040)
    EEPROM.begin(256);
    #endif

    uint8_t magic = EEPROM.read(EEPROM_ADDR_MAGIC);
    if (magic == EEPROM_MAGIC_BYTE) {
      uint8_t prof = EEPROM.read(EEPROM_ADDR_PROFILE);
      if (prof <= PROFILE_UNIVERSAL_PC) {
        return (ConsoleProfileId)prof;
      }
    }
    // Default fallback: PlayStation 3 & PlayStation 2 Guitar Hero Mode
    return PROFILE_PS3_PS2_GH;
  }

  /**
   * Permanently saves the chosen profile to EEPROM / Flash memory.
   */
  static void saveProfile(ConsoleProfileId profile) {
    #if defined(ARDUINO_ARCH_RP2040)
    EEPROM.begin(256);
    #endif

    EEPROM.write(EEPROM_ADDR_MAGIC, EEPROM_MAGIC_BYTE);
    EEPROM.write(EEPROM_ADDR_PROFILE, (uint8_t)profile);

    #if defined(ARDUINO_ARCH_RP2040)
    EEPROM.commit();
    #endif
  }

  /**
   * Checks for boot shortcuts on USB power-up.
   * If a button is held down, saves and activates that console mode.
   * Otherwise, restores the previously saved mode from EEPROM.
   */
  static ConsoleProfileId checkBootShortcut(
      int pinGreen, int pinRed, int pinYellow, int pinBlue, int pinOrange, int ledPin = -1) {
    
    // Configure pins as pull-up inputs to read buttons
    if (pinGreen >= 0)  pinMode(pinGreen, INPUT_PULLUP);
    if (pinRed >= 0)    pinMode(pinRed, INPUT_PULLUP);
    if (pinYellow >= 0) pinMode(pinYellow, INPUT_PULLUP);
    if (pinBlue >= 0)   pinMode(pinBlue, INPUT_PULLUP);
    if (pinOrange >= 0) pinMode(pinOrange, INPUT_PULLUP);

    // Settling delay for USB bus power
    delay(30);

    ConsoleProfileId current = loadProfile();
    ConsoleProfileId selected = current;
    bool shortcutDetected = false;

    // Active LOW when button is pressed to GND
    if (pinGreen >= 0 && digitalRead(pinGreen) == LOW) {
      selected = PROFILE_XINPUT_PC;
      shortcutDetected = true;
    } else if (pinRed >= 0 && digitalRead(pinRed) == LOW) {
      selected = PROFILE_PS3_PS2_GH;
      shortcutDetected = true;
    } else if (pinYellow >= 0 && digitalRead(pinYellow) == LOW) {
      selected = PROFILE_PS3_PS4_RB;
      shortcutDetected = true;
    } else if (pinBlue >= 0 && digitalRead(pinBlue) == LOW) {
      selected = PROFILE_SWITCH_WII;
      shortcutDetected = true;
    } else if (pinOrange >= 0 && digitalRead(pinOrange) == LOW) {
      selected = PROFILE_UNIVERSAL_PC;
      shortcutDetected = true;
    }

    if (shortcutDetected) {
      saveProfile(selected);

      // Flash visual confirmation LED
      if (ledPin >= 0) {
        pinMode(ledPin, OUTPUT);
        for (int i = 0; i < 4; i++) {
          digitalWrite(ledPin, HIGH);
          delay(60);
          digitalWrite(ledPin, LOW);
          delay(60);
        }
      }
    }

    return selected;
  }

  /**
   * Returns a clean, human-readable label for the given profile.
   */
  static const char* getProfileName(ConsoleProfileId profile) {
    switch (profile) {
      case PROFILE_PS3_PS2_GH:   return "PS2 / PS3 GH";
      case PROFILE_PS3_PS4_RB:   return "PS3 / PS4 RB";
      case PROFILE_XINPUT_PC:    return "PC / XBOX 360";
      case PROFILE_SWITCH_WII:   return "SWITCH";
      case PROFILE_UNIVERSAL_PC: return "UNIVERSAL PC";
      default:                   return "DESCONOCIDO";
    }
  }

  /**
   * Cycles to the next available console profile and saves it permanently to memory.
   */
  static ConsoleProfileId cycleNextProfile(ConsoleProfileId current) {
    uint8_t next = ((uint8_t)current + 1) % (PROFILE_UNIVERSAL_PC + 1);
    saveProfile((ConsoleProfileId)next);
    return (ConsoleProfileId)next;
  }

  /**
   * Checks if a dedicated physical toggle button is pressed.
   * Debounced with 350ms cooldown. If pressed, cycles to the next profile,
   * saves it to EEPROM / Flash, and optionally blinks the confirmation LED.
   */
  static bool checkToggleButton(int pinButton, ConsoleProfileId &activeProfile, uint32_t &lastToggleTime, int ledPin = -1) {
    if (pinButton < 0) return false;
    uint32_t now = millis();
    if (now - lastToggleTime < 350) return false;

    if (digitalRead(pinButton) == LOW) {
      activeProfile = cycleNextProfile(activeProfile);
      lastToggleTime = now;

      if (ledPin >= 0) {
        for (int i = 0; i < 3; i++) {
          digitalWrite(ledPin, HIGH);
          delay(40);
          digitalWrite(ledPin, LOW);
          delay(40);
        }
      }
      return true;
    }
    return false;
  }
};

#endif // PROFILE_STORAGE_H
