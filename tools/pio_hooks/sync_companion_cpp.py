"""
Hook pre-build de PlatformIO: sincroniza los .cpp companeros de los .ino.

Se ejecuta automaticamente antes de cada `pio run` (incluido `pio run -t upload`),
por lo que los .cpp generados nunca necesitan estar commiteados ni generarse
a mano desde la GUI/CLI.
"""
import os
import sys
from pathlib import Path

try:
    Import("env")  # noqa: F821  (SCons/PlatformIO)
    _proj = env.subst("$PROJECT_DIR")  # noqa: F821
    PROJECT_DIR = Path(_proj) if _proj else Path.cwd()
except Exception:
    PROJECT_DIR = Path.cwd()

if not (PROJECT_DIR / "suite_core").exists():
    # fallback: el hook vive en <root>/tools/pio_hooks/
    PROJECT_DIR = Path(os.getcwd())

if str(PROJECT_DIR) not in sys.path:
    sys.path.insert(0, str(PROJECT_DIR))

from suite_core.firmware.ino_sync import sync_companion_cpp  # noqa: E402

updated = sync_companion_cpp(PROJECT_DIR)
if updated:
    print(f"[pio-hook] {updated} archivo(s) .cpp sincronizados desde .ino")
