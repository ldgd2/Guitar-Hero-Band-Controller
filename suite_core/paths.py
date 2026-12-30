"""Resolucion centralizada de rutas del proyecto."""
from pathlib import Path

ROOT_DIR = Path(__file__).resolve().parent.parent
DEVICES_DIR = ROOT_DIR / "Devices"
DATA_DIR = Path(__file__).resolve().parent / "data"
CONFIG_DIR = ROOT_DIR / "config"
PROJECT_ROOT = ROOT_DIR


def ensure_on_path() -> None:
    """Garantiza que la raiz del repo este en sys.path (imports de suite_core)."""
    import sys

    root = str(ROOT_DIR)
    if root not in sys.path:
        sys.path.insert(0, root)
