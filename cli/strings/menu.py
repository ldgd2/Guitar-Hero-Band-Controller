"""
Parent Module Menu: Strings (Guitar / Bass Controller)
Provides Fret, Strum, Whammy calibration and access to all MCU submodules.
"""

from cli.utils.ui import display_menu, console, show_info, show_success
from cli.config.config_manager import ConfigManager
from cli.strings.arduino_nano import menu as nano_menu
from cli.strings.arduino_promicro import menu as promicro_menu
from cli.strings.rp2040 import menu as rp2040_menu
from rich.prompt import Prompt, IntPrompt

def run_menu(breadcrumbs=None):
    if breadcrumbs is None:
        breadcrumbs = []
    crumbs = breadcrumbs + ["Guitarra / Bajo"]

    while True:
        cfg = ConfigManager.load()
        strings_cfg = cfg.get("strings", {})
        inst = strings_cfg.get("default_instrument", "INST_GUITAR")
        inst_label = "[green]Guitarra[/green]" if inst == "INST_GUITAR" else "[cyan]Bajo[/cyan]"

        options = {
            "1": (f"🎸 Tipo de Instrumento ({inst_label})", "Alternar entre Guitarra y Bajo"),
            "2": ("🎛️ Calibración de Whammy y Debounce", "Zona muerta de palanca y filtros antirrebote de rasgueo"),
            "3": ("⚡ Submódulo: Arduino Nano", "LGT8F328P (32MHz) y ATmega328P clásicos"),
            "4": ("🔌 Submódulo: Arduino Pro Micro", "ATmega32U4 (Modos USB y Wireless)"),
            "5": ("🍓 Submódulo: Raspberry Pi Pico (RP2040)", "RP2040 (Modos USB 1000Hz y Wireless)")
        }

        sel = display_menu("MÓDULO DE GUITARRA Y BAJO (STRINGS)", options, crumbs)

        if sel == "0":
            break
        elif sel == "1":
            new_inst = "INST_BASS" if inst == "INST_GUITAR" else "INST_GUITAR"
            strings_cfg["default_instrument"] = new_inst
            cfg["strings"] = strings_cfg
            ConfigManager.save(cfg)
            show_success("Instrumento Cambiado", f"Instrumento configurado como: {'Guitarra' if new_inst == 'INST_GUITAR' else 'Bajo'}.")
        elif sel == "2":
            menu_calibrate_strings(crumbs)
        elif sel == "3":
            nano_menu.run_menu(crumbs)
        elif sel == "4":
            promicro_menu.run_menu(crumbs)
        elif sel == "5":
            rp2040_menu.run_menu(crumbs)

def menu_calibrate_strings(breadcrumbs):
    crumbs = breadcrumbs + ["Calibración"]
    cfg = ConfigManager.load()
    strings_cfg = cfg.get("strings", {})

    strum_db = strings_cfg.get("strum_debounce_ms", 15)
    fret_db = strings_cfg.get("fret_debounce_ms", 5)
    deadzone = strings_cfg.get("whammy_deadzone", 10)

    console.print(f"\n[bold cyan]Configuración actual de debouncing:[/bold cyan]")
    console.print(f"  • Antirrebote de Rasgueo (Strum): [bold green]{strum_db} ms[/bold green]")
    console.print(f"  • Antirrebote de Trastes (Frets): [bold green]{fret_db} ms[/bold green]")
    console.print(f"  • Zona muerta de Whammy: [bold green]{deadzone} unidades[/bold green]\n")

    options = {
        "1": ("Ajustar Antirrebote de Strum (ms)", "Evita dobles rasgueos en microswitches sensibles"),
        "2": ("Ajustar Antirrebote de Trastes (ms)", "Tiempo de estabilidad para botones mecánicos de traste"),
        "3": ("Ajustar Zona Muerta de Whammy", "Filtro de reposo para la palanca de pitch bend")
    }

    sel = display_menu("CALIBRACIÓN DE STRINGS", options, crumbs)
    if sel == "1":
        new_val = IntPrompt.ask("Tiempo de antirrebote para Strum (ms)", default=strum_db)
        strings_cfg["strum_debounce_ms"] = new_val
        cfg["strings"] = strings_cfg
        ConfigManager.save(cfg)
        show_success("Guardado", f"Antirrebote de Strum: {new_val} ms.")
    elif sel == "2":
        new_val = IntPrompt.ask("Tiempo de antirrebote para Trastes (ms)", default=fret_db)
        strings_cfg["fret_debounce_ms"] = new_val
        cfg["strings"] = strings_cfg
        ConfigManager.save(cfg)
        show_success("Guardado", f"Antirrebote de Trastes: {new_val} ms.")
    elif sel == "3":
        new_val = IntPrompt.ask("Zona muerta de Whammy (0 a 30)", default=deadzone)
        strings_cfg["whammy_deadzone"] = new_val
        cfg["strings"] = strings_cfg
        ConfigManager.save(cfg)
        show_success("Guardado", f"Zona muerta de Whammy: {new_val}.")
