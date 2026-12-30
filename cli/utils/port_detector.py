"""
Port Detector Utility (CLI) - shim de compatibilidad.
La implementacion canonica vive en suite_core.hardware.DeviceDetector.
"""

from suite_core.hardware import DeviceDetector


def get_serial_ports():
    """
    Returns list of dictionaries containing available COM ports.
    [{"port": "COM3", "description": "...", ...}, ...]
    """
    try:
        return DeviceDetector.get_serial_ports()
    except Exception:
        return []
