class PywebviewBridge {
  constructor() {
    this.ready = false;
    this.listeners = {
      drumHit: [],
      guitarButton: [],
      compilerLog: [],
      compilerFinished: [],
      toolchainProgress: [],
      toolchainFinished: [],
      systemLog: [],
      connectionStatus: []
    };

    window.addEventListener('pywebviewready', () => {
      this.ready = true;
      console.log('[Bridge] PyWebView API is ready');
    });

    window.onDrumHit = (pad, vel, raw) => {
      this.emit('drumHit', { pad, vel, raw });
    };

    window.onGuitarButton = (btn, state) => {
      this.emit('guitarButton', { btn, state });
    };

    window.onCompilerLog = (line) => {
      this.emit('compilerLog', line);
    };

    window.onCompilerFinished = (success, msg) => {
      this.emit('compilerFinished', { success, msg });
    };

    window.onToolchainProgress = (percent, desc) => {
      this.emit('toolchainProgress', { percent, desc });
    };

    window.onToolchainFinished = (success, msg) => {
      this.emit('toolchainFinished', { success, msg });
    };

    window.onSystemLog = (msg) => {
      this.emit('systemLog', msg);
    };

    window.onConnectionStatus = (connected, msg) => {
      this.emit('connectionStatus', { connected, msg });
    };
  }

  on(event, callback) {
    if (this.listeners[event]) {
      this.listeners[event].push(callback);
    }
    return () => {
      this.listeners[event] = this.listeners[event].filter(cb => cb !== callback);
    };
  }

  emit(event, data) {
    if (this.listeners[event]) {
      this.listeners[event].forEach(cb => cb(data));
    }
  }

  get api() {
    return window.pywebview ? window.pywebview.api : null;
  }

  async getPorts() {
    if (this.api && this.api.get_ports) {
      return await this.api.get_ports();
    }
    return [];
  }

  async connectSerial(port) {
    if (this.api && this.api.connect_serial) {
      return await this.api.connect_serial(port);
    }
  }

  async getConsoleProfiles() {
    if (this.api && this.api.get_console_profiles) {
      return await this.api.get_console_profiles();
    }
    return [
      {
        id: 'ps3_gh',
        name: 'PlayStation 3 y PlayStation 2 (Guitar Hero)',
        compatibility: 'PS2, PS3, PCSX2, RPCS3, PC',
        instrumentDesc: 'RedOctane VID:0x12BA (Guitarras y Baterías)',
        recommended: true
      },
      {
        id: 'ps3_rb',
        name: 'PlayStation 3 y PlayStation 4 (Rock Band)',
        compatibility: 'PS3, PS4 (Legacy Controllers), RPCS3, PC',
        instrumentDesc: 'Harmonix VID:0x12BA (Guitarras y Baterías RB)',
        recommended: false
      },
      {
        id: 'xinput',
        name: 'PC y Xbox 360 (XInput)',
        compatibility: 'Clone Hero, YARG, Fortnite Festival, Steam, Windows',
        instrumentDesc: 'Microsoft VID:0x045E (XInput nativo sub-1ms)',
        recommended: false
      },
      {
        id: 'switch',
        name: 'Nintendo Switch y Wii',
        compatibility: 'Nintendo Switch, Wii, Homebrew',
        instrumentDesc: 'Hori VID:0x0F0D (Switch Gamepad HID)',
        recommended: false
      },
      {
        id: 'universal',
        name: 'PC Universal (DirectInput)',
        compatibility: 'Linux, macOS, PC genérico',
        instrumentDesc: 'Gamepad estándar USB HID',
        recommended: false
      }
    ];
  }

  async compileFirmware(targetEnv, consoleProfile = 'ps3_gh') {
    if (this.api && this.api.compile_firmware) {
      return await this.api.compile_firmware(targetEnv, consoleProfile);
    }
  }

  async flashFirmware(targetEnv, port, consoleProfile = 'ps3_gh') {
    if (this.api && this.api.flash_firmware) {
      return await this.api.flash_firmware(targetEnv, port, consoleProfile);
    }
  }

  async saveEeprom() {
    if (this.api && this.api.save_eeprom) {
      return await this.api.save_eeprom();
    }
  }

  async selectDirectory() {
    if (this.api && this.api.select_directory) {
      return await this.api.select_directory();
    }
    if (window.showDirectoryPicker) {
      try {
        const handle = await window.showDirectoryPicker();
        return handle.name ? `${handle.name}:/` : null;
      } catch (e) {
        return null;
      }
    }
    return null;
  }

  async detectRp2040Drive() {
    if (this.api && this.api.detect_rp2040_drive) {
      return await this.api.detect_rp2040_drive();
    }
    return null;
  }

  async abortCompilation() {
    if (this.api && this.api.abort_compilation) {
      return await this.api.abort_compilation();
    }
  }

  async installToolchain() {
    if (this.api && this.api.install_toolchain_all) {
      return await this.api.install_toolchain_all();
    }
  }

  async deployDongle(drivePath, consoleProfile = 'ps3_gh') {
    if (this.api && this.api.deploy_dongle) {
      return await this.api.deploy_dongle(drivePath, consoleProfile);
    }
    return { success: false, msg: 'API de Python no disponible' };
  }
}

export const bridge = new PywebviewBridge();
export default bridge;
