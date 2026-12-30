"""
Protocolo serial del firmware.
Parsea telemetria en tiempo real (hits, botones, ejes, logs) y serializa
comandos de control (calibracion, guardado EEPROM).
"""

import json
from typing import Callable, Dict, List


class SerialProtocol:
    def __init__(self):
        self.in_dev_mode = False
        self.callbacks: Dict[str, List[Callable]] = {
            "hit": [],
            "button": [],
            "axis": [],
            "config": [],
            "log": [],
            "connection": [],
        }

    def on(self, event_name: str, callback: Callable):
        if event_name in self.callbacks:
            self.callbacks[event_name].append(callback)

    def emit(self, event_name: str, *args):
        for cb in self.callbacks.get(event_name, []):
            try:
                cb(*args)
            except Exception:
                pass

    def build_command(self, cmd: str, *args) -> bytes:
        if args:
            payload = f"CMD:{cmd}:" + ":".join(str(a) for a in args) + "\n"
        else:
            payload = f"CMD:{cmd}\n"
        return payload.encode("utf-8")

    def parse_line(self, line: str):
        line = line.strip()
        if not line:
            return

        if line.startswith("HIT:"):
            parts = line.split(":")
            if len(parts) >= 4:
                try:
                    self.emit("hit", int(parts[1]), int(parts[2]), int(parts[3]))
                except ValueError:
                    pass
        elif line.startswith("BTN:"):
            parts = line.split(":")
            if len(parts) >= 3:
                self.emit("button", parts[1], parts[2] in ("1", "HIGH", "TRUE", "true"))
        elif line.startswith("AXIS:"):
            parts = line.split(":")
            if len(parts) >= 3:
                try:
                    self.emit("axis", parts[1], int(parts[2]))
                except ValueError:
                    pass
        elif line.startswith("CFG:"):
            try:
                self.emit("config", json.loads(line[4:]))
            except Exception:
                pass
        elif line.startswith("LOG:"):
            self.emit("log", line[4:])
        elif line == "DEV_MODE:OK":
            self.in_dev_mode = True
            self.emit("log", "Modo Calibración Activado en Hardware")
        elif line == "DEV_MODE:EXIT":
            self.in_dev_mode = False
            self.emit("log", "Modo Calibración Desactivado (Modo Gamepad)")
        else:
            self.emit("log", f"SERIAL: {line}")
