"""
Sub-submodule Menu: Drum > Arduino Pro Micro > USB Directo
"""

from cli.utils.ui import display_menu, console, show_info, show_success
from cli.compiler.engine import CompilerEngine
from cli.utils.port_detector import get_serial_ports
from rich.prompt import Prompt

def run_menu(breadcrumbs=None):
    if breadcrumbs is None:
        breadcrumbs = []
    crumbs = breadcrumbs + ["USB Directo"]

    while True:
        options = {
            "1": ("Compilar Firmware USB", "Compila drum_promicro_usb.ino"),
            "2": ("Compilar y Flashear a Pro Micro", "Detecta puertos COM disponibles y sube el firmware"),
            "3": ("Descargar e Instalar Librería HID-Project", "Descarga automáticamente las dependencias USB HID")
        }

        sel = display_menu("BATERÍA - PRO MICRO (MODO CABLE DIRECTO USB)", options, crumbs)

        if sel == "0":
            break
        elif sel == "1":
            CompilerEngine.compile_target("drum_promicro_usb")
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
            CompilerEngine.compile_target("drum_promicro_usb", port=port)
        elif sel == "3":
            CompilerEngine.setup_full_environment()
