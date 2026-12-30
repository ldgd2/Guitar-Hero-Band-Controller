"""
Worker de compilacion/flasheo asincrono.
Orquesta perfil de consola -> sync .cpp -> resolve target -> build -> flash.
 usable desde GUI (hilos con callbacks) o CLI.
"""

import threading
from pathlib import Path
from typing import Callable, Optional

from suite_core.compiler.engine import execute_build, sync_companion_cpp
from suite_core.compiler.flasher import flash_firmware
from suite_core.paths import ROOT_DIR
from suite_core.profiles.console_profiles import get_profile_info, inject_active_profile
from suite_core.targets import get_target_metadata, resolve_target_env


class CompilerWorker(threading.Thread):
    """
    Hilo en segundo plano que gestiona los ciclos de build y upload.
    Soporta cancelacion y streaming de logs en tiempo real.
    """

    def __init__(
        self,
        target_env: str,
        upload: bool = False,
        com_port: Optional[str] = None,
        console_profile: str = "ps3_gh",
        on_log: Optional[Callable[[str], None]] = None,
        on_finished: Optional[Callable[[bool, str], None]] = None,
        root_dir: Optional[Path] = None,
    ):
        super().__init__(daemon=True)
        self.target_env = target_env
        self.upload = upload
        self.com_port = com_port
        self.console_profile = console_profile or "ps3_gh"
        self.on_log = on_log
        self.on_finished = on_finished
        self.root_dir = Path(root_dir) if root_dir else ROOT_DIR
        self._is_cancelled = False

    def emit_log(self, text: str):
        if self.on_log:
            try:
                self.on_log(text)
            except Exception:
                pass

    def emit_finished(self, success: bool, message: str):
        if self.on_finished:
            try:
                self.on_finished(success, message)
            except Exception:
                pass

    def cancel(self):
        """Solicita la cancelacion del proceso en curso."""
        self._is_cancelled = True

    def is_cancelled(self) -> bool:
        return self._is_cancelled

    def run(self):
        try:
            # 1. Perfil de consola activo en los headers del firmware
            inject_active_profile(self.console_profile, self.root_dir)
            profile_info = get_profile_info(self.console_profile)
            self.emit_log(f"Perfil configurado: {profile_info.get('name', self.console_profile)}")

            # 2. Sincronizar .cpp companeros de los .ino
            sync_companion_cpp(self.root_dir)

            # 3. Resolver entorno PlatformIO
            pio_env = resolve_target_env(self.target_env)
            target_meta = get_target_metadata(pio_env)

            action = "Carga de Firmware" if self.upload else "Compilación de Firmware"
            self.emit_log(f"=== {action} ===")
            self.emit_log(f"Objetivo: {self.target_env} -> Entorno: {pio_env} ({target_meta['mcu_family']})")

            # 4. Compilacion
            build_ok, return_code = execute_build(
                pio_env=pio_env,
                console_profile=self.console_profile,
                root_dir=self.root_dir,
                on_log=self.emit_log,
                is_cancelled=self.is_cancelled,
            )

            if self._is_cancelled:
                self.emit_log("Proceso cancelado por el usuario.")
                self.emit_finished(False, "Proceso cancelado.")
                return

            if not build_ok:
                self.emit_log(f"Error de compilación (código {return_code}).")
                self.emit_finished(False, f"Error en compilación (código {return_code}). Revisa la consola.")
                return

            # 5. Flasheo (si se solicito)
            if self.upload:
                flash_ok, msg = flash_firmware(
                    pio_env=pio_env,
                    port_or_drive=self.com_port,
                    console_profile=self.console_profile,
                    root_dir=self.root_dir,
                    on_log=self.emit_log,
                    is_cancelled=self.is_cancelled,
                )
                self.emit_finished(flash_ok, msg)
            else:
                self.emit_log("=== COMPILACIÓN COMPLETADA CON ÉXITO ===")
                self.emit_finished(True, "Compilación exitosa.")

        except Exception as e:
            self.emit_log(f"Excepción durante la ejecución: {e}")
            self.emit_finished(False, str(e))
