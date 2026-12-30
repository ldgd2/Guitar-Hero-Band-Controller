#ifndef BAND_DEVICE_TYPES_H
#define BAND_DEVICE_TYPES_H

#include <Arduino.h>

// ============================================================================
// INSTRUMENT TYPES
// ============================================================================
enum InstrumentType : uint8_t {
  INST_UNKNOWN = 0x00,
  INST_GUITAR  = 0x01,
  INST_BASS    = 0x02,
  INST_DRUM    = 0x03,
  INST_MIC     = 0x04,
  INST_KEYS    = 0x05
};

// ============================================================================
// RF CONFIGURATION CONSTANTS (1:1 DEDICATED ARCHITECTURE)
// ============================================================================
#define BAND_RF_CHANNEL        108
#define BAND_PAIR_MAGIC        0xAA
#define BAND_EEPROM_MAGIC      0x4748 // 'GH'

// Public pairing pipe (used only during pairing handshake)
static const uint64_t BAND_PAIRING_PIPE = 0xE8E8AA0000LL;

// Base prefix for private 1:1 married pipes: 0xE8E8D0 + 16-bit device ID
#define BAND_PRIVATE_PIPE_PREFIX 0xE8E8D00000LL

// Generate private pipe for a married device (Zero crosstalk between instruments)
static inline uint64_t getBandDevicePipe(uint16_t deviceId) {
  return BAND_PRIVATE_PIPE_PREFIX | ((uint64_t)deviceId & 0xFFFF);
}

// ============================================================================
// TIMING CONSTANTS (Competitive Grade - 1:1 Dedicated Link)
// ============================================================================
#define BAND_TX_INTERVAL_US       2000    // 2ms = 500Hz dedicated polling
#define BAND_PAIR_HOLD_MS         3000    // 3s button press to enter pairing
#define BAND_PAIR_TIMEOUT_MS      30000   // 30s pairing window
#define BAND_BATTERY_CHECK_MS     5000    // Check battery every 5s
#define BAND_ANIM_FRAME_MS        20      // 50 FPS animations

// ============================================================================
// PACKET STRUCTURES (Packed for byte-exact over-the-air transmission)
// ============================================================================

// 4-byte Pairing Request
struct __attribute__((packed)) PairingRequestPacket {
  uint8_t magic;           // 0xAA
  uint8_t instrumentType;  // INST_GUITAR, INST_DRUM, etc.
  uint16_t deviceId;       // Unique 16-bit hardware device ID
};

// 2-byte Pairing Response (Received inside ACK payload)
struct __attribute__((packed)) PairingResponsePacket {
  uint8_t paired;          // 1 = successfully paired
  uint8_t colorCode;       // Assigned color index
};

// Standard 2-byte Input Packet
struct __attribute__((packed)) InputPacket {
  uint8_t byte0;           // Primary buttons / triggers / frets
  uint8_t byte1;           // Whammy (0-255) OR Velocity (Drums)
};

// ACK Payload received from Dedicated Dongle
struct __attribute__((packed)) AckPayload {
  uint8_t command;         // Format: [AnimID:4 | ColorID:4]
  
  uint8_t getAnimationId() const { return (command >> 4) & 0x0F; }
  uint8_t getColorId() const     { return command & 0x0F; }
};

#endif // BAND_DEVICE_TYPES_H
