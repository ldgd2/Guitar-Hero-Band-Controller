"""
Compilador - orquestacion de builds PlatformIO, flasheo y toolchain.
Dominio compartido entre la GUI (gui/) y el CLI (cli/).
"""

from suite_core.compiler.engine import (
    compute_build_flags,
    detect_backends,
    execute_build,
    pio_command,
    sync_companion_cpp,
)
from suite_core.compiler.flasher import (
    deploy_dongle,
    flash_avr_serial,
    flash_firmware,
    flash_rp2040_uf2,
)
from suite_core.compiler.toolchain import (
    CPP_DEPENDENCY_PACKAGES,
    ToolchainInstallerWorker,
)
from suite_core.compiler.worker import CompilerWorker
from suite_core.compiler.maintenance import clear_build_cache

__all__ = [
    "compute_build_flags",
    "detect_backends",
    "execute_build",
    "pio_command",
    "sync_companion_cpp",
    "deploy_dongle",
    "flash_avr_serial",
    "flash_firmware",
    "flash_rp2040_uf2",
    "CPP_DEPENDENCY_PACKAGES",
    "ToolchainInstallerWorker",
    "CompilerWorker",
    "clear_build_cache",
]
