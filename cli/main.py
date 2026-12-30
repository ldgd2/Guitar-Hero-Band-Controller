#!/usr/bin/env python3


import sys
from pathlib import Path

# Ensure workspace root is in python path
ROOT_DIR = Path(__file__).resolve().parent.parent
if str(ROOT_DIR) not in sys.path:
    sys.path.insert(0, str(ROOT_DIR))

from cli.utils.ui import display_menu, console, show_info, show_success
from cli.config.config_manager import ConfigManager
from cli.drum import menu as drum_menu
from cli.strings import menu as strings_menu
from cli.dongle import menu as dongle_menu
from cli.compiler import menu as compiler_menu
from rich.prompt import IntPrompt

def main():
    # Make sure default config is initialized and synced
    cfg = ConfigManager.load()
    ConfigManager.sync_header(cfg)

    breadcrumbs = ["Inicio"]

    while True:
        cfg = ConfigManager.load()
        radio_cfg = cfg.get("radio", {})
        rf_ch = radio_cfg.get("rf_channel", 108)
        auto_ack = "[red]OFF (Zero Lag)[/red]" if not radio_cfg.get("auto_ack_gameplay", False) else "[green]ON[/green]"

        options = {
            "1": ("🥁 Batería (Drum Kit)", "Calibración de pads, filtros MUX, Nano (LGT8F/AVR), Pro Micro, RP2040"),
            "2": ("🎸 Guitarra y Bajo (Strings)", "Trastes, Whammy, antirrebote, Nano (LGT8F/AVR), Pro Micro, RP2040"),
            "3": ("📡 Dongle USB Receptor", "Configuración de canal, USB 1000Hz, OLED y despliegue al Pico"),
            "4": ("🛠️ Compilador y Flasher Multi-MCU", "Compilar targets individuales, verificar código y escanear COM"),
            "5": (f"📻 Ajustes Globales de Radio (Ch {rf_ch} | No-ACK: {auto_ack})", "Canal de radio, intervalo de ráfagas y modo No-ACK")
        }

        sel = display_menu("PANEL DE CONTROL PRINCIPAL", options, breadcrumbs, show_back=True, back_label="Salir del CLI")

        if sel == "0":
            console.print("\n[bold cyan]¡Rock on! Saliendo del Guitar Hero Band CLI.[/bold cyan]\n")
            break
        elif sel == "1":
            drum_menu.run_menu(breadcrumbs)
        elif sel == "2":
            strings_menu.run_menu(breadcrumbs)
        elif sel == "3":
            dongle_menu.run_menu(breadcrumbs)
        elif sel == "4":
            compiler_menu.run_menu(breadcrumbs)
        elif sel == "5":
            menu_global_radio(breadcrumbs)

def menu_global_radio(breadcrumbs):
    crumbs = breadcrumbs + ["Ajustes de Radio"]
    cfg = ConfigManager.load()
    radio_cfg = cfg.get("radio", {})

    rf_ch = radio_cfg.get("rf_channel", 108)
    auto_ack = radio_cfg.get("auto_ack_gameplay", False)
    interval = radio_cfg.get("tx_interval_us", 2000)

    options = {
        "1": (f"Canal RF de la Banda ({rf_ch})", "Canal 2.4GHz común a todos los instrumentos y dongles"),
        "2": (f"Modo No-ACK Streaming ({'Desactivado (Zero Lag)' if not auto_ack else 'Activado'})", "Omite confirmaciones para latencia ultra-baja en juego"),
        "3": (f"Intervalo de Transmisión ({interval} µs)", "Frecuencia de ráfagas (2000µs = 500Hz, 1000µs = 1000Hz)")
    }

    sel = display_menu("CONFIGURACIÓN GLOBAL DE RADIO", options, crumbs)
    if sel == "1":
        new_ch = IntPrompt.ask("Canal RF (1-125)", default=rf_ch)
        radio_cfg["rf_channel"] = new_ch
        cfg["radio"] = radio_cfg
        ConfigManager.save(cfg)
        show_success("Canal Guardado", f"Canal de banda establecido en {new_ch}.")
    elif sel == "2":
        radio_cfg["auto_ack_gameplay"] = not auto_ack
        cfg["radio"] = radio_cfg
        ConfigManager.save(cfg)
        show_success("Streaming RF", f"Modo Auto-ACK {'activado' if not auto_ack else 'desactivado (Streaming Zero Lag)'}.")
    elif sel == "3":
        new_int = IntPrompt.ask("Intervalo de transmisión en microsegundos", default=interval)
        radio_cfg["tx_interval_us"] = new_int
        cfg["radio"] = radio_cfg
        ConfigManager.save(cfg)
        show_success("Intervalo Guardado", f"Intervalo establecido en {new_int} µs ({1000000 // new_int} Hz).")

if __name__ == "__main__":
    main()
