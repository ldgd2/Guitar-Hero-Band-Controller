"""
Motor de compilacion.
Sincronizacion de sketches .ino, computo de build flags por perfil de consola
y ejecucion de `platformio run` con streaming de logs.
"""

import os
import shutil
import subprocess
import sys
from pathlib import Path
from typing import Callable, Dict, Optional, Tuple

from suite_core.firmware.ino_sync import sync_companion_cpp as _sync_cpp
from suite_core.paths import ROOT_DIR
from suite_core.profiles.console_profiles import get_profile_info
from suite_core.targets import get_target_metadata


def sync_companion_cpp(root_dir: Optional[Path] = None) -> int:
    """Genera los .cpp companeros de los .ino (ver suite_core.firmware.ino_sync)."""
    return _sync_cpp(Path(root_dir) if root_dir else ROOT_DIR)


def pio_command(*args: str) -> list:
    """Comando base de PlatformIO usando el interprete actual."""
    return [sys.executable, "-m", "platformio", *args]


def detect_backends() -> Dict[str, Optional[str]]:
    """Detecta backends de compilacion disponibles (platformio, arduino-cli)."""
    backends: Dict[str, Optional[str]] = {}
    pio = shutil.which("pio") or shutil.which("platformio")
    if not pio:
        try:
            res = subprocess.run(
                pio_command("--version"), capture_output=True, timeout=15,
            )
            if res.returncode == 0:
                pio = f"{sys.executable} -m platformio"
        except Exception:
            pass
    backends["platformio"] = pio
    backends["arduino_cli"] = shutil.which("arduino-cli")
    return backends


def compute_build_flags(target_meta: Dict, profile_key: str) -> str:
    """
    Flags de build: perfil de consola activo + VID/PID USB nativos para
    ATmega32U4 (Pro Micro).
    """
    profile = get_profile_info(profile_key)
    flags = [f"-D ACTIVE_CONSOLE_PROFILE={profile.get('enum', 'PROFILE_PS3_PS2_GH')}"]

    if target_meta.get("is_promicro", False):
        vid = profile.get("vid", "0x12BA")
        pid = profile.get("pid_strings" if target_meta.get("is_strings") else "pid_drums", "0x0100")
        flags.append(f"-D USB_VID={vid}")
        flags.append(f"-D USB_PID={pid}")

    return " ".join(flags)


def pio_env_vars(root_dir: Path, extra_flags: str = "") -> Dict[str, str]:
    """Entorno de proceso para invocar PlatformIO de forma reproducible."""
    env_vars = os.environ.copy()
    env_vars.setdefault("PLATFORMIO_CORE_DIR", str(root_dir / ".pio_core"))
    env_vars.setdefault("PYTHONIOENCODING", "utf-8")
    env_vars.setdefault("PYTHONUTF8", "1")

    flags = extra_flags.strip()
    if flags:
        existing = env_vars.get("PLATFORMIO_BUILD_FLAGS", "").strip()
        env_vars["PLATFORMIO_BUILD_FLAGS"] = f"{existing} {flags}".strip()
    return env_vars


def run_pio_streaming(
    cmd: list,
    root_dir: Path,
    env_vars: Dict[str, str],
    on_log: Optional[Callable[[str], None]] = None,
    is_cancelled: Optional[Callable[[], bool]] = None,
) -> Tuple[bool, int]:
    """
    Ejecuta un comando PlatformIO en streaming linea a linea.
    Retorna (success, return_code). -1 si fue cancelado o fallo la ejecucion.
    """

    def log(msg: str):
        if on_log:
            try:
                on_log(msg)
            except Exception:
                pass

    log(f"Comando: {' '.join(str(c) for c in cmd)}")
    creationflags = subprocess.CREATE_NO_WINDOW if sys.platform == "win32" else 0

    try:
        process = subprocess.Popen(
            cmd,
            cwd=str(root_dir),
            env=env_vars,
            stdout=subprocess.PIPE,
            stderr=subprocess.STDOUT,
            text=True,
            encoding="utf-8",
            errors="replace",
            bufsize=1,
            creationflags=creationflags,
        )

        for line in iter(process.stdout.readline, ""):
            if is_cancelled and is_cancelled():
                process.terminate()
                log("Proceso cancelado por el usuario.")
                return False, -1
            cleaned = line.rstrip()
            if cleaned:
                log(cleaned)

        process.stdout.close()
        code = process.wait()
        return code == 0, code

    except Exception as e:
        log(f"Error al ejecutar comando: {e}")
        return False, -1


def execute_build(
    pio_env: str,
    console_profile: str,
    root_dir: Optional[Path] = None,
    on_log: Optional[Callable[[str], None]] = None,
    is_cancelled: Optional[Callable[[], bool]] = None,
) -> Tuple[bool, int]:
    """Compila el entorno PlatformIO indicado con el perfil de consola activo."""
    root = Path(root_dir) if root_dir else ROOT_DIR
    target_meta = get_target_metadata(pio_env)
    flag_str = compute_build_flags(target_meta, console_profile)
    env_vars = pio_env_vars(root, flag_str)

    return run_pio_streaming(
        pio_command("run", "-e", pio_env),
        root,
        env_vars,
        on_log=on_log,
        is_cancelled=is_cancelled,
    )
