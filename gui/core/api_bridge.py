"""
API Bridge - capa RPC entre el frontend JS (pywebview) y suite_core.

Responsabilidades:
- Exponer metodos invocables desde JS (pywebview js_api).
- Traducir eventos del firmware (hits, botones, ejes) a callbacks JS.
- Serializar payloads con json.dumps (sin concatenacion manual de strings).

La logica de negocio vive en suite_core; aqui solo hay adaptacion.
"""

import json
from pathlib import Path
from typing import Any, Optional

import webview

from suite_core.compiler import (
    CPP_DEPENDENCY_PACKAGES,
    CompilerWorker,
    ToolchainInstallerWorker,
    clear_build_cache,
    deploy_dongle,
)
from suite_core.hardware import DeviceDetector, SerialProtocol, SerialWorker
from suite_core.paths import ROOT_DIR
from suite_core.profiles import get_console_profiles_list


class ApiBridge:
    def __init__(self):
        self._protocol = SerialProtocol()
        self._serial_worker = SerialWorker(self._protocol)
        self._compiler_worker: Optional[CompilerWorker] = None
        self._toolchain_worker: Optional[ToolchainInstallerWorker] = None
        self._window = None

        self._protocol.on("hit", self._on_drum_hit)
        self._protocol.on("button", self._on_guitar_button)
        self._protocol.on("axis", self._on_axis_value)
        self._protocol.on("log", self._on_serial_log)
        self._protocol.on("connection", self._on_connection_status)

    def set_window(self, window):
        self._window = window

    # --- Serializacion segura JS <-> Python ---
    def _call_js(self, func_name: str, *args: Any):
        """Invoca window.<func_name>(...) con argumentos JSON-serializados."""
        if not self._window:
            return
        try:
            js_args = ", ".join(json.dumps(a) for a in args)
            self._window.evaluate_js(f"window.{func_name} && window.{func_name}({js_args});")
        except Exception:
            pass

    # --- Hardware & COM Ports ---
    def get_ports(self):
        """Lista los puertos COM conectados."""
        return DeviceDetector.get_serial_ports()

    def detect_rp2040_drive(self):
        """Auto-detecta la unidad Raspberry Pi Pico (RPI-RP2)."""
        return DeviceDetector.detect_rp2040_drive()

    def connect_serial(self, port: str):
        if self._serial_worker and self._serial_worker.is_alive():
            self._serial_worker.disconnect_port()
        self._serial_worker = SerialWorker(self._protocol)
        self._serial_worker.connect_port(port, 115200)
        self._serial_worker.send_command("DEV_ENTER")
        return {"status": "connecting", "port": port}

    def disconnect_serial(self):
        if self._serial_worker and self._serial_worker.is_alive():
            self._serial_worker.disconnect_port()
        return {"status": "disconnected"}

    # --- Calibracion & Telemetria ---
    def set_pad_threshold(self, pad_idx: int, value: int):
        if self._serial_worker and self._serial_worker.is_alive():
            self._serial_worker.send_command("SET_THRESH", pad_idx, value)
        return {"status": "ok"}

    def set_filter_value(self, filter_name: str, value: int):
        if self._serial_worker and self._serial_worker.is_alive():
            if filter_name == "crosstalk":
                self._serial_worker.send_command("SET_CROSSTALK", value)
            elif filter_name == "debounce":
                self._serial_worker.send_command("SET_DEBOUNCE", value)
        return {"status": "ok"}

    def save_eeprom(self):
        if self._serial_worker and self._serial_worker.is_alive():
            self._serial_worker.send_command("SAVE_EEPROM")
            return {"status": "sent"}
        return {"status": "not_connected"}

    # --- Compilacion & Flasheo ---
    def get_console_profiles(self):
        """Perfiles de consola/PC disponibles."""
        return get_console_profiles_list()

    def compile_firmware(self, target_env: str, console_profile: str = "ps3_gh"):
        """Compila firmware via PlatformIO con el perfil de consola indicado."""
        if self._compiler_worker and self._compiler_worker.is_alive():
            self._compiler_worker.cancel()

        self._compiler_worker = CompilerWorker(
            target_env=target_env,
            upload=False,
            console_profile=console_profile,
            on_log=self._on_compiler_log,
            on_finished=self._on_compiler_finished,
        )
        self._compiler_worker.start()
        return {"status": "started", "target": target_env, "profile": console_profile}

    def flash_firmware(self, target_env: str, port_or_drive: str, console_profile: str = "ps3_gh"):
        """Compila y sube firmware al microcontrolador o unidad UF2 del RP2040."""
        if self._serial_worker and self._serial_worker.is_alive():
            self._serial_worker.disconnect_port()
        if self._compiler_worker and self._compiler_worker.is_alive():
            self._compiler_worker.cancel()

        self._compiler_worker = CompilerWorker(
            target_env=target_env,
            upload=True,
            com_port=port_or_drive,
            console_profile=console_profile,
            on_log=self._on_compiler_log,
            on_finished=self._on_compiler_finished,
        )
        self._compiler_worker.start()
        return {"status": "flashing", "target": target_env, "destination": port_or_drive, "profile": console_profile}

    def abort_compilation(self):
        if self._compiler_worker and self._compiler_worker.is_alive():
            self._compiler_worker.cancel()
            return {"status": "aborted"}
        return {"status": "idle"}

    def select_directory(self):
        """Abre dialogo de carpeta para la unidad RPI-RP2 o la autodetecta."""
        if self._window:
            try:
                result = self._window.create_file_dialog(webview.FOLDER_DIALOG)
                if result and len(result) > 0:
                    return result[0]
            except Exception:
                pass
        return DeviceDetector.detect_rp2040_drive()

    def deploy_dongle(self, drive_path: str = "", console_profile: str = "ps3_gh"):
        """Despliega el receptor Dongle (boot.py + dongle.py + config) al Pico."""
        def _log(msg: str):
            self._on_compiler_log(f"[Receptor] {msg}")

        ok, msg = deploy_dongle(drive_path or None, console_profile, ROOT_DIR, on_log=_log)
        return {"success": ok, "msg": msg}

    # --- Toolchain & C++ Libraries ---
    def get_toolchain_packages(self):
        return CPP_DEPENDENCY_PACKAGES

    def install_toolchain_all(self):
        if self._toolchain_worker and self._toolchain_worker.is_alive():
            self._toolchain_worker.cancel()
        self._toolchain_worker = ToolchainInstallerWorker(
            action="install_all",
            on_log=self._on_compiler_log,
            on_progress=self._on_toolchain_progress,
            on_finished=self._on_toolchain_finished,
        )
        self._toolchain_worker.start()
        return {"status": "started"}

    def verify_toolchain(self):
        if self._toolchain_worker and self._toolchain_worker.is_alive():
            self._toolchain_worker.cancel()
        self._toolchain_worker = ToolchainInstallerWorker(
            action="verify",
            on_log=self._on_compiler_log,
            on_progress=self._on_toolchain_progress,
            on_finished=self._on_toolchain_finished,
        )
        self._toolchain_worker.start()
        return {"status": "verifying"}

    def clear_cache(self):
        """Limpia la cache de compilacion de PlatformIO."""
        ok, msg = clear_build_cache(ROOT_DIR, on_log=self._on_compiler_log)
        return {"success": ok, "msg": msg}

    # --- Dispatchers internos hacia JS ---
    def _on_toolchain_progress(self, percent: int, desc: str):
        self._call_js("onToolchainProgress", percent, desc)

    def _on_toolchain_finished(self, success: bool, msg: str):
        self._call_js("onToolchainFinished", success, msg)

    def _on_drum_hit(self, pad: int, vel: int, raw: int):
        self._call_js("onDrumHit", pad, vel, raw)

    def _on_guitar_button(self, btn: str, state: bool):
        self._call_js("onGuitarButton", btn, state)

    def _on_axis_value(self, axis: str, val: int):
        self._call_js("onAxisValue", axis, val)

    def _on_serial_log(self, text: str):
        self._call_js("onSystemLog", text)

    def _on_connection_status(self, connected: bool, msg: str):
        self._call_js("onConnectionStatus", connected, msg)

    def _on_compiler_log(self, line: str):
        self._call_js("onCompilerLog", line)

    def _on_compiler_finished(self, success: bool, msg: str):
        self._call_js("onCompilerFinished", success, msg)
