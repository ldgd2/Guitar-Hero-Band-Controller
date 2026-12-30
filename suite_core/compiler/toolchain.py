"""
Gestor de toolchain y dependencias PlatformIO.
Instala librerias C++ y paquetes de plataforma; funciona en Windows y Linux.
"""

import os
import subprocess
import sys
import threading
from pathlib import Path
from typing import Callable, Dict, List, Optional

from suite_core.compiler.engine import pio_command, run_pio_streaming
from suite_core.firmware.ino_sync import sync_companion_cpp
from suite_core.paths import ROOT_DIR


def get_toolchain_env() -> Dict[str, str]:
    """Variables de entorno para ejecutar PlatformIO (Windows y Linux)."""
    env = os.environ.copy()
    env.setdefault("PLATFORMIO_CORE_DIR", str(ROOT_DIR / ".pio_core"))
    env.setdefault("PYTHONIOENCODING", "utf-8")
    env.setdefault("PYTHONUTF8", "1")
    return env


CPP_DEPENDENCY_PACKAGES = [
    {
        "id": "core_avr",
        "name": "Plataforma Atmel AVR (Arduino Nano / Pro Micro)",
        "desc": "Compilador avr-gcc y framework Arduino AVR",
        "pio_platform": "atmelavr",
    },
    {
        "id": "core_rp2040",
        "name": "Plataforma Raspberry Pi Pico (Earle Philhower Core)",
        "desc": "Toolchain arm-none-eabi-gcc y SDK Arduino-Pico para RP2040",
        "pio_platform": "https://github.com/maxgerhardt/platform-raspberrypi.git",
    },
    {
        "id": "rf24",
        "name": "Libreria RF24 (nRF24L01+ 2.4GHz)",
        "desc": "Controlador de radiofrecuencia a 2Mbps para baja latencia (<2ms)",
        "pio_lib": "nrf24/RF24@^1.4.7",
    },
    {
        "id": "hid_project",
        "name": "Libreria HID-Project (NicoHood)",
        "desc": "Soporte nativo Gamepad USB para ATmega32U4 (Pro Micro)",
        "pio_lib": "nicohood/HID-Project@^2.8.4",
    },
    {
        "id": "tinyusb",
        "name": "Libreria Adafruit TinyUSB (RP2040)",
        "desc": "Pila USB de 1000Hz de polling rate para Raspberry Pi Pico",
        "pio_lib": "adafruit/Adafruit TinyUSB Library@^3.3.4",
    },
]


