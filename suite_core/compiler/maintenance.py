"""
Mantenimiento del proyecto: limpieza de caches de compilacion.
"""

import shutil
from pathlib import Path
from typing import Callable, Optional, Tuple

from suite_core.paths import ROOT_DIR


def clear_build_cache(
    root_dir: Optional[Path] = None,
    on_log: Optional[Callable[[str], None]] = None,
) -> Tuple[bool, str]:
    """Elimina .pio/build (artefactos de compilacion PlatformIO)."""
    root = Path(root_dir) if root_dir else ROOT_DIR
    build_dir = root / ".pio" / "build"

    def log(msg: str):
        if on_log:
            try:
                on_log(msg)
            except Exception:
                pass

    if not build_dir.exists():
        msg = "La caché de compilación ya se encuentra limpia."
        log(msg)
        return True, msg

    try:
        shutil.rmtree(build_dir)
        msg = "Caché de compilación eliminado correctamente (.pio/build)."
        log(msg)
        return True, msg
    except Exception as e:
        msg = f"Error al limpiar caché: {e}"
        log(msg)
        return False, msg
