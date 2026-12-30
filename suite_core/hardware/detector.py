"""
Detector de hardware y puertos.
Carga las firmas USB conocidas desde data/devices.json y descubre puertos
seriales COM y unidades de almacenamiento RP2040.
"""

import json
import subprocess
import re
import string
from pathlib import Path
from typing import Dict, List, Optional

import serial.tools.list_ports

from suite_core.paths import DATA_DIR

DEVICES_JSON_PATH = DATA_DIR / "devices.json"


def load_known_devices(path: Optional[Path] = None) -> Dict[str, Dict]:
    src = path or DEVICES_JSON_PATH
    if src.exists():
        try:
            with open(src, "r", encoding="utf-8") as f:
                return json.load(f)
        except Exception:
            pass
    return {}


KNOWN_DEVICES: Dict[str, Dict] = load_known_devices()


class DeviceDetector:
    @staticmethod
    def get_serial_ports() -> List[Dict]:
        """Escanea puertos COM activos con PySerial + matching VID:PID."""
        detected = []
        known = KNOWN_DEVICES or load_known_devices()

        try:
            ports = list(serial.tools.list_ports.comports())
            for port in ports:
                vid = f"{port.vid:04X}" if port.vid is not None else None
                pid = f"{port.pid:04X}" if port.pid is not None else None
                hw_id = f"{vid}:{pid}" if vid and pid else None

                device_info = known.get(hw_id, {
                    "chip": "Generico / Desconocido",
                    "description": port.description or "Dispositivo Serial",
                    "recommended_targets": [],
                })

                detected.append({
                    "port": port.device,
                    "description": port.description,
                    "hwid": hw_id,
                    "vid": vid,
                    "pid": pid,
                    "chip": device_info["chip"],
                    "mcu_name": device_info["description"],
                    "recommended_targets": device_info["recommended_targets"],
                    "manufacturer": port.manufacturer or "Generico",
                    "serial_number": port.serial_number or "N/A",
                })
        except Exception:
            pass

        if not detected:
            detected = DeviceDetector._fallback_powershell_scan()

        return detected

    @staticmethod
    def _fallback_powershell_scan() -> List[Dict]:
        """Fallback para Windows usando CIM/WMI."""
        devices = []
        known = KNOWN_DEVICES or load_known_devices()
        cmd = "Get-CimInstance Win32_SerialPort | Select-Object DeviceID, Name, Description, PNPDeviceID | ConvertTo-Json"

        try:
            res = subprocess.run(
                ["powershell", "-NoProfile", "-Command", cmd],
                capture_output=True, text=True, timeout=5,
            )
            if res.returncode == 0 and res.stdout.strip():
                data = json.loads(res.stdout)
                if isinstance(data, dict):
                    data = [data]
                for item in data:
                    port = item.get("DeviceID", "")
                    name = item.get("Name", "")
                    pnp = item.get("PNPDeviceID", "")

                    vid_match = re.search(r"VID_([0-9A-Fa-f]{4})", pnp)
                    pid_match = re.search(r"PID_([0-9A-Fa-f]{4})", pnp)
                    hw_id = None
                    if vid_match and pid_match:
                        hw_id = f"{vid_match.group(1).upper()}:{pid_match.group(1).upper()}"

                    info = known.get(hw_id, {
                        "chip": "Generico",
                        "description": name or "Puerto Serial COM",
                        "recommended_targets": [],
                    })

                    devices.append({
                        "port": port,
                        "description": name,
                        "hwid": hw_id,
                        "vid": vid_match.group(1).upper() if vid_match else None,
                        "pid": pid_match.group(1).upper() if pid_match else None,
                        "chip": info["chip"],
                        "mcu_name": info["description"],
                        "recommended_targets": info["recommended_targets"],
                        "manufacturer": "Windows CIM",
                        "serial_number": "N/A",
                    })
        except Exception:
            pass
        return devices

    @staticmethod
    def detect_rp2040_drive() -> Optional[str]:
        """Detecta la unidad Raspberry Pi Pico (RPI-RP2) montada en Windows."""
        for letter in string.ascii_uppercase[2:]:
            drive_path = Path(f"{letter}:/")
            try:
                if (drive_path / "INFO_UF2.TXT").exists() or (drive_path / "INDEX.HTM").exists():
                    return f"{letter}:/"
            except Exception:
                pass

        try:
            cmd = "Get-Volume | Where-Object { $_.FileSystemLabel -eq 'RPI-RP2' } | Select-Object -ExpandProperty DriveLetter"
            res = subprocess.run(
                ["powershell", "-NoProfile", "-Command", cmd],
                capture_output=True, text=True, timeout=3,
            )
            if res.returncode == 0 and res.stdout.strip():
                letter = res.stdout.strip()[:1].upper()
                if letter in string.ascii_uppercase:
                    return f"{letter}:/"
        except Exception:
            pass

        return None

    @staticmethod
    def detect_micropython_drive() -> Optional[str]:
        """Detecta unidad MicroPython/CircuitPython montada (boot_out.txt, code.py)."""
        for letter in string.ascii_uppercase:
            drive_path = Path(f"{letter}:/")
            try:
                if not drive_path.exists():
                    continue
                if ((drive_path / "boot_out.txt").exists()
                        or (drive_path / "INFO_UF2.TXT").exists()
                        or (drive_path / "INDEX.HTM").exists()):
                    return f"{letter}:/"
            except Exception:
                pass
        return None
