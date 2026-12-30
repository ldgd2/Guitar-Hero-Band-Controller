"""
UI Utilities for Guitar Hero Band CLI
Provides Rich terminal formatting, breadcrumbs, menus, and input prompts.
"""

from rich.console import Console
from rich.panel import Panel
from rich.table import Table
from rich.prompt import Prompt, Confirm, IntPrompt

console = Console()

def clear_screen():
    console.clear()

def print_banner(breadcrumbs=None):
    clear_screen()
    title = "[bold cyan]GUITAR HERO BAND CONTROLLER[/bold cyan] [bold yellow]CLI CONTROL PANEL[/bold yellow]"
    subtitle = "[dim]Sistema Modular de Configuración, Calibración y Compilación Multi-MCU[/dim]"
    
    if breadcrumbs:
        crumb_str = " [bold white]>[/bold white] ".join([f"[bold green]{b}[/bold green]" for b in breadcrumbs])
        content = f"{title}\n{subtitle}\n\n[bold yellow]Ruta:[/bold yellow] {crumb_str}"
    else:
        content = f"{title}\n{subtitle}"
        
    console.print(Panel(content, border_style="cyan", padding=(1, 2)))

def display_menu(title, options, breadcrumbs=None, show_back=True, back_label="Volver"):
    """
    Displays an interactive menu and returns the selected option key.
    options: dict where key is option number/string, and value is tuple (Label, Description) or just Label
    """
    print_banner(breadcrumbs)
    
    table = Table(title=f"[bold magenta]{title}[/bold magenta]", title_justify="left", show_header=True, header_style="bold blue")
    table.add_column("Opción", justify="center", style="bold yellow", width=8)
    table.add_column("Nombre", style="bold white", width=28)
    table.add_column("Descripción", style="dim cyan")
    
    for key, val in options.items():
        if isinstance(val, tuple):
            name, desc = val
        else:
            name, desc = val, ""
        table.add_row(str(key), name, desc)
        
    if show_back:
        table.add_row("0", f"[bold red]⬅️ {back_label}[/bold red]", "Regresar al menú anterior")
        
    console.print(table)
    console.print("")
    
    choices = [str(k) for k in options.keys()]
    if show_back:
        choices.append("0")
        
    while True:
        sel = Prompt.ask("[bold green]Selecciona una opción[/bold green]", choices=choices, default="0" if show_back else choices[0])
        return sel

def show_info(title, text):
    console.print(Panel(text, title=f"[bold green]{title}[/bold green]", border_style="green"))
    Prompt.ask("\n[dim]Presiona Enter para continuar...[/dim]")

def show_warning(title, text):
    console.print(Panel(text, title=f"[bold yellow]{title}[/bold yellow]", border_style="yellow"))
    Prompt.ask("\n[dim]Presiona Enter para continuar...[/dim]")

def show_error(title, text):
    console.print(Panel(text, title=f"[bold red]{title}[/bold red]", border_style="red"))
    Prompt.ask("\n[dim]Presiona Enter para continuar...[/dim]")

def show_success(title, text):
    console.print(Panel(text, title=f"[bold bold green]✨ {title}[/bold bold green]", border_style="green"))
    Prompt.ask("\n[dim]Presiona Enter para continuar...[/dim]")
