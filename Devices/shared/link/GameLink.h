/**
 * ============================================================================
 * GUITAR HERO BAND CONTROLLER - GAME LINK (PC <-> DEVICE TELEMETRY)
 * ============================================================================
 * Bidirectional PC link for USB mode ONLY (never used on consoles/dongle).
 *
 * Transport-agnostic: attach any Stream (Adafruit_USBD_CDC for USB composite,
 * or Serial for bench debugging). The PC-side companion app / GH:WoR bridge
 * writes ASCII lines; this module parses them into GameState for the display.
 *
 * PROTOCOL (one command per line, '\n' or '\r' terminated, max 96 chars):
 *   SONG|<title>|<artist>     -> song metadata (marquee on display)
 *   STAR|<0|1>                -> star power active flag
 *   METER|<0-255>             -> rock meter / performance level
 *   MULT|<1-4>                -> score multiplier
 *   COMBO|<0-65535>           -> current combo count
 *   CLEAR                     -> reset live metrics (keeps song metadata)
 *
 * Threading model (RP2040): call pump() ONLY from loop1() (core 1).
 * Core 0 never touches this module -> zero impact on input latency.
 * ============================================================================
 */

#ifndef GAME_LINK_H
#define GAME_LINK_H

#include <Arduino.h>

// ---------------------------------------------------------------------------
// Shared state consumed by the display (written on core 1 only)
// ---------------------------------------------------------------------------
struct GameState {
  bool     songValid;
  char     songTitle[40];
  char     songArtist[24];
  bool     starActive;
  uint8_t  meter;        // 0..255 rock meter / performance
  uint8_t  multiplier;   // 1..4
  uint16_t combo;
  uint32_t lastUpdateMs;

  GameState() { clear(); }

  void clear() {
    songValid = false;
    songTitle[0] = '\0';
    songArtist[0] = '\0';
    starActive = false;
    meter = 0;
    multiplier = 1;
    combo = 0;
    lastUpdateMs = 0;
  }
};

// ---------------------------------------------------------------------------
// GameLink: transport + line parser
// ---------------------------------------------------------------------------
class GameLink {
public:
  static const uint8_t RX_BUF_SIZE = 96;

  typedef bool (*ConnectedFn)(void* ctx);

  GameLink() : _port(nullptr), _rxLen(0), _connFn(nullptr), _connCtx(nullptr) {}

  // Attach a serial transport (call from setup on core 0, before USB starts)
  void attach(Stream* port, ConnectedFn connFn = nullptr, void* ctx = nullptr) {
    _port = port;
    _connFn = connFn;
    _connCtx = ctx;
  }

  void detach() { _port = nullptr; }

  // ---- called ONLY from core 1 (loop1) ------------------------------------
  // Drains the transport RX buffer and parses complete lines. Non-blocking.
  void pump(uint32_t nowMs = 0) {
    if (!_port) return;
    while (_port->available() > 0) {
      int c = _port->read();
      if (c < 0) break;
      if (c == '\n' || c == '\r') {
        _rxBuf[_rxLen] = '\0';
        _rxLen = 0;
        if (_rxBuf[0]) {
          parseLine(_rxBuf, _state);
          _state.lastUpdateMs = nowMs ? nowMs : millis();
        }
      } else if (_rxLen < RX_BUF_SIZE - 1) {
        _rxBuf[_rxLen++] = (char)c;
      } else {
        _rxLen = 0; // overflow: drop line
      }
    }
  }

  const GameState& state() const { return _state; }
  GameState& state() { return _state; }

  bool isConnected() const {
    if (_connFn) return _connFn(_connCtx);
    return _port != nullptr;
  }

  // ---- pure parser (unit-testable, no hardware) ----------------------------
  // Fills `st` from one protocol line. Returns true if recognized.
  static bool parseLine(const char* line, GameState& st) {
    if (!line || !line[0]) return false;

    if (strncmp(line, "SONG|", 5) == 0) {
      // SONG|<title>|<artist>
      const char* p = line + 5;
      const char* sep = strchr(p, '|');
      if (sep) {
        uint8_t tlen = (uint8_t)(sep - p);
        if (tlen > sizeof(st.songTitle) - 1) tlen = sizeof(st.songTitle) - 1;
        memcpy(st.songTitle, p, tlen);
        st.songTitle[tlen] = '\0';
        strncpy(st.songArtist, sep + 1, sizeof(st.songArtist) - 1);
        st.songArtist[sizeof(st.songArtist) - 1] = '\0';
      } else {
        strncpy(st.songTitle, p, sizeof(st.songTitle) - 1);
        st.songTitle[sizeof(st.songTitle) - 1] = '\0';
        st.songArtist[0] = '\0';
      }
      st.songValid = true;
      return true;
    }

    if (strncmp(line, "STAR|", 5) == 0) {
      st.starActive = (line[5] == '1');
      return true;
    }

    if (strncmp(line, "METER|", 6) == 0) {
      long v = strtol(line + 6, nullptr, 10);
      st.meter = (v < 0) ? 0 : (v > 255) ? 255 : (uint8_t)v;
      return true;
    }

    if (strncmp(line, "MULT|", 5) == 0) {
      long v = strtol(line + 5, nullptr, 10);
      st.multiplier = (v < 1) ? 1 : (v > 4) ? 4 : (uint8_t)v;
      return true;
    }

    if (strncmp(line, "COMBO|", 6) == 0) {
      long v = strtol(line + 6, nullptr, 10);
      st.combo = (v < 0) ? 0 : (v > 65535) ? 65535 : (uint16_t)v;
      return true;
    }

    if (strcmp(line, "CLEAR") == 0) {
      // preserve song metadata, reset live metrics
      bool keepSong = st.songValid;
      char t[sizeof(st.songTitle)], a[sizeof(st.songArtist)];
      strncpy(t, st.songTitle, sizeof(t)); t[sizeof(t)-1]=0;
      strncpy(a, st.songArtist, sizeof(a)); a[sizeof(a)-1]=0;
      st.clear();
      st.songValid = keepSong;
      strncpy(st.songTitle, t, sizeof(st.songTitle)-1);
      strncpy(st.songArtist, a, sizeof(st.songArtist)-1);
      return true;
    }

    return false;
  }

private:
  Stream* _port;
  GameState _state;
  char _rxBuf[RX_BUF_SIZE];
  uint8_t _rxLen;
  ConnectedFn _connFn;
  void* _connCtx;
};

#endif // GAME_LINK_H
