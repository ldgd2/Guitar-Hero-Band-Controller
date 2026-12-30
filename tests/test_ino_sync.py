"""Tests de la sincronizacion .ino -> .cpp companero."""
from pathlib import Path

from suite_core.firmware.ino_sync import companion_cpp_text, sync_companion_cpp


def make_sketch(root: Path, rel: str, content: str) -> Path:
    ino = root / "Devices" / rel
    ino.parent.mkdir(parents=True, exist_ok=True)
    ino.write_text(content, encoding="utf-8")
    return ino


def test_generates_cpp_with_arduino_include(tmp_path):
    make_sketch(tmp_path, "Dev/Board/sketch.ino", "void setup() {}\nvoid loop() {}\n")
    updated = sync_companion_cpp(tmp_path)
    assert updated == 1
    cpp = tmp_path / "Devices" / "Dev" / "Board" / "sketch.cpp"
    assert cpp.exists()
    text = cpp.read_text(encoding="utf-8")
    assert text.startswith("#include <Arduino.h>")
    assert "void setup()" in text


def test_idempotent_no_rewrite(tmp_path):
    ino = make_sketch(tmp_path, "Dev/sketch.ino", "#include <Arduino.h>\nvoid setup() {}\n")
    assert sync_companion_cpp(tmp_path) == 1
    assert sync_companion_cpp(tmp_path) == 0


def test_updates_when_ino_changes(tmp_path):
    ino = make_sketch(tmp_path, "Dev/sketch.ino", "void setup() {}\n")
    sync_companion_cpp(tmp_path)
    ino.write_text("void setup() { v2(); }\n", encoding="utf-8")
    assert sync_companion_cpp(tmp_path) == 1
    assert "v2" in (tmp_path / "Devices" / "Dev" / "sketch.cpp").read_text(encoding="utf-8")


def test_companion_cpp_text_helper():
    assert companion_cpp_text("x") == "#include <Arduino.h>\nx"
    assert companion_cpp_text("#include <Arduino.h>\nx") == "#include <Arduino.h>\nx"


def test_missing_devices_dir(tmp_path):
    assert sync_companion_cpp(tmp_path) == 0
