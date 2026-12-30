"""
Sincronizacion .ino -> .cpp companero.

PlatformIO (con src_dir=.) no genera el .cpp derivado del .ino en rutas
anidadas, por lo que cada sketch necesita un .cpp hermano con
`#include <Arduino.h>` para compilar. El .ino sigue siendo la fuente canonica
editable (IDE-friendly); el .cpp es un artefacto generado, gitignored y
regenerado por tools/pio_hooks/sync_companion_cpp.py en cada build.
"""
from pathlib import Path
from typing import Optional

ARDUINO_INCLUDE = "#include <Arduino.h>"


def companion_cpp_text(ino_text: str) -> str:
    """Contenido esperado del .cpp companero."""
    if ARDUINO_INCLUDE in ino_text:
        return ino_text
    return ARDUINO_INCLUDE + "\n" + ino_text


def sync_companion_cpp(root_dir: Path, devices_dir: Optional[Path] = None) -> int:
    """
    Genera/actualiza los .cpp companeros de cada .ino bajo Devices/.
    Solo escribe cuando el contenido difiere (evita rebuilds innecesarios).
    Retorna el numero de archivos actualizados.
    """
    base = devices_dir or (Path(root_dir) / "Devices")
    if not base.exists():
        return 0

    updated = 0
    for ino in base.rglob("*.ino"):
        cpp = ino.with_suffix(".cpp")
        try:
            ino_text = ino.read_text(encoding="utf-8")
            desired = companion_cpp_text(ino_text)
            if not cpp.exists() or cpp.read_text(encoding="utf-8") != desired:
                cpp.write_text(desired, encoding="utf-8")
                updated += 1
        except Exception:
            continue
    return updated
