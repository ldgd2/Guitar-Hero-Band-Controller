"""
Hardware - descubrimiento de dispositivos USB/COM y comunicacion serial.
"""

from suite_core.hardware.detector import DeviceDetector, KNOWN_DEVICES
from suite_core.hardware.protocol import SerialProtocol
from suite_core.hardware.worker import SerialWorker

__all__ = [
    "DeviceDetector",
    "KNOWN_DEVICES",
    "SerialProtocol",
    "SerialWorker",
]
