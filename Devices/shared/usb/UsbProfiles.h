/**
 * ============================================================================
 * GUITAR HERO BAND CONTROLLER - CONSOLE & PC USB PROFILES
 * ============================================================================
 * Universal Multi-Console USB Emulation Layer for:
 * - PlayStation 2 & PlayStation 3: Guitar Hero (RedOctane 0x12BA:0x0100 / 0x0120)
 * - PlayStation 3 & PlayStation 4: Rock Band (Harmonix 0x12BA:0x0200 / 0x0220)
 * - PC & Xbox 360: XInput Mode (Microsoft 0x045E:0x028E)
 * - Nintendo Switch & Wii: Switch Pro / Hori Mode (0x0F0D:0x0092)
 * - Universal PC: DirectInput Gamepad Mode (Standard HID)
 * ============================================================================
 */

#ifndef USB_PROFILES_H
#define USB_PROFILES_H

#include <stdint.h>
#include <stdbool.h>
#include "../devices/DeviceTypes.h"

// ============================================================================
// PROFILE IDENTIFIERS
// ============================================================================
enum ConsoleProfileId : uint8_t {
  PROFILE_PS3_PS2_GH   = 0, // PlayStation 3, PlayStation 2 & PC - Guitar Hero Mode
  PROFILE_PS3_PS4_RB   = 1, // PlayStation 3, PlayStation 4 & PC - Rock Band Mode
  PROFILE_XINPUT_PC    = 2, // PC (Clone Hero, YARG, Steam) & Xbox 360 (XInput)
  PROFILE_SWITCH_WII   = 3, // Nintendo Switch & Wii Mode
  PROFILE_UNIVERSAL_PC = 4  // Universal DirectInput (Standard Gamepad)
};

// ============================================================================
// VENDOR & PRODUCT IDS (VID / PID)
// ============================================================================
// 1. PlayStation 3 / PS2 (RedOctane)
#define VID_REDOCTANE          0x12BA
#define PID_PS3_GH_GUITAR      0x0100 // Guitar Hero Guitar Controller (PS3 & PS2 USB)
#define PID_PS3_GH_DRUMS       0x0120 // Guitar Hero Drum Kit (PS3 & PS2 USB)

// 2. PlayStation 3 / PS4 (Harmonix)
#define VID_HARMONIX           0x12BA
#define PID_PS3_RB_GUITAR      0x0200 // Rock Band Guitar
#define PID_PS3_RB_DRUMS       0x0220 // Rock Band Drums

// 3. Microsoft XInput (PC & Xbox 360)
#define VID_MICROSOFT          0x045E
#define PID_XBOX360_PAD        0x028E // Xbox 360 Controller / Guitar / Drums

// 4. Nintendo Switch (Hori)
#define VID_HORI               0x0F0D
#define PID_SWITCH_PAD         0x0092 // Switch Compatible Gamepad

// 5. Universal PC DirectInput
#define VID_UNIVERSAL_PICO     0x2E8A
#define PID_UNIVERSAL_PICO     0x000A
#define VID_UNIVERSAL_AVR      0x2341
#define PID_UNIVERSAL_AVR      0x8036

// ============================================================================
// USB HID REPORT DESCRIPTORS
// ============================================================================

// --- 1. PS3 / PS2 GUITAR HERO REPORT DESCRIPTOR (Authentic RedOctane) ---
static const uint8_t DESC_PS3_GUITAR_HERO[] = {
  0x05, 0x01,        // Usage Page (Generic Desktop)
  0x09, 0x05,        // Usage (Gamepad)
  0xA1, 0x01,        // Collection (Application)
  0x15, 0x00,        //   Logical Minimum (0)
  0x25, 0x01,        //   Logical Maximum (1)
  0x35, 0x00,        //   Physical Minimum (0)
  0x45, 0x01,        //   Physical Maximum (1)
  0x75, 0x01,        //   Report Size (1)
  0x95, 0x10,        //   Report Count (16)
  0x05, 0x09,        //   Usage Page (Button)
  0x19, 0x01,        //   Usage Minimum (Button 1)
  0x29, 0x10,        //   Usage Maximum (Button 16)
  0x81, 0x02,        //   Input (Data,Var,Abs)
  0x05, 0x01,        //   Usage Page (Generic Desktop)
  0x09, 0x39,        //   Usage (Hat switch)
  0x15, 0x00,        //   Logical Minimum (0)
  0x25, 0x07,        //   Logical Maximum (7)
  0x35, 0x00,        //   Physical Minimum (0)
  0x46, 0x3B, 0x01,  //   Physical Maximum (315)
  0x65, 0x14,        //   Unit (Eng Rot:Degrees)
  0x75, 0x04,        //   Report Size (4)
  0x95, 0x01,        //   Report Count (1)
  0x81, 0x42,        //   Input (Data,Var,Abs,Null)
  0x75, 0x04,        //   Report Size (4) - Padding
  0x95, 0x01,        //   Report Count (1)
  0x81, 0x01,        //   Input (Const,Array,Abs)
  0x05, 0x01,        //   Usage Page (Generic Desktop)
  0x09, 0x30,        //   Usage (X - Left Stick X)
  0x09, 0x31,        //   Usage (Y - Left Stick Y)
  0x09, 0x32,        //   Usage (Z - Whammy Bar)
  0x09, 0x35,        //   Usage (Rz - Tilt)
  0x15, 0x00,        //   Logical Minimum (0)
  0x26, 0xFF, 0x00,  //   Logical Maximum (255)
  0x75, 0x08,        //   Report Size (8)
  0x95, 0x04,        //   Report Count (4)
  0x81, 0x02,        //   Input (Data,Var,Abs)
  0xC0               // End Collection
};

