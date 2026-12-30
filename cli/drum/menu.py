"""
Parent Module Menu: Drum Kit Controller
Provides Pad Calibration, Anti-Ghosting settings, and access to all MCU submodules.
"""

from cli.utils.ui import display_menu, console, show_info, show_success
from cli.config.config_manager import ConfigManager
from cli.drum.arduino_nano import menu as nano_menu
from cli.drum.arduino_promicro import menu as promicro_menu
from cli.drum.rp2040 import menu as rp2040_menu
from rich.table import Table
from rich.prompt import Prompt, IntPrompt, Confirm

def run_menu(breadcrumbs=None):
    if breadcrumbs is None:
        breadcrumbs = []
    crumbs = breadcrumbs + ["Batería"]

    while True:
        cfg = ConfigManager.load()
        drum_cfg = cfg.get("drum", {})
        anti_ghosting = "[green]Activada[/green]" if drum_cfg.get("anti_ghosting_double_read", True) else "[red]Desactivada[/red]"

        options = {
            "1": ("🎛️ Calibración de Pads y Umbrales", "Ajustar sensibilidad de Caja, Toms, Platillo y Bombo"),
            "2": (f"🛡️ Anti-Ghosting y Filtros MUX ({anti_ghosting})", "Configurar doble lectura y resistencia de sangrado SIG"),
            "3": ("⚡ Submódulo: Arduino Nano", "LGT8F328P (32MHz) y ATmega328P clásicos"),
            "4": ("🔌 Submódulo: Arduino Pro Micro", "ATmega32U4 (Modos USB y Wireless)"),
            "5": ("🍓 Submódulo: Raspberry Pi Pico (RP2040)", "RP2040 (Modos USB 1000Hz y Wireless)")
        }

        sel = display_menu("MÓDULO DE BATERÍA (DRUM KIT)", options, crumbs)

        if sel == "0":
            break
        elif sel == "1":
            menu_calibrate_pads(crumbs)
        elif sel == "2":
            menu_anti_ghosting(crumbs)
        elif sel == "3":
            nano_menu.run_menu(crumbs)
        elif sel == "4":
            promicro_menu.run_menu(crumbs)
        elif sel == "5":
            rp2040_menu.run_menu(crumbs)

def menu_calibrate_pads(breadcrumbs):
    crumbs = breadcrumbs + ["Calibración de Pads"]
    cfg = ConfigManager.load()
    pads = cfg.get("drum", {}).get("pads", {})

    table = Table(title="[bold yellow]Perfil Actual de Sensibilidad de Pads[/bold yellow]", header_style="bold blue")
    table.add_column("Pad", style="bold white", width=12)
    table.add_column("Umbral Mín (Ruido)", justify="center", style="green")
    table.add_column("Umbral Máx (Saturación)", justify="center", style="cyan")
    table.add_column("Retrigger Cooldown", justify="center", style="yellow")

    for pad_name, p_data in pads.items():
        table.add_row(
            pad_name.upper(),
            str(p_data.get("min_thresh", 45)),
            str(p_data.get("max_thresh", 900)),
            f"{p_data.get('retrigger_ms', 12)} ms"
        )
    console.print(table)
    console.print("")

    options = {
        "1": ("Modificar Umbrales de un Pad", "Cambiar sensibilidad mínima, máxima o retrigger de un pad"),
        "2": ("Restaurar Perfil Competitivo por Defecto", "Valores calibrados anti-crosstalk de fábrica")
    }

    sel = display_menu("GESTIÓN DE CALIBRACIÓN", options, crumbs)
    if sel == "1":
        pad_choices = list(pads.keys())
        console.print(f"Pads disponibles: {', '.join(pad_choices)}")
        chosen = Prompt.ask("Escribe el nombre del pad a editar", choices=pad_choices, default="snare")
        curr = pads[chosen]
        new_min = IntPrompt.ask(f"Umbral Mínimo (Ruido mecánico)", default=curr.get("min_thresh", 45))
        new_max = IntPrompt.ask(f"Umbral Máximo (100% velocidad)", default=curr.get("max_thresh", 900))
        new_ret = IntPrompt.ask(f"Retrigger Cooldown (ms)", default=curr.get("retrigger_ms", 12))

        pads[chosen] = {"min_thresh": new_min, "max_thresh": new_max, "retrigger_ms": new_ret}
        cfg["drum"]["pads"] = pads
        ConfigManager.save(cfg)
        show_success("Calibración Actualizada", f"Pad {chosen.upper()} guardado y sincronizado en firmware.")
    elif sel == "2":
        from cli.config.config_manager import DEFAULT_CONFIG
        cfg["drum"]["pads"] = DEFAULT_CONFIG["drum"]["pads"].copy()
        ConfigManager.save(cfg)
        show_success("Restaurado", "Perfiles de pads restaurados a los valores óptimos.")

def menu_anti_ghosting(breadcrumbs):
    crumbs = breadcrumbs + ["Anti-Ghosting"]
    cfg = ConfigManager.load()
    drum_cfg = cfg.get("drum", {})

    current_dummy = drum_cfg.get("anti_ghosting_double_read", True)
    console.print(f"\n[bold cyan]Estado actual de Doble Lectura (Dummy Read):[/bold cyan] {'Activada' if current_dummy else 'Desactivada'}")
    console.print(f"[bold cyan]Resistencia Bleed Pull-down recomendada en SIG:[/bold cyan] {drum_cfg.get('sig_bleed_resistor_kohm', 100)} kΩ\n")

    options = {
        "1": ("Alternar Doble Lectura (Dummy Read)", "Activa/Desactiva el descarte de la primera muestra ADC"),
        "2": ("Ajustar Resistencia Bleed (kΩ)", "Valor de la resistencia pull-down instalada en SIG"),
        "3": ("Ver Explicación del Fenómeno de Ghosting", "Causa física en transistores CMOS y circuito Sample & Hold")
    }

    sel = display_menu("CONFIGURACIÓN ANTI-GHOSTING", options, crumbs)
    if sel == "1":
        drum_cfg["anti_ghosting_double_read"] = not current_dummy
        cfg["drum"] = drum_cfg
        ConfigManager.save(cfg)
        show_success("Anti-Ghosting", f"Doble lectura {'activada' if not current_dummy else 'desactivada'}.")
    elif sel == "2":
        new_r = IntPrompt.ask("Valor de resistencia en kΩ", default=drum_cfg.get("sig_bleed_resistor_kohm", 100))
        drum_cfg["sig_bleed_resistor_kohm"] = new_r
        cfg["drum"] = drum_cfg
        ConfigManager.save(cfg)
        show_success("Guardado", f"Resistencia de sangrado registrada: {new_r} kΩ.")
    elif sel == "3":
        show_info(
            "Teoría del Ghosting",
            "1. Causa: La capacitancia interna del MUX (5-15pF) y del condensador Sample & Hold\n"
            "   del ADC retienen carga tras un golpe fuerte.\n"
            "2. Solución Hardware: Resistencia de 100kΩ de SIG a GND para drenar la carga en ~2µs.\n"
            "3. Solución Software: Realizar un analogRead() de descarte tras conmutar de canal."
        )
