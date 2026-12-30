"""
Catalogo canonico de targets de firmware y resolucion de entornos PlatformIO.

Fuentes de datos:
- TARGET_CATALOG: targets reales con metadatos (nombre, ruta .ino, fqbn, pio_env, mcu).
- data/targets.json: alias legibles -> nombre de entorno PlatformIO.
"""
import json
from pathlib import Path
from typing import Any, Dict, List, Optional

from suite_core.paths import DATA_DIR, DEVICES_DIR, ROOT_DIR

ALIASES_PATH = DATA_DIR / "targets.json"

# Catalogo de firmware: una entrada por variante compilable real.
# pio_env debe coincidir con [env:*] de platformio.ini.
TARGET_CATALOG: Dict[str, Dict[str, Any]] = {
    "drum_nano_lgt8f": {
        "name": "Batería - Arduino Nano LGT8F328P (32MHz)",
        "path": "Devices/Drum/ArduinoNano/LGT8F328P/drum_nano_lgt8f328p.ino",
        "fqbn": "lgt8fx:avr:328:clock=32MHz",
        "pio_env": "drum_nano",
        "mcu": "LGT8F328P",
        "family": "drum",
    },
    "drum_nano_atmega": {
        "name": "Batería - Arduino Nano ATmega328P (16MHz)",
        "path": "Devices/Drum/ArduinoNano/ATmega328PB-ATmega32U4/drum_nano_atmega.ino",
        "fqbn": "arduino:avr:nano:cpu=atmega328",
        "pio_env": "drum_nano",
        "mcu": "ATmega328P",
        "family": "drum",
    },
    "drum_promicro_usb": {
        "name": "Batería - Pro Micro USB Directo (ATmega32U4)",
        "path": "Devices/Drum/ArduinoProMicro/USB/drum_promicro_usb.ino",
        "fqbn": "arduino:avr:leonardo",
        "pio_env": "drum_promicro_usb",
        "mcu": "ATmega32U4",
        "family": "drum",
    },
    "drum_promicro_wireless": {
        "name": "Batería - Pro Micro Wireless (ATmega32U4)",
        "path": "Devices/Drum/ArduinoProMicro/WIRELESS/drum_promicro_wireless.ino",
        "fqbn": "arduino:avr:leonardo",
        "pio_env": "drum_promicro_wireless",
        "mcu": "ATmega32U4",
        "family": "drum",
    },
    "drum_pico_usb": {
        "name": "Batería - Raspberry Pi Pico USB Directo 1000Hz (RP2040)",
        "path": "Devices/Drum/RP2040-RaspberryPiPico/USB/drum_pico_usb.ino",
        "fqbn": "rp2040:rp2040:rpipico:usbstack=adafruit_tinyusb",
        "pio_env": "drum_pico_usb",
        "mcu": "RP2040",
        "family": "drum",
    },
    "drum_pico_wireless": {
        "name": "Batería - Raspberry Pi Pico Wireless (RP2040)",
        "path": "Devices/Drum/RP2040-RaspberryPiPico/WIRELESS/drum_pico_wireless.ino",
        "fqbn": "rp2040:rp2040:rpipico",
        "pio_env": "drum_pico_wireless",
        "mcu": "RP2040",
        "family": "drum",
    },
    "guitar_nano_lgt8f": {
        "name": "Guitarra/Bajo - Arduino Nano LGT8F328P (32MHz)",
        "path": "Devices/strings/ArduinoNano/LGT8F328P/guitar_nano_lgt8f328p.ino",
        "fqbn": "lgt8fx:avr:328:clock=32MHz",
        "pio_env": "strings_nano",
        "mcu": "LGT8F328P",
        "family": "strings",
    },
    "guitar_nano_atmega": {
        "name": "Guitarra/Bajo - Arduino Nano ATmega328P (16MHz)",
        "path": "Devices/strings/ArduinoNano/ATmega328PB-ATmega32U4/guitar_nano_atmega.ino",
        "fqbn": "arduino:avr:nano:cpu=atmega328",
        "pio_env": "strings_nano",
        "mcu": "ATmega328P",
        "family": "strings",
    },
    "guitar_promicro_usb": {
        "name": "Guitarra/Bajo - Pro Micro USB Directo (ATmega32U4)",
        "path": "Devices/strings/ArduinoProMicro/USB/guitar_promicro_usb.ino",
        "fqbn": "arduino:avr:leonardo",
        "pio_env": "strings_promicro_usb",
        "mcu": "ATmega32U4",
        "family": "strings",
    },
    "guitar_promicro_wireless": {
        "name": "Guitarra/Bajo - Pro Micro Wireless (ATmega32U4)",
        "path": "Devices/strings/ArduinoProMicro/WIRELESS/guitar_promicro_wireless.ino",
        "fqbn": "arduino:avr:leonardo",
        "pio_env": "strings_promicro_wireless",
        "mcu": "ATmega32U4",
        "family": "strings",
    },
    "guitar_pico_usb": {
        "name": "Guitarra/Bajo - Raspberry Pi Pico USB Directo 1000Hz (RP2040)",
        "path": "Devices/strings/RP2040-RaspberryPiPico/USB/guitar_pico_usb.ino",
        "fqbn": "rp2040:rp2040:rpipico:usbstack=adafruit_tinyusb",
        "pio_env": "strings_pico_usb",
        "mcu": "RP2040",
        "family": "strings",
    },
    "guitar_pico_wireless": {
        "name": "Guitarra/Bajo - Raspberry Pi Pico Wireless (RP2040)",
        "path": "Devices/strings/RP2040-RaspberryPiPico/WIRELESS/guitar_pico_wireless.ino",
        "fqbn": "rp2040:rp2040:rpipico",
        "pio_env": "strings_pico_wireless",
        "mcu": "RP2040",
        "family": "strings",
    },
}

