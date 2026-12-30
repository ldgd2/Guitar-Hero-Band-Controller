"""
Compiler Hub Menu
Interactive menu for compilation, flashing, and toolchain management.
"""

from cli.utils.ui import display_menu, console, show_info, show_success, show_error
from cli.utils.port_detector import get_serial_ports
from cli.compiler.engine import CompilerEngine, TARGETS
from rich.prompt import Prompt

def run_menu(breadcrumbs=None):
    if breadcrumbs is None:
        breadcrumbs = []
    crumbs = breadcrumbs + ["Compilador y Flasher"]

    while True:
        backends = CompilerEngine.detect_backends()
        pio_status = "[green]Instalado[/green]" if backends["platformio"] else "[yellow]No instalado[/yellow]"
        acli_status = "[green]Instalado[/green]" if backends["arduino_cli"] else "[yellow]No instalado[/yellow]"

        options = {
            "1": ("Compilar Target Individual", "Elige instrumento, microcontrolador y modo para compilar"),
            "2": ("Verificar Todos los Firmwares", "Chequeo estático y validación de las 12 variantes de firmware"),
            "3": ("Escanear Puertos COM", "Detectar placas Arduino / RP2040 conectadas por USB"),
            "4": (f"Auto-Configurar Entorno y Librerías ({pio_status})", "Descarga e instala compiladores y librerías automáticamente")
        }

        sel = display_menu(f"COMPILADOR Y HERRAMIENTAS (PIO: {pio_status} | Arduino-CLI: {acli_status})", options, crumbs)

        if sel == "0":
            break
        elif sel == "1":
            menu_compile_individual(crumbs)
        elif sel == "2":
            menu_verify_all(crumbs)
        elif sel == "3":
            menu_scan_ports(crumbs)
        elif sel == "4":
            CompilerEngine.setup_full_environment()

def menu_compile_individual(breadcrumbs):
    crumbs = breadcrumbs + ["Elegir Firmware"]
    options = {str(i+1): (TARGETS[k]["name"], f"MCU: {TARGETS[k]['mcu']}") for i, k in enumerate(TARGETS.keys())}
    keys = list(TARGETS.keys())

    sel = display_menu("SELECCIONA EL CONTROLADOR A COMPILAR", options, crumbs)
    if sel == "0":
        return

    target_idx = int(sel) - 1
    selected_target = keys[target_idx]

    # Check for ports
    ports = get_serial_ports()
    selected_port = None
    if ports:
        console.print("\n[bold cyan]Puertos COM detectados:[/bold cyan]")
        for i, p in enumerate(ports):
            console.print(f"  {i+1}. [bold green]{p['port']}[/bold green] - {p['description']}")
        p_choice = Prompt.ask("Selecciona número de puerto (o Enter para omitir flasheo)", default="")
        if p_choice.isdigit() and 1 <= int(p_choice) <= len(ports):
            selected_port = ports[int(p_choice) - 1]["port"]

    CompilerEngine.compile_target(selected_target, port=selected_port)

def menu_verify_all(breadcrumbs):
    console.print("\n[bold cyan]Verificando los 12 firmwares del ecosistema...[/bold cyan]\n")
    successes = 0
    for key, target in TARGETS.items():
        ok, msg = CompilerEngine.verify_source(key)
        if ok:
            console.print(f"[bold green]✓[/bold green] [bold white]{target['name']}:[/bold white] [dim]{msg}[/dim]")
            successes += 1
        else:
            console.print(f"[bold red]✗[/bold red] [bold white]{target['name']}:[/bold white] [red]{msg}[/red]")
    
    show_success("Verificación Completa", f"{successes} de {len(TARGETS)} firmwares verificados correctamente.")

def menu_scan_ports(breadcrumbs):
    ports = get_serial_ports()
    if not ports:
        show_info("Escaneo de Puertos", "No se detectaron puertos COM conectados.\nConecta tu Arduino Nano, Pro Micro o Pico vía USB.")
    else:
        text = "\n".join([f"• [bold green]{p['port']}[/bold green]: {p['description']}" for p in ports])
        show_info("Puertos COM Detectados", text)
