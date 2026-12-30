"""
Config Manager (CLI) - shim de compatibilidad.
La implementacion canonica vive en suite_core.config.ConfigManager.
"""

from suite_core.config import CONFIG_FILE, DEFAULT_CONFIG, ConfigManager, HEADER_FILE

__all__ = ["CONFIG_FILE", "DEFAULT_CONFIG", "ConfigManager", "HEADER_FILE"]
