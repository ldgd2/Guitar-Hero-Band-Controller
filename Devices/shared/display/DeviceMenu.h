/**
 * ============================================================================
 * GUITAR HERO BAND CONTROLLER - DEVICE MENU (OLED SETTINGS FACADE)
 * ============================================================================
 * Wires MenuScreen to the device settings that matter on-stage:
 *
 *   CONSOLA    -> cycles the USB console emulation profile (EEPROM persist)
 *   CONEXION   -> USB / 2.4GHZ / AMBOS output mode (EEPROM persist)
 *   REINICIAR  -> reboots so USB profile changes take effect
 *
 * Usage in loop():
 *   menu.update();                    // engine tick + idle auto-close
 *   if (menuButtonPressed) menu.toggle();
 *   if (menu.isOpen()) { route nav buttons to menu.navigate/adjust/confirm }
 *   if (menu.consumeReboot()) NVIC_SystemReset();
 * ============================================================================
 */

#ifndef DEVICE_MENU_H
#define DEVICE_MENU_H

#include <Arduino.h>
#include <EEPROM.h>
#include "DisplayEngine.h"
#include "screens/MenuScreen.h"
#include "../usb/ProfileStorage.h"

// Output link mode: where input packets are sent.
enum LinkMode : uint8_t {
  LINK_USB   = 0,   // USB HID only (direct to console/PC)
  LINK_2G4   = 1,   // nRF24 to dedicated dongle only
  LINK_BOTH  = 2    // USB + radio simultaneously (redundancy)
};

// EEPROM map (extends ProfileStorage's 0=magic, 1=profile)
#define EEPROM_ADDR_LINKMODE  2
#define LINKMODE_MAGIC        0x5A
#define EEPROM_ADDR_LINKMAGIC 3

class DeviceMenu {
public:
  static const uint32_t IDLE_TIMEOUT_MS = 15000;

  DeviceMenu(DisplayEngine& engine, IScreen* homeScreen)
    : _engine(engine),
      _homeScreen(homeScreen),
      _menuScreen("[MENU]"),
      _open(false),
      _profile(PROFILE_PS3_PS2_GH),
      _linkMode(LINK_USB),
      _idleSince(0),
      _pendingReboot(false),
      _profileDirty(false),
      _linkModeDirty(false) {
    _menuScreen.setItems(_items, ITEM_COUNT, this);
  }

  void begin() {
    #if defined(ARDUINO_ARCH_RP2040)
    EEPROM.begin(256);
    #endif
    _profile = ProfileStorage::loadProfile();
    _linkMode = loadLinkMode();
    _engine.setScreen(_homeScreen);
    _engine.update();
  }

  bool isOpen() const { return _open; }

  // ---- navigation (call only when isOpen()) -------------------------------
  void navigate(int8_t dir) { _menuScreen.moveCursor(dir); _idleSince = millis(); }
  void adjust(int8_t dir)   { _menuScreen.adjust(dir);    _idleSince = millis(); }
  // Panel-friendly confirm: selects item or cycles its value forward
  void confirm()            { _menuScreen.activate();     _idleSince = millis(); }

  // Toggle menu open/closed with a cinematic wipe. Returns true when opened.
  bool toggle() {
    _open = !_open;
    if (_open) {
      _idleSince = millis();
      _engine.transitionTo(&_menuScreen, DisplayEngine::WIPE_DOWN, 260);
    } else {
      _engine.transitionTo(_homeScreen, DisplayEngine::WIPE_UP, 260);
    }
    return _open;
  }

  // ---- per-loop tick ------------------------------------------------------
  void update() {
    _engine.update();
    if (_open && millis() - _idleSince >= IDLE_TIMEOUT_MS) {
      toggle(); // auto-close after idle
    }
  }

  // ---- change notifications for the owner firmware ------------------------
  bool consumeReboot() {
    bool r = _pendingReboot;
    _pendingReboot = false;
    return r;
  }
  // True once after the console profile changed (owner may re-enumerate USB)
  bool consumeProfileChanged() {
    bool r = _profileDirty;
    _profileDirty = false;
    return r;
  }
  // True once after the link mode changed (owner enables/disables TX paths)
  bool consumeLinkModeChanged() {
    bool r = _linkModeDirty;
    _linkModeDirty = false;
    return r;
  }

