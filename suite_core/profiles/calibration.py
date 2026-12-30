"""
Gestor de perfiles de calibracion de sensores.
Persiste en config/calibration_profiles.json (migra desde gui/profiles.json).
"""

import json
import shutil
from pathlib import Path
from typing import Any, Dict

from suite_core.paths import CONFIG_DIR, ROOT_DIR

PROFILES_FILE = CONFIG_DIR / "calibration_profiles.json"
LEGACY_PROFILES_FILE = ROOT_DIR / "gui" / "profiles.json"


def _migrate_legacy() -> None:
    if not PROFILES_FILE.exists() and LEGACY_PROFILES_FILE.exists():
        try:
            CONFIG_DIR.mkdir(parents=True, exist_ok=True)
            shutil.copy2(LEGACY_PROFILES_FILE, PROFILES_FILE)
        except Exception:
            pass


DEFAULT_PROFILES: Dict[str, Dict[str, Any]] = {
    "Drum_Default_Mesh": {
        "instrument": "drum",
        "description": "Perfil estandar para parches de malla (Mesh Heads)",
        "thresholds": [40, 50, 45, 55, 45, 60],
        "gains": [1.2, 1.0, 1.1, 1.0, 1.1, 1.4],
        "debounce_ms": 25,
        "crosstalk_suppression": 30,
        "scan_time_us": 2500,
        "velocity_curve": "Linear",
    },
    "Drum_Rubber_Hard": {
        "instrument": "drum",
        "description": "Perfil de alta absorcion para pads de goma dura",
        "thresholds": [70, 80, 75, 85, 75, 90],
        "gains": [1.5, 1.3, 1.4, 1.3, 1.4, 1.6],
        "debounce_ms": 35,
        "crosstalk_suppression": 50,
        "scan_time_us": 3000,
        "velocity_curve": "Exponential",
    },
    "Guitar_Default_Rock": {
        "instrument": "strings",
        "description": "Perfil estandar para guitarra / bajo con switch mecanico",
        "strum_debounce_ms": 15,
        "fret_debounce_ms": 10,
        "whammy_deadzone": 50,
        "whammy_max": 950,
        "tilt_threshold": 400,
    },
}


class CalibrationManager:
    @staticmethod
    def load_profiles() -> Dict[str, Any]:
        _migrate_legacy()
        if not PROFILES_FILE.exists():
            CalibrationManager.save_all_profiles(DEFAULT_PROFILES)
            return dict(DEFAULT_PROFILES)
        try:
            with open(PROFILES_FILE, "r", encoding="utf-8") as f:
                return json.load(f)
        except Exception:
            return dict(DEFAULT_PROFILES)

    @staticmethod
    def save_all_profiles(profiles: Dict[str, Any]):
        PROFILES_FILE.parent.mkdir(parents=True, exist_ok=True)
        with open(PROFILES_FILE, "w", encoding="utf-8") as f:
            json.dump(profiles, f, indent=4)

    @staticmethod
    def save_profile(name: str, data: Dict[str, Any]):
        profiles = CalibrationManager.load_profiles()
        profiles[name] = data
        CalibrationManager.save_all_profiles(profiles)

    @staticmethod
    def delete_profile(name: str):
        profiles = CalibrationManager.load_profiles()
        if name in profiles:
            del profiles[name]
            CalibrationManager.save_all_profiles(profiles)
