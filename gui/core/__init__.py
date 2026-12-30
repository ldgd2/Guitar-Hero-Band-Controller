"""
GUI Core - puente entre el frontend (pywebview/JS) y suite_core.

La logica de dominio (compilacion, hardware, perfiles, configuracion) vive en
`suite_core/`; este paquete solo adapta esas operaciones a la API expuesta
al frontend.
"""

from suite_core.compiler import (
    CPP_DEPENDENCY_PACKAGES,
    CompilerWorker,
    ToolchainInstallerWorker,
    clear_build_cache,
    deploy_dongle,
    flash_firmware,
)
from suite_core.hardware import DeviceDetector, SerialProtocol, SerialWorker
from suite_core.profiles import get_console_profiles_list
from suite_core.targets import get_target_metadata, resolve_target_env

__all__ = [
    "CPP_DEPENDENCY_PACKAGES",
    "CompilerWorker",
    "ToolchainInstallerWorker",
    "clear_build_cache",
    "deploy_dongle",
    "flash_firmware",
    "DeviceDetector",
    "SerialProtocol",
    "SerialWorker",
    "get_console_profiles_list",
    "get_target_metadata",
    "resolve_target_env",
]