class ToolchainInstallerWorker(threading.Thread):
    def __init__(
        self,
        action: str = "install_all",
        package_id: Optional[str] = None,
        on_log: Optional[Callable[[str], None]] = None,
        on_progress: Optional[Callable[[int, str], None]] = None,
        on_finished: Optional[Callable[[bool, str], None]] = None,
    ):
        super().__init__(daemon=True)
        self.action = action
        self.package_id = package_id
        self.on_log = on_log
        self.on_progress = on_progress
        self.on_finished = on_finished
        self._is_cancelled = False
        self.process: Optional[subprocess.Popen] = None

    def emit_log(self, text: str):
        if self.on_log:
            try:
                self.on_log(text)
            except Exception:
                pass

    def emit_progress(self, percent: int, stage_text: str):
        if self.on_progress:
            try:
                self.on_progress(percent, stage_text)
            except Exception:
                pass

    def emit_finished(self, success: bool, message: str):
        if self.on_finished:
            try:
                self.on_finished(success, message)
            except Exception:
                pass

    def cancel(self):
        self._is_cancelled = True
        if self.process and self.process.poll() is None:
            try:
                self.process.terminate()
            except Exception:
                pass

    def run(self):
        python_exe = sys.executable
        env_vars = get_toolchain_env()

        if self.action == "verify":
            self._run_verify(python_exe, env_vars)
        else:
            self._run_install(python_exe, env_vars)

    def _run_verify(self, python_exe: str, env_vars: Dict[str, str]):
        self.emit_log("=== Verificación de Herramientas de Compilación ===")
        self.emit_progress(10, "Verificando PlatformIO Core...")

        try:
            check_res = subprocess.run(
                pio_command("--version"),
                capture_output=True,
                text=True,
                env=env_vars,
                encoding="utf-8",
                errors="replace",
            )
            if check_res.returncode != 0:
                self.emit_log("PlatformIO Core no se encuentra disponible.")
                self.emit_progress(100, "Verificación completada.")
                self.emit_finished(False, "PlatformIO Core no está instalado.")
                return

            self.emit_log(f"PlatformIO detectado: {check_res.stdout.strip()}")
        except Exception as e:
            self.emit_finished(False, f"Error al verificar PlatformIO: {e}")
            return

        self.emit_progress(30, "Consultando dependencias del proyecto...")
        try:
            list_res = subprocess.run(
                pio_command("pkg", "list", "-d", str(ROOT_DIR)),
                capture_output=True,
                text=True,
                env=env_vars,
                encoding="utf-8",
                errors="replace",
            )
            if list_res.stdout:
                for line in list_res.stdout.splitlines():
                    if line.strip():
                        self.emit_log(line)
        except Exception as e:
            self.emit_log(f"Aviso al listar paquetes: {e}")

        self.emit_progress(100, "Verificación completada.")
        self.emit_finished(True, "Verificación de herramientas finalizada.")

    def _pip_install(self, python_exe: str, env_vars: Dict[str, str], args: List[str]):
        """pip install con reintento --break-system-packages en Linux."""
        cmd = [python_exe, "-m", "pip", "install", *args]
        res = subprocess.run(
            cmd, capture_output=True, text=True, env=env_vars,
            encoding="utf-8", errors="replace",
        )
        if res.returncode != 0 and sys.platform != "win32":
            res = subprocess.run(
                cmd + ["--break-system-packages"], capture_output=True, text=True,
                env=env_vars, encoding="utf-8", errors="replace",
            )
        return res

    def _run_install(self, python_exe: str, env_vars: Dict[str, str]):
        self.emit_log("=== Instalación de Dependencias y Librerías ===")

        # Paso 1: dependencias de Python (requirements.txt)
        req_file = ROOT_DIR / "requirements.txt"
        if req_file.exists():
            self.emit_progress(5, "Verificando dependencias de Python...")
            try:
                res = self._pip_install(python_exe, env_vars, ["-r", str(req_file)])
                if res.returncode == 0:
                    self.emit_log("Dependencias de Python verificadas correctamente.")
                else:
                    self.emit_log(f"Aviso requirements.txt: {res.stderr.strip()[:200]}")
            except Exception as e:
                self.emit_log(f"Aviso al verificar requirements.txt: {e}")

        # Paso 2: PlatformIO Core
        self.emit_progress(12, "Verificando PlatformIO Core...")
        try:
            check_res = subprocess.run(
                pio_command("--version"),
                capture_output=True, text=True, env=env_vars,
                encoding="utf-8", errors="replace",
            )
            if check_res.returncode != 0:
                self.emit_log("Instalando PlatformIO Core en el entorno Python...")
                sub = self._pip_install(python_exe, env_vars, ["-U", "platformio"])
                if sub.returncode != 0:
                    self.emit_finished(False, f"Error instalando PlatformIO: {sub.stderr}")
                    return
                self.emit_log("PlatformIO Core instalado exitosamente.")
            else:
                self.emit_log(f"PlatformIO Core detectado: {check_res.stdout.strip()}")
        except Exception as e:
            self.emit_finished(False, f"Fallo al verificar PlatformIO: {e}")
            return

        # Paso 3: plataformas y librerias C++
        packages_to_install = (
            [p for p in CPP_DEPENDENCY_PACKAGES if p["id"] == self.package_id]
            if self.package_id else CPP_DEPENDENCY_PACKAGES
        )

        failed_items: List[str] = []
        total = len(packages_to_install)

        for idx, pkg in enumerate(packages_to_install):
            if self._is_cancelled:
                self.emit_finished(False, "Instalación cancelada por el usuario.")
                return

            pct = 18 + int((idx / total) * 65)
            self.emit_progress(pct, f"Descargando {pkg['name']}...")
            self.emit_log(f"Instalando: {pkg['name']} - {pkg['desc']}")

            cmd = pio_command()
            if "pio_lib" in pkg:
                cmd += ["lib", "-g", "install", pkg["pio_lib"]]
            elif "pio_platform" in pkg:
                cmd += ["pkg", "install", "-g", "-p", pkg["pio_platform"]]

            try:
                ok, code = run_pio_streaming(
                    cmd, ROOT_DIR, env_vars,
                    on_log=self.emit_log,
                    is_cancelled=lambda: self._is_cancelled,
                )
                if not ok and not self._is_cancelled:
                    failed_items.append(pkg["name"])
                    self.emit_log(f"Aviso: {pkg['name']} finalizó con código {code}.")
            except Exception as e:
                failed_items.append(pkg["name"])
                self.emit_log(f"Error procesando {pkg['name']}: {e}")

        # Paso 4: dependencias declaradas en platformio.ini
        if not self._is_cancelled and not self.package_id:
            self.emit_progress(88, "Resolviendo dependencias de platformio.ini...")
            ok, code = run_pio_streaming(
                pio_command("pkg", "install", "-d", str(ROOT_DIR)),
                ROOT_DIR, env_vars,
                on_log=self.emit_log,
                is_cancelled=lambda: self._is_cancelled,
            )
            if not ok and not self._is_cancelled:
                self.emit_log("Aviso: la resolución de platformio.ini reportó advertencias.")

        # Paso 5: sincronizar .cpp companeros de los .ino
        if not self._is_cancelled:
            self.emit_progress(96, "Sincronizando archivos de código C++...")
            try:
                updated = sync_companion_cpp(ROOT_DIR)
                if updated:
                    self.emit_log(f"Archivos C++ complementarios sincronizados: {updated}")
            except Exception as e:
                self.emit_log(f"Aviso al sincronizar código C++: {e}")

        self.emit_progress(100, "Instalación completada.")

        if failed_items:
            self.emit_finished(
                False,
                f"Instalación incompleta. No se pudieron descargar: {', '.join(failed_items)}. "
                "Verifique la conexión a internet.",
            )
        else:
            self.emit_finished(True, "Todas las herramientas y librerías se han instalado correctamente.")


def install_cli():
    """Ejecuta la instalacion en modo terminal."""
    action = "verify" if "--verify" in sys.argv else "install_all"
    worker = ToolchainInstallerWorker(
        action=action,
        on_log=lambda msg: print(f"  {msg}", flush=True),
        on_progress=lambda pct, desc: print(f"[{pct}%] {desc}", flush=True),
        on_finished=lambda ok, msg: print(f"[RESULTADO] {'Correcto' if ok else 'Fallo'}: {msg}", flush=True),
    )
    worker.start()
    worker.join()


if __name__ == "__main__":
    install_cli()