// --- 2. NINTENDO SWITCH COMPATIBLE REPORT DESCRIPTOR ---
static const uint8_t DESC_SWITCH_CONTROLLER[] = {
  0x05, 0x01,        // Usage Page (Generic Desktop)
  0x09, 0x05,        // Usage (Gamepad)
  0xA1, 0x01,        // Collection (Application)
  0x15, 0x00,        //   Logical Minimum (0)
  0x25, 0x01,        //   Logical Maximum (1)
  0x35, 0x00,        //   Physical Minimum (0)
  0x45, 0x01,        //   Physical Maximum (1)
  0x75, 0x01,        //   Report Size (1)
  0x95, 0x10,        //   Report Count (16)
  0x05, 0x09,        //   Usage Page (Button)
  0x19, 0x01,        //   Usage Minimum (Button 1)
  0x29, 0x10,        //   Usage Maximum (Button 16)
  0x81, 0x02,        //   Input (Data,Var,Abs)
  0x05, 0x01,        //   Usage Page (Generic Desktop)
  0x09, 0x39,        //   Usage (Hat switch)
  0x15, 0x00,        //   Logical Minimum (0)
  0x25, 0x07,        //   Logical Maximum (7)
  0x75, 0x04,        //   Report Size (4)
  0x95, 0x01,        //   Report Count (1)
  0x81, 0x42,        //   Input (Data,Var,Abs,Null)
  0x75, 0x04,        //   Report Size (4) - Padding
  0x95, 0x01,        //   Report Count (1)
  0x81, 0x01,        //   Input (Const,Array,Abs)
  0x05, 0x01,        //   Usage Page (Generic Desktop)
  0x09, 0x30,        //   Usage (X)
  0x09, 0x31,        //   Usage (Y)
  0x09, 0x32,        //   Usage (Z)
  0x09, 0x35,        //   Usage (Rz)
  0x15, 0x00,        //   Logical Minimum (0)
  0x26, 0xFF, 0x00,  //   Logical Maximum (255)
  0x75, 0x08,        //   Report Size (8)
  0x95, 0x04,        //   Report Count (4)
  0x81, 0x02,        //   Input (Data,Var,Abs)
  0xC0               // End Collection
};

// --- 3. UNIVERSAL DIRECTINPUT PC REPORT DESCRIPTOR ---
static const uint8_t DESC_UNIVERSAL_GAMEPAD[] = {
  0x05, 0x01,        // Usage Page (Generic Desktop)
  0x09, 0x05,        // Usage (Gamepad)
  0xA1, 0x01,        // Collection (Application)
  0x05, 0x09,        //   Usage Page (Button)
  0x19, 0x01,        //   Usage Minimum (Button 1)
  0x29, 0x10,        //   Usage Maximum (Button 16)
  0x15, 0x00,        //   Logical Minimum (0)
  0x25, 0x01,        //   Logical Maximum (1)
  0x75, 0x01,        //   Report Size (1)
  0x95, 0x10,        //   Report Count (16)
  0x81, 0x02,        //   Input (Data,Var,Abs)
  0x05, 0x01,        //   Usage Page (Generic Desktop)
  0x09, 0x30,        //   Usage (X - Whammy)
  0x09, 0x31,        //   Usage (Y)
  0x15, 0x00,        //   Logical Minimum (0)
  0x26, 0xFF, 0x00,  //   Logical Maximum (255)
  0x75, 0x08,        //   Report Size (8)
  0x95, 0x02,        //   Report Count (2)
  0x81, 0x02,        //   Input (Data,Var,Abs)
  0xC0               // End Collection
};

