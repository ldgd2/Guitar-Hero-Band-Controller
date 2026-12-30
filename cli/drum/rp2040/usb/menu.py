"""
Sub-submodule Menu: Drum > RP2040 > USB Directo 1000Hz
"""

from cli.utils.ui import display_menu, console, show_success
from cli.compiler.engine import CompilerEngine
from cli.config.config_manager import ConfigManager
from cli.utils.port_detector import get_serial_ports
from rich.prompt import Prompt, IntPrompt

def run_menu(breadcrumbs=None):
    if breadcrumbs is None:
        breadcrumbs = []
    crumbs = breadcrumbs + ["USB Directo 1000Hz"]

    while True:
        cfg = ConfigManager.load()
        dongle_cfg = cfg.get("dongle", {})
        hz = dongle_cfg.get("usb_polling_rate_hz", 1000)

        options = {
            "1": ("Compilar Firmware RP2040 USB", "Compila drum_pico_usb.ino (TinyUSB 1000Hz)"),
            "2": ("Compilar y Flashear a Raspberry Pi Pico", "Flashea vía COM o modo BOOTSEL"),
            "3": (f"Ajustar Tasa de Sondeo USB ({hz} Hz)", "Configurar 1000Hz (1ms) o 500Hz (2ms)"),
            "4": ("Auto-Configurar Entorno RP2040", "Instala dependencias y toolchain de RP2040")
        }

        sel = display_menu("BATERÍA - RASPBERRY PI PICO (USB DIRECTO 1000Hz)", options, crumbs)

        if sel == "0":
            break
        elif sel == "1":
            CompilerEngine.compile_target("drum_pico_usb")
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
            CompilerEngine.compile_target("drum_pico_usb", port=port)
        elif sel == "3":
            new_hz = IntPrompt.ask("Tasa de sondeo en Hz (ej. 1000 o 500)", default=hz)
            bInt = 1 if new_hz >= 1000 else 2
            dongle_cfg["usb_polling_rate_hz"] = new_hz
            dongle_cfg["bInterval"] = bInt
            cfg["dongle"] = dongle_cfg
            ConfigManager.save(cfg)
            show_success("Tasa USB", f"Tasa configurada a {new_hz} Hz (bInterval = {bInt}).")
        elif sel == "4":
            CompilerEngine.setup_full_environment()
