"""
Perfiles de emulacion de consola y PC.
Carga las definiciones desde data/console_profiles.json y genera el header
C++ ActiveProfile.h.
"""

import json
from pathlib import Path
from typing import Any, Dict, List, Optional

from suite_core.paths import DATA_DIR, DEVICES_DIR, ROOT_DIR

PROFILES_JSON_PATH = DATA_DIR / "console_profiles.json"


def load_console_profiles(path: Optional[Path] = None) -> Dict[str, Dict[str, Any]]:
    """Carga los perfiles declarativos de consola."""
    src = path or PROFILES_JSON_PATH
    if src.exists():
        try:
            with open(src, "r", encoding="utf-8") as f:
                return json.load(f)
        except Exception as e:
            print(f"[ConsoleProfiles] Error reading {src}: {e}")
    return {}


CONSOLE_PROFILES = load_console_profiles()


def get_console_profiles_list() -> List[Dict[str, Any]]:
    """Lista formateada de perfiles para los selectores de la UI."""
    profiles = CONSOLE_PROFILES or load_console_profiles()
    return [
        {
            "id": p["id"],
            "name": p["name"],
            "compatibility": p["compatibility"],
            "instrumentDesc": p.get("instrumentDesc", ""),
            "recommended": p.get("recommended", False),
        }
        for p in profiles.values()
    ]


def get_profile_info(profile_key: str) -> Dict[str, Any]:
    """Metadatos de un perfil concreto (fallback a ps3_gh)."""
    profiles = CONSOLE_PROFILES or load_console_profiles()
    return profiles.get(profile_key, profiles.get("ps3_gh", {}))


def active_profile_header(profile: Dict[str, Any]) -> str:
    """Genera el contenido del header ActiveProfile.h para un perfil."""
    return f"""/**
 * ============================================================================
 * ACTIVE USB CONSOLE PROFILE CONFIGURATION
 * ============================================================================
 * Automatically configured by Band Controller Studio.
 * Target Profile: {profile.get('name', 'PS3 Guitar Hero')}
 * Description: {profile.get('desc', '')}
 * ============================================================================
 */

#ifndef ACTIVE_PROFILE_H
#define ACTIVE_PROFILE_H

#include "UsbProfiles.h"

#ifndef ACTIVE_CONSOLE_PROFILE
#define ACTIVE_CONSOLE_PROFILE {profile.get('enum', 'PROFILE_PS3_PS2_GH')}
#endif

#endif // ACTIVE_PROFILE_H
"""


def inject_active_profile(profile_key: str, root_dir: Optional[Path] = None) -> bool:
    """
    Escribe el perfil activo en Devices/shared/usb/ActiveProfile.h.
    (La copia historica en shared/usb/ no esta en los include paths del build
    y se elimino; Devices/shared/usb es la unica via real.)
    """
    root = Path(root_dir) if root_dir else ROOT_DIR
    profile = get_profile_info(profile_key)
    dest = root / "Devices" / "shared" / "usb" / "ActiveProfile.h"
    try:
        dest.parent.mkdir(parents=True, exist_ok=True)
        dest.write_text(active_profile_header(profile), encoding="utf-8")
        return True
    except Exception as e:
        print(f"[ConsoleProfiles] Error writing {dest}: {e}")
        return False