// ============================================================================
// CONSOLE INPUT PACKET STRUCTURES
// ============================================================================

// PS3 / PS2 Button Bitmasks
#define PS3_BTN_SELECT    (1 << 0)
#define PS3_BTN_L3        (1 << 1)
#define PS3_BTN_R3        (1 << 2)
#define PS3_BTN_START     (1 << 3)
#define PS3_BTN_UP        (1 << 4)
#define PS3_BTN_RIGHT     (1 << 5)
#define PS3_BTN_DOWN      (1 << 6)
#define PS3_BTN_LEFT      (1 << 7)
#define PS3_BTN_L2        (1 << 8)
#define PS3_BTN_R2        (1 << 9)
#define PS3_BTN_L1        (1 << 10) // Orange Fret
#define PS3_BTN_R1        (1 << 11)
#define PS3_BTN_TRIANGLE  (1 << 12) // Yellow Fret
#define PS3_BTN_CIRCLE    (1 << 13) // Red Fret
#define PS3_BTN_CROSS     (1 << 14) // Green Fret
#define PS3_BTN_SQUARE    (1 << 15) // Blue Fret

#define PS3_HAT_UP        0
#define PS3_HAT_UP_RIGHT  1
#define PS3_HAT_RIGHT     2
#define PS3_HAT_DOWN_RIGHT 3
#define PS3_HAT_DOWN      4
#define PS3_HAT_DOWN_LEFT 5
#define PS3_HAT_LEFT      6
#define PS3_HAT_UP_LEFT   7
#define PS3_HAT_CENTER    8

// Xbox 360 / XInput Button Bitmasks
#define XINPUT_BTN_DPAD_UP    (1 << 0)
#define XINPUT_BTN_DPAD_DOWN  (1 << 1)
#define XINPUT_BTN_DPAD_LEFT  (1 << 2)
#define XINPUT_BTN_DPAD_RIGHT (1 << 3)
#define XINPUT_BTN_START      (1 << 4)
#define XINPUT_BTN_BACK       (1 << 5)
#define XINPUT_BTN_L3         (1 << 6)
#define XINPUT_BTN_R3         (1 << 7)
#define XINPUT_BTN_LB         (1 << 8) // Orange Fret
#define XINPUT_BTN_RB         (1 << 9)
#define XINPUT_BTN_GUIDE      (1 << 10)
#define XINPUT_BTN_A          (1 << 12) // Green Fret
#define XINPUT_BTN_B          (1 << 13) // Red Fret
#define XINPUT_BTN_X          (1 << 14) // Blue Fret
#define XINPUT_BTN_Y          (1 << 15) // Yellow Fret

// Report structure for PS3 & PS2
struct __attribute__((packed)) PS3Report_t {
  uint16_t buttons; // 16 digital buttons
  uint8_t hat;      // 0..7 direction, 8 = center
  uint8_t lx;       // 0..255 (128 centered)
  uint8_t ly;       // 0..255 (128 centered)
  uint8_t rx;       // Whammy bar (0..255)
  uint8_t ry;       // Tilt (0..255)
};

// Report structure for Switch
struct __attribute__((packed)) SwitchReport_t {
  uint16_t buttons;
  uint8_t hat;
  uint8_t lx;
  uint8_t ly;
  uint8_t rx;
  uint8_t ry;
};

// Report structure for Universal DirectInput Gamepad
struct __attribute__((packed)) UniversalGamepadReport_t {
  uint16_t buttons;
  uint8_t hat;
  int8_t x;  // Whammy bar (-128 to 127)
  int8_t y;
  int8_t z;
  int8_t rz;
};

// ============================================================================
// TRANSLATION HELPER FUNCTIONS - GUITAR
// ============================================================================

/**
 * Maps Guitar InputPacket to PlayStation 3 / PS2 Guitar Hero Report
 * packet.byte0: [Start|Orange|Blue|Yellow|Red|Green|StrumDn|StrumUp]
 * packet.byte1: Whammy (0-255)
 */
