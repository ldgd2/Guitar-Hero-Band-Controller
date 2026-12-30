"""
Flasher - subida de firmware.
AVR por puerto serial (pio run -t upload) y RP2040 por unidad UF2.
Tambien despliega el receptor Dongle (MicroPython) al Pico.
"""

import json
import shutil
import sys
from pathlib import Path
from typing import Callable, Optional, Tuple

from suite_core.compiler.engine import (
    compute_build_flags,
    pio_command,
    pio_env_vars,
    run_pio_streaming,
)
from suite_core.hardware.detector import DeviceDetector
from suite_core.paths import DEVICES_DIR, ROOT_DIR
from suite_core.profiles.console_profiles import get_profile_info
from suite_core.targets import get_target_metadata


def _log_cb(on_log, msg: str) -> None:
    if on_log:
        try:
            on_log(msg)
        except Exception:
            pass


def flash_firmware(
    pio_env: str,
    port_or_drive: Optional[str],
    console_profile: str,
    root_dir: Optional[Path] = None,
    on_log: Optional[Callable[[str], None]] = None,
    is_cancelled: Optional[Callable[[], bool]] = None,
) -> Tuple[bool, str]:
    """Despacha a UF2 (RP2040) o serial (AVR) segun el target."""
    root = Path(root_dir) if root_dir else ROOT_DIR
    target_meta = get_target_metadata(pio_env)
    if target_meta.get("is_rp2040", False):
        return flash_rp2040_uf2(pio_env, port_or_drive, root, on_log)
    return flash_avr_serial(pio_env, port_or_drive, console_profile, root, on_log, is_cancelled)


def _find_uf2(root_dir: Path, pio_env: str) -> Optional[Path]:
    build_dir = root_dir / ".pio" / "build" / pio_env
    uf2 = build_dir / "firmware.uf2"
    if uf2.exists():
        return uf2
    candidates = sorted(build_dir.glob("*.uf2")) if build_dir.exists() else []
    return candidates[0] if candidates else None


def flash_rp2040_uf2(
    pio_env: str,
    drive_path: Optional[str],
    root_dir: Optional[Path] = None,
    on_log: Optional[Callable[[str], None]] = None,
) -> Tuple[bool, str]:
    """Copia firmware.uf2 a la unidad RPI-RP2 montada."""
    log = lambda m: _log_cb(on_log, m)
    root = Path(root_dir) if root_dir else ROOT_DIR

    log("=== Carga de Firmware para Raspberry Pi Pico ===")

    uf2_source = _find_uf2(root, pio_env)
    if not uf2_source:
        msg = f"No se encontró el binario .uf2 para el entorno '{pio_env}'."
        log(f"Error: {msg}")
        return False, msg

    dest_drive = drive_path
    if not dest_drive or not Path(dest_drive).is_dir():
        dest_drive = DeviceDetector.detect_rp2040_drive()

    if not dest_drive:
        log(f"Binario compilado con éxito: {uf2_source.name}")
        log("No se detectó la unidad de instalación.")
        log("Acción requerida: Conecta el dispositivo manteniendo presionado el botón de instalación (BOOTSEL).")
        return False, "Unidad de instalación no detectada. Mantén presionado el botón al conectar."

    dest_file = Path(dest_drive) / "firmware.uf2"
    log(f"Transfiriendo {uf2_source.name} ({uf2_source.stat().st_size} bytes) a {dest_file}...")

    try:
        shutil.copy2(str(uf2_source), str(dest_file))
        log("=== CARGA COMPLETADA ===")
        log("El dispositivo se reiniciará automáticamente como control de juego.")
        return True, f"Firmware cargado exitosamente en ({dest_drive})."
    except Exception as copy_err:
        log(f"Error de escritura en {dest_drive}: {copy_err}")
        return False, f"Fallo al escribir en la unidad: {copy_err}"


def flash_avr_serial(
    pio_env: str,
    port: Optional[str],
    console_profile: str,
    root_dir: Optional[Path] = None,
    on_log: Optional[Callable[[str], None]] = None,
    is_cancelled: Optional[Callable[[], bool]] = None,
) -> Tuple[bool, str]:
    """Flashea AVR (Nano, Pro Micro) por puerto serie USB."""
    log = lambda m: _log_cb(on_log, m)
    root = Path(root_dir) if root_dir else ROOT_DIR

    log("=== Carga de Firmware por Puerto Serial ===")

    target_port = port
    if not target_port:
        available = DeviceDetector.get_serial_ports()
        if available:
            target_port = available[0]["port"]
            log(f"Puerto detectado automáticamente: {target_port}")

    cmd = pio_command("run", "-e", pio_env, "-t", "upload")
    if target_port:
        cmd.extend(["--upload-port", target_port])
    else:
        log("Buscando puerto disponible...")

    target_meta = get_target_metadata(pio_env)
    env_vars = pio_env_vars(root, compute_build_flags(target_meta, console_profile))

    ok, code = run_pio_streaming(cmd, root, env_vars, on_log=on_log, is_cancelled=is_cancelled)

    if is_cancelled and is_cancelled():
        return False, "Proceso cancelado."
    if ok:
        log("=== CARGA COMPLETADA CON ÉXITO ===")
        return True, "Flasheo completado exitosamente."
    log(f"Fallo durante la carga (código {code}).")
    return False, f"Fallo al transferir firmware (código {code})."


def deploy_dongle(
    drive_path: Optional[str],
    console_profile: str = "ps3_gh",
    root_dir: Optional[Path] = None,
    on_log: Optional[Callable[[str], None]] = None,
) -> Tuple[bool, str]:
    """
    Instala el receptor Dongle (MicroPython) en la unidad del Pico:
    boot.py + dongle.py como code.py/main.py + dongle_config.json con el perfil.
    """
    log = lambda m: _log_cb(on_log, m)
    root = Path(root_dir) if root_dir else ROOT_DIR

    dongle_dir = root / "Devices" / "Dongle"
    boot_src = dongle_dir / "boot.py"
    dongle_src = dongle_dir / "dongle.py"

    if not boot_src.exists() or not dongle_src.exists():
        msg = "Archivos del receptor no encontrados en Devices/Dongle."
        log(msg)
        return False, msg

    target_dir = None
    if drive_path and Path(drive_path).is_dir():
        target_dir = Path(drive_path)
    else:
        target_dir = DeviceDetector.detect_rp2040_drive() or DeviceDetector.detect_micropython_drive()

    if not target_dir:
        msg = "Unidad de almacenamiento del receptor no detectada."
        log(msg)
        return False, msg

    try:
        log(f"Instalando receptor en: {target_dir}")

        cfg_path = target_dir / "dongle_config.json"
        cfg_data = {"profile": console_profile or "ps3_gh", "is_married": False}
        if cfg_path.exists():
            try:
                existing = json.loads(cfg_path.read_text(encoding="utf-8"))
                cfg_data.update(existing)
                cfg_data["profile"] = console_profile or "ps3_gh"
            except Exception:
                pass
        cfg_path.write_text(json.dumps(cfg_data, indent=2), encoding="utf-8")

        shutil.copy2(str(boot_src), str(target_dir / "boot.py"))
        shutil.copy2(str(dongle_src), str(target_dir / "code.py"))
        shutil.copy2(str(dongle_src), str(target_dir / "main.py"))
        log("=== RECEPTOR INSTALADO CON ÉXITO ===")
        return True, f"Receptor instalado en {target_dir} (perfil: {cfg_data['profile']})."
    except Exception as e:
        msg = f"Error al escribir en la unidad {target_dir}: {e}"
        log(msg)
        return False, msg
