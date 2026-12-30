"""
Worker de comunicacion serial asincrono.
Gestiona conexion/desconexion de puerto COM, cola de escritura y lectura
de lineas en tiempo real.
"""

import time
import serial
import threading
from typing import Optional

from suite_core.hardware.protocol import SerialProtocol


class SerialWorker(threading.Thread):
    def __init__(self, protocol: SerialProtocol):
        super().__init__(daemon=True)
        self.protocol = protocol
        self.port: str = ""
        self.baudrate: int = 115200
        self.serial_conn: Optional[serial.Serial] = None
        self.running = False
        self.lock = threading.Lock()
        self.write_queue = []

    def connect_port(self, port: str, baudrate: int = 115200):
        with self.lock:
            self.port = port
            self.baudrate = baudrate
        if not self.is_alive():
            self.running = True
            self.start()

    def disconnect_port(self):
        self.running = False
        if self.serial_conn and self.serial_conn.is_open:
            try:
                if self.protocol.in_dev_mode:
                    self.serial_conn.write(b"CMD:DEV_EXIT\n")
                    self.serial_conn.flush()
                self.serial_conn.close()
            except Exception:
                pass
        self.protocol.emit("connection", False, "Desconectado")

    def send_command(self, cmd: str, *args):
        self.write_queue.append(self.protocol.build_command(cmd, *args))

    def run(self):
        try:
            self.serial_conn = serial.Serial(self.port, self.baudrate, timeout=0.1)
            time.sleep(0.3)
            self.protocol.emit("connection", True, f"Conectado a {self.port} @ {self.baudrate} bps")
        except Exception as e:
            self.protocol.emit("connection", False, f"Error al abrir {self.port}: {e}")
            self.running = False
            return

        while self.running and self.serial_conn and self.serial_conn.is_open:
            with self.lock:
                while self.write_queue:
                    packet = self.write_queue.pop(0)
                    try:
                        self.serial_conn.write(packet)
                        self.serial_conn.flush()
                    except Exception as e:
                        self.protocol.emit("log", f"Error al enviar datos: {e}")

            try:
                if self.serial_conn.in_waiting > 0:
                    raw = self.serial_conn.readline()
                    line = raw.decode("utf-8", errors="ignore")
                    if line:
                        self.protocol.parse_line(line)
                else:
                    time.sleep(0.002)
            except Exception as e:
                self.protocol.emit("log", f"Error de lectura serial: {e}")
                break

        if self.serial_conn and self.serial_conn.is_open:
            try:
                self.serial_conn.close()
            except Exception:
                pass
        self.protocol.emit("connection", False, "Conexión finalizada")