static inline void mapGuitarPacketToPs3Gh(const InputPacket& in, PS3Report_t& out) {
  out.buttons = 0;
  out.hat = PS3_HAT_CENTER;
  out.lx = 128;
  out.ly = 128;
  out.rx = in.byte1; // Whammy bar directly on Right Stick X
  out.ry = 128;

  bool strumUp = (in.byte0 & 0x01);
  bool strumDn = (in.byte0 & 0x02);
  if (strumUp && !strumDn) {
    out.hat = PS3_HAT_UP;
    out.buttons |= PS3_BTN_UP;
  } else if (strumDn && !strumUp) {
    out.hat = PS3_HAT_DOWN;
    out.buttons |= PS3_BTN_DOWN;
  }

  if (in.byte0 & (1 << 2)) out.buttons |= PS3_BTN_CROSS;    // Green
  if (in.byte0 & (1 << 3)) out.buttons |= PS3_BTN_CIRCLE;   // Red
  if (in.byte0 & (1 << 4)) out.buttons |= PS3_BTN_TRIANGLE; // Yellow
  if (in.byte0 & (1 << 5)) out.buttons |= PS3_BTN_SQUARE;   // Blue
  if (in.byte0 & (1 << 6)) out.buttons |= PS3_BTN_L1;       // Orange
  if (in.byte0 & (1 << 7)) out.buttons |= PS3_BTN_START;    // Start
}

/**
 * Maps Guitar InputPacket to PlayStation 3 & PS4 Rock Band Report
 */
static inline void mapGuitarPacketToPs3Rb(const InputPacket& in, PS3Report_t& out) {
  mapGuitarPacketToPs3Gh(in, out);
}

/**
 * Maps Guitar InputPacket to PC & Xbox 360 (XInput layout)
 */
static inline void mapGuitarPacketToXInput(const InputPacket& in, PS3Report_t& out) {
  out.buttons = 0;
  out.hat = PS3_HAT_CENTER;
  out.lx = 128;
  out.ly = 128;
  out.rx = in.byte1;
  out.ry = 128;

  bool strumUp = (in.byte0 & 0x01);
  bool strumDn = (in.byte0 & 0x02);
  if (strumUp && !strumDn) {
    out.hat = PS3_HAT_UP;
    out.buttons |= XINPUT_BTN_DPAD_UP;
  } else if (strumDn && !strumUp) {
    out.hat = PS3_HAT_DOWN;
    out.buttons |= XINPUT_BTN_DPAD_DOWN;
  }

  if (in.byte0 & (1 << 2)) out.buttons |= XINPUT_BTN_A;  // Green -> A
  if (in.byte0 & (1 << 3)) out.buttons |= XINPUT_BTN_B;  // Red -> B
  if (in.byte0 & (1 << 4)) out.buttons |= XINPUT_BTN_Y;  // Yellow -> Y
  if (in.byte0 & (1 << 5)) out.buttons |= XINPUT_BTN_X;  // Blue -> X
  if (in.byte0 & (1 << 6)) out.buttons |= XINPUT_BTN_LB; // Orange -> LB
  if (in.byte0 & (1 << 7)) out.buttons |= XINPUT_BTN_START;
}

/**
 * Maps Guitar InputPacket to Nintendo Switch Layout
 */
static inline void mapGuitarPacketToSwitch(const InputPacket& in, SwitchReport_t& out) {
  out.buttons = 0;
  out.hat = 8; // centered
  out.lx = 128;
  out.ly = 128;
  out.rx = in.byte1;
  out.ry = 128;

  bool strumUp = (in.byte0 & 0x01);
  bool strumDn = (in.byte0 & 0x02);
  if (strumUp && !strumDn) out.hat = 0; // UP
  else if (strumDn && !strumUp) out.hat = 4; // DOWN

  if (in.byte0 & (1 << 2)) out.buttons |= (1 << 1); // Green -> B
  if (in.byte0 & (1 << 3)) out.buttons |= (1 << 2); // Red -> A
  if (in.byte0 & (1 << 4)) out.buttons |= (1 << 3); // Yellow -> X
  if (in.byte0 & (1 << 5)) out.buttons |= (1 << 0); // Blue -> Y
  if (in.byte0 & (1 << 6)) out.buttons |= (1 << 4); // Orange -> L
  if (in.byte0 & (1 << 7)) out.buttons |= (1 << 9); // Start -> Plus
}

/**
 * Maps Guitar InputPacket to Universal DirectInput Gamepad
 */
static inline void mapGuitarPacketToUniversal(const InputPacket& in, UniversalGamepadReport_t& out) {
  out.buttons = (uint16_t)in.byte0;
  out.hat = 8;
  out.x = (int8_t)(in.byte1 - 128); // Whammy centered
  out.y = 0;
  out.z = 0;
  out.rz = 0;
}

// Backward-compatibility alias
static inline void mapGuitarPacketToPs3(const InputPacket& in, PS3Report_t& out) {
  mapGuitarPacketToPs3Gh(in, out);
}