# Alias -> entorno PlatformIO (data/targets.json)
TARGET_ENV_MAP: Dict[str, str] = {}


def load_target_env_map(path: Optional[Path] = None) -> Dict[str, str]:
    src = path or ALIASES_PATH
    if src.exists():
        try:
            with open(src, "r", encoding="utf-8") as f:
                return json.load(f)
        except Exception:
            pass
    return {}


TARGET_ENV_MAP = load_target_env_map()


def list_pio_envs(platformio_ini: Optional[Path] = None) -> List[str]:
    """Extrae los entornos [env:*] declarados en platformio.ini."""
    ini = platformio_ini or (ROOT_DIR / "platformio.ini")
    envs: List[str] = []
    if ini.exists():
        for line in ini.read_text(encoding="utf-8").splitlines():
            line = line.strip()
            if line.startswith("[env:") and line.endswith("]"):
                envs.append(line[5:-1])
    return envs


def validate_targets(platformio_ini: Optional[Path] = None) -> List[str]:
    """Devuelve alias/entornos que apuntan a un pio_env inexistente en platformio.ini."""
    valid = set(list_pio_envs(platformio_ini))
    problems = []
    for alias, env in TARGET_ENV_MAP.items():
        if env not in valid:
            problems.append(f"alias '{alias}' -> env '{env}' no existe en platformio.ini")
    for key, target in TARGET_CATALOG.items():
        if target["pio_env"] not in valid:
            problems.append(f"target '{key}' -> pio_env '{target['pio_env']}' no existe en platformio.ini")
    return problems


def resolve_target_env(raw_target: str) -> str:
    """
    Resuelve cualquier selector de target (alias o texto libre) a un entorno
    PlatformIO valido. Lookup exacto primero; heuristicas por palabras clave despues.
    """
    clean = (raw_target or "").strip()
    target_map = TARGET_ENV_MAP or load_target_env_map()
    if clean in target_map:
        return target_map[clean]

    lower = clean.lower()
    is_strings = any(k in lower for k in ["guitar", "bass", "string", "bajo", "cuerda"])
    is_wireless = any(k in lower for k in ["wireless", "rf", "nrf", "radio", "inalambrico"])

    if "pico" in lower or "rp2040" in lower:
        if is_strings:
            return "strings_pico_wireless" if is_wireless else "strings_pico_usb"
        return "drum_pico_wireless" if is_wireless else "drum_pico_usb"

    if "promicro" in lower or "pro_micro" in lower or "32u4" in lower:
        if is_strings:
            return "strings_promicro_wireless" if is_wireless else "strings_promicro_usb"
        return "drum_promicro_wireless" if is_wireless else "drum_promicro_usb"

    if "nano" in lower or "328" in lower:
        if "oldboot" in lower:
            return "strings_nano_oldboot" if is_strings else "drum_nano_oldboot"
        return "strings_nano" if is_strings else "drum_nano"

    if is_strings:
        return "strings_promicro_wireless" if is_wireless else "strings_promicro_usb"
    return clean or "strings_promicro_usb"


def get_target_metadata(pio_env: str) -> Dict[str, Any]:
    """Categorizacion arquitectonica de un entorno PlatformIO."""
    env_lower = (pio_env or "").lower()
    is_rp2040 = "pico" in env_lower
    is_promicro = "promicro" in env_lower
    is_nano = "nano" in env_lower
    is_strings = any(k in env_lower for k in ["string", "guitar", "bass"])
    is_drum = "drum" in env_lower
    is_wireless = "wireless" in env_lower

    mcu_family = (
        "RP2040" if is_rp2040
        else "ATmega32U4" if is_promicro
        else "ATmega328P" if is_nano
        else "Desconocido"
    )

    return {
        "env": pio_env,
        "mcu_family": mcu_family,
        "is_rp2040": is_rp2040,
        "is_promicro": is_promicro,
        "is_nano": is_nano,
        "is_strings": is_strings,
        "is_drum": is_drum,
        "is_wireless": is_wireless,
        "upload_type": "uf2_drive" if is_rp2040 else "serial_port",
    }


def get_catalog_entry(target_key: str) -> Optional[Dict[str, Any]]:
    """Devuelve la entrada del catalogo con 'path' resuelta a Path absoluta."""
    entry = TARGET_CATALOG.get(target_key)
    if not entry:
        return None
    resolved = dict(entry)
    resolved["path"] = ROOT_DIR / entry["path"]
    return resolved
