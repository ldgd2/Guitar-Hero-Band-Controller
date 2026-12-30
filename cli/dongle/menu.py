"""
Module Menu: Dedicated Dongle Hub Receiver
Controls USB Polling (1000Hz), RF Channel, OLED, and MicroPython deployment.
"""

from cli.utils.ui import display_menu, console, show_info, show_success, show_error
from cli.config.config_manager import ConfigManager
from rich.prompt import Prompt, IntPrompt
from pathlib import Path

def run_menu(breadcrumbs=None):
    if breadcrumbs is None:
        breadcrumbs = []
    crumbs = breadcrumbs + ["Dongle USB Hub"]

    while True:
        cfg = ConfigManager.load()
        dongle_cfg = cfg.get("dongle", {})
        radio_cfg = cfg.get("radio", {})

        rf_ch = radio_cfg.get("rf_channel", 108)
        hz = dongle_cfg.get("usb_polling_rate_hz", 1000)

        options = {
            "1": (f"📻 Canal de Radio RF (Canal {rf_ch})", "Frecuencia de 2.4GHz para evitar interferencia Wi-Fi"),
            "2": (f"⚡ Tasa de Sondeo USB ({hz} Hz)", "bInterval = 1 para latencia de 1 milisegundo"),
            "3": ("🚀 Desplegar a Raspberry Pi Pico (Drive)", "Copia boot.py y dongle.py a la unidad del Pico"),
            "4": ("📖 Ver Guía de Conexión del Dongle", "Diagrama SPI GP16-GP21, OLED I2C GP4-GP5")
        }

        sel = display_menu("DONGLE RECEPTOR DEDICADO 1:1 (RP2040)", options, crumbs)

        if sel == "0":
            break
        elif sel == "1":
            new_ch = IntPrompt.ask("Canal RF (1 a 125, default 108)", default=rf_ch)
            radio_cfg["rf_channel"] = new_ch
            cfg["radio"] = radio_cfg
            ConfigManager.save(cfg)
            show_success("Canal Guardado", f"Canal de radio actualizado a {new_ch}.")
        elif sel == "2":
            new_hz = IntPrompt.ask("Tasa de sondeo USB en Hz (ej. 1000 o 500)", default=hz)
            bInt = 1 if new_hz >= 1000 else 2
            dongle_cfg["usb_polling_rate_hz"] = new_hz
            dongle_cfg["bInterval"] = bInt
            cfg["dongle"] = dongle_cfg
            ConfigManager.save(cfg)
            show_success("Tasa USB Guardada", f"Tasa configurada a {new_hz} Hz (bInterval = {bInt}).")
        elif sel == "3":
            deploy_to_pico()
        elif sel == "4":
            show_info(
                "Conexión del Dongle RP2040",
                "• NRF24L01+: MISO=GP16, CE=GP17, SCK=GP18, MOSI=GP19, CSN=GP20, IRQ=GP21\n"
                "• OLED SSD1306: SDA=GP4, SCL=GP5\n"
                "• Botón Pair: GP15 a GND\n"
                "• LED Interno: GP25\n"
                "• Conexión USB: Micro-USB al PC (1000Hz Gamepad nativo)"
            )

def deploy_to_pico():
    """Detecta la unidad del Pico y despliega el receptor via suite_core."""
    from suite_core.compiler.flasher import deploy_dongle
    from suite_core.hardware import DeviceDetector

    console.print("\n[bold cyan]Buscando unidad de almacenamiento de Raspberry Pi Pico...[/bold cyan]")

    found_drive = DeviceDetector.detect_rp2040_drive() or DeviceDetector.detect_micropython_drive()

    if not found_drive:
        custom = Prompt.ask("No se auto-detectó. Escribe la letra de unidad (ej. E) o Enter para cancelar", default="")
        if custom:
            drive_path = Path(f"{custom.upper()}:/")
            if drive_path.exists():
                found_drive = str(drive_path)

    if not found_drive:
        show_error("No Encontrado", "No se encontró la unidad USB del Raspberry Pi Pico.")
        return

    cfg = ConfigManager.load()
    profile = cfg.get("console_profile", "ps3_gh")
    ok, msg = deploy_dongle(found_drive, profile, on_log=lambda m: console.print(f"[dim]{m}[/dim]"))
    if ok:
        show_success("Despliegue Exitoso", f"{msg}\nEl Pico se reiniciará como Dongle Receptor.")
    else:
        show_error("Error al Copiar", msg)