// ============================================================================
// TRANSLATION HELPER FUNCTIONS - DRUMS
// ============================================================================

/**
 * Maps Drum InputPacket to PlayStation 3 / PS2 Guitar Hero Report
 * packet.byte0: [Kick|Cymbal|Tom3|Tom2|Tom1|Snare|Extra|Extra]
 * packet.byte1: Velocity (0-127)
 */
static inline void mapDrumPacketToPs3Gh(const InputPacket& in, PS3Report_t& out) {
  out.buttons = 0;
  out.hat = PS3_HAT_CENTER;
  out.lx = 128;
  out.ly = 128;
  out.rx = 128;
  out.ry = 128;

  if (in.byte0 & (1 << 2)) out.buttons |= PS3_BTN_CIRCLE;   // Snare (Red)
  if (in.byte0 & (1 << 3)) out.buttons |= PS3_BTN_TRIANGLE; // Tom 1 (Yellow)
  if (in.byte0 & (1 << 4)) out.buttons |= PS3_BTN_SQUARE;   // Tom 2 (Blue)
  if (in.byte0 & (1 << 5)) out.buttons |= PS3_BTN_CROSS;    // Cymbal (Green)
  if (in.byte0 & (1 << 6)) out.buttons |= PS3_BTN_L1;       // Tom 3 / Orange
  if (in.byte0 & (1 << 7)) out.buttons |= PS3_BTN_L2;       // Kick Pedal (L2)
}

/**
 * Maps Drum InputPacket to PlayStation 3 & PS4 Rock Band Report
 */
static inline void mapDrumPacketToPs3Rb(const InputPacket& in, PS3Report_t& out) {
  mapDrumPacketToPs3Gh(in, out);
}

/**
 * Maps Drum InputPacket to PC & Xbox 360 (XInput Drum Kit layout)
 */
static inline void mapDrumPacketToXInput(const InputPacket& in, PS3Report_t& out) {
  out.buttons = 0;
  out.hat = PS3_HAT_CENTER;
  out.lx = 128;
  out.ly = 128;
  out.rx = 128;
  out.ry = 128;

  if (in.byte0 & (1 << 2)) out.buttons |= XINPUT_BTN_B;  // Snare (Red) -> B
  if (in.byte0 & (1 << 3)) out.buttons |= XINPUT_BTN_Y;  // Tom 1 (Yellow) -> Y
  if (in.byte0 & (1 << 4)) out.buttons |= XINPUT_BTN_X;  // Tom 2 (Blue) -> X
  if (in.byte0 & (1 << 5)) out.buttons |= XINPUT_BTN_A;  // Cymbal (Green) -> A
  if (in.byte0 & (1 << 6)) out.buttons |= XINPUT_BTN_LB; // Tom 3 (Orange) -> LB
  if (in.byte0 & (1 << 7)) out.buttons |= XINPUT_BTN_RB; // Kick Pedal -> RB
}

/**
 * Maps Drum InputPacket to Nintendo Switch Layout
 */
static inline void mapDrumPacketToSwitch(const InputPacket& in, SwitchReport_t& out) {
  out.buttons = 0;
  out.hat = 8;
  out.lx = 128;
  out.ly = 128;
  out.rx = 128;
  out.ry = 128;

  if (in.byte0 & (1 << 2)) out.buttons |= (1 << 2); // Snare (Red) -> A
  if (in.byte0 & (1 << 3)) out.buttons |= (1 << 3); // Tom 1 (Yellow) -> X
  if (in.byte0 & (1 << 4)) out.buttons |= (1 << 0); // Tom 2 (Blue) -> Y
  if (in.byte0 & (1 << 5)) out.buttons |= (1 << 1); // Cymbal (Green) -> B
  if (in.byte0 & (1 << 6)) out.buttons |= (1 << 4); // Tom 3 (Orange) -> L
  if (in.byte0 & (1 << 7)) out.buttons |= (1 << 6); // Kick Pedal -> ZL
}

/**
 * Maps Drum InputPacket to Universal DirectInput Gamepad
 */
static inline void mapDrumPacketToUniversal(const InputPacket& in, UniversalGamepadReport_t& out) {
  out.buttons = (uint16_t)in.byte0;
  out.hat = 8;
  out.x = 0;
  out.y = 0;
  out.z = (int8_t)in.byte1;
  out.rz = 0;
}

// Backward-compatibility alias
static inline void mapDrumPacketToPs3(const InputPacket& in, PS3Report_t& out) {
  mapDrumPacketToPs3Gh(in, out);
}

#endif // USB_PROFILES_H
