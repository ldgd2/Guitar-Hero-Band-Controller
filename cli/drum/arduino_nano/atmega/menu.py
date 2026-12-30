"""
Sub-submodule Menu: Drum > Arduino Nano > ATmega328PB-ATmega32U4 (16MHz)
"""

from cli.utils.ui import display_menu, console
from cli.compiler.engine import CompilerEngine
from cli.utils.port_detector import get_serial_ports
from rich.prompt import Prompt

def run_menu(breadcrumbs=None):
    if breadcrumbs is None:
        breadcrumbs = []
    crumbs = breadcrumbs + ["ATmega328PB/32U4 (16MHz)"]

    while True:
        options = {
            "1": ("Compilar Firmware ATmega (16MHz)", "Compila drum_nano_atmega.ino para Nano tradicional"),
            "2": ("Compilar y Flashear (Bootloader Estándar)", "Flashea a 115200 baud"),
            "3": ("Compilar y Flashear (Old Bootloader CH340)", "Flashea a 57600 baud para clones clásicos"),
            "4": ("Descargar e Instalar Librería RF24", "Descarga dependencias necesarias automáticamente")
        }

        sel = display_menu("BATERÍA - ARDUINO NANO ATMEGA (16MHz / 10-bit ADC)", options, crumbs)

        if sel == "0":
            break
        elif sel == "1":
            CompilerEngine.compile_target("drum_nano_atmega")
        elif sel in ("2", "3"):
            ports = get_serial_ports()
            port = None
            if ports:
                console.print("\n[bold cyan]Puertos COM detectados:[/bold cyan]")
                for i, p in enumerate(ports):
                    console.print(f"  {i+1}. [bold green]{p['port']}[/bold green] - {p['description']}")
                choice = Prompt.ask("Selecciona número de puerto", default="1")
                if choice.isdigit() and 1 <= int(choice) <= len(ports):
                    port = ports[int(choice) - 1]["port"]
            CompilerEngine.compile_target("drum_nano_atmega", port=port)
        elif sel == "4":
            CompilerEngine.setup_full_environment()