  ConsoleProfileId profile() const { return _profile; }
  LinkMode linkMode() const { return _linkMode; }

private:
  enum { ITEM_CONSOLE, ITEM_LINK, ITEM_REBOOT, ITEM_COUNT };

  static const char* valueConsole(void* ctx) {
    return ProfileStorage::getProfileName(((DeviceMenu*)ctx)->_profile);
  }
  static const char* valueLink(void* ctx) {
    switch (((DeviceMenu*)ctx)->_linkMode) {
      case LINK_USB:  return "USB";
      case LINK_2G4:  return "2.4GHZ";
      case LINK_BOTH: return "AMBOS";
      default:        return "?";
    }
  }
  static const char* valueReboot(void*) { return "OK"; }

  static void adjustConsole(void* ctx, int8_t dir) {
    DeviceMenu* m = (DeviceMenu*)ctx;
    uint8_t p = (uint8_t)m->_profile;
    p = (p + (dir > 0 ? 1 : PROFILE_UNIVERSAL_PC)) % (PROFILE_UNIVERSAL_PC + 1);
    m->_profile = (ConsoleProfileId)p;
    ProfileStorage::saveProfile(m->_profile);
    m->_profileDirty = true;
    m->_pendingReboot = true; // USB descriptors are fixed at boot: reboot to apply
    m->_engine.showToast("[PERFIL]", ProfileStorage::getProfileName(m->_profile),
                         "REINICIANDO...", 1200);
    m->_engine.forceRender();
  }

  static void adjustLink(void* ctx, int8_t dir) {
    DeviceMenu* m = (DeviceMenu*)ctx;
    uint8_t v = ((uint8_t)m->_linkMode + (dir > 0 ? 1 : 2)) % 3;
    m->_linkMode = (LinkMode)v;
    m->saveLinkMode(m->_linkMode);
    m->_linkModeDirty = true;
    m->_engine.showToast("[CONEXION]", m->valueLink(m), "GUARDADO", 1000);
    m->_engine.forceRender();
  }

  static void selectReboot(void* ctx) {
    DeviceMenu* m = (DeviceMenu*)ctx;
    m->_pendingReboot = true;
    m->_engine.showToast("[REINICIO]", "APAGANDO...", nullptr, 800);
    m->_engine.forceRender();
  }

  void saveLinkMode(LinkMode mode) {
    #if defined(ARDUINO_ARCH_RP2040)
    EEPROM.begin(256);
    #endif
    EEPROM.write(EEPROM_ADDR_LINKMAGIC, LINKMODE_MAGIC);
    EEPROM.write(EEPROM_ADDR_LINKMODE, (uint8_t)mode);
    #if defined(ARDUINO_ARCH_RP2040)
    EEPROM.commit();
    #endif
  }

  LinkMode loadLinkMode() {
    #if defined(ARDUINO_ARCH_RP2040)
    EEPROM.begin(256);
    #endif
    if (EEPROM.read(EEPROM_ADDR_LINKMAGIC) == LINKMODE_MAGIC) {
      uint8_t v = EEPROM.read(EEPROM_ADDR_LINKMODE);
      if (v <= LINK_BOTH) return (LinkMode)v;
    }
    return LINK_USB;
  }

  DisplayEngine& _engine;
  IScreen* _homeScreen;
  MenuScreen _menuScreen;

  MenuScreen::Item _items[ITEM_COUNT] = {
    { "CONSOLAS",   valueConsole,  adjustConsole, nullptr },
    { "CONEXION",   valueLink,     adjustLink,    nullptr },
    { "REINICIAR",  valueReboot,   nullptr,       selectReboot }
  };

  bool _open;
  ConsoleProfileId _profile;
  LinkMode _linkMode;
  uint32_t _idleSince;
  bool _pendingReboot;
  bool _profileDirty;
  bool _linkModeDirty;
};

#endif // DEVICE_MENU_H
