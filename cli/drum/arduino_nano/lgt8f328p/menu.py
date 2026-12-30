"""
Sub-submodule Menu: Drum > Arduino Nano > LGT8F328P (32MHz)
"""

from cli.utils.ui import display_menu, console, show_success
from cli.config.config_manager import ConfigManager
from cli.compiler.engine import CompilerEngine
from cli.utils.port_detector import get_serial_ports
from rich.prompt import Prompt, IntPrompt

def run_menu(breadcrumbs=None):
    if breadcrumbs is None:
        breadcrumbs = []
    crumbs = breadcrumbs + ["LGT8F328P (32MHz)"]

    while True:
        cfg = ConfigManager.load()
        drum_cfg = cfg.get("drum", {})
        scale = drum_cfg.get("lgt8f_12bit_scale", 4)

        options = {
            "1": ("Compilar Firmware LGT8F328P", "Compila drum_nano_lgt8f328p.ino a 32MHz"),
            "2": ("Compilar y Flashear a Nano", "Detecta puertos COM y sube el firmware"),
            "3": (f"Configurar Escala ADC 12-bit (x{scale})", "Multiplicador de resolución ADC (4096 niveles)"),
            "4": ("Auto-Configurar Entorno y Librerías", "Descarga dependencias necesarias para LGT8F")
        }

        sel = display_menu("BATERÍA - ARDUINO NANO LGT8F328P (32MHz / 12-bit ADC)", options, crumbs)

        if sel == "0":
            break
        elif sel == "1":
            CompilerEngine.compile_target("drum_nano_lgt8f")
        elif sel == "2":
            ports = get_serial_ports()
            port = None
            if ports:
                console.print("\n[bold cyan]Puertos COM detectados:[/bold cyan]")
                for i, p in enumerate(ports):
                    console.print(f"  {i+1}. [bold green]{p['port']}[/bold green] - {p['description']}")
                choice = Prompt.ask("Selecciona número de puerto", default="1")
                if choice.isdigit() and 1 <= int(choice) <= len(ports):
                    port = ports[int(choice) - 1]["port"]
            CompilerEngine.compile_target("drum_nano_lgt8f", port=port)
        elif sel == "3":
            new_scale = IntPrompt.ask("Ingresa factor de escala (ej. 4 para 12-bit)", default=scale)
            drum_cfg["lgt8f_12bit_scale"] = new_scale
            cfg["drum"] = drum_cfg
            ConfigManager.save(cfg)
            show_success("Configuración Guardada", f"Escala de resolución ajustada a x{new_scale}.")
        elif sel == "4":
            CompilerEngine.setup_full_environment()
