"""
Perfiles - emulacion de consolas (VID/PID USB) y calibracion de sensores.
"""

from suite_core.profiles.console_profiles import (
    CONSOLE_PROFILES,
    get_console_profiles_list,
    get_profile_info,
    inject_active_profile,
    load_console_profiles,
)
from suite_core.profiles.calibration import CalibrationManager

__all__ = [
    "CONSOLE_PROFILES",
    "get_console_profiles_list",
    "get_profile_info",
    "inject_active_profile",
    "load_console_profiles",
    "CalibrationManager",
]
