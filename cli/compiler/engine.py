"""
Compiler and Flasher Engine (CLI)
Capa de presentacion Rich sobre suite_core: compilacion, verificacion de
fuentes y despliegue de entornos para todos los MCUs.
"""

import subprocess
import sys
from pathlib import Path

from cli.utils.ui import console, show_info, show_error, show_success
from cli.utils.port_detector import get_serial_ports
from suite_core.compiler.engine import detect_backends, pio_command, sync_companion_cpp
from suite_core.paths import ROOT_DIR
from suite_core.targets import TARGET_CATALOG, get_catalog_entry

# Catalogo canonico de targets (compartido con la GUI via suite_core).
# Se expone con 'path' como Path absoluta para compatibilidad con el CLI.
TARGETS = {}
for _key, _entry in TARGET_CATALOG.items():
    _resolved = dict(_entry)
    _resolved["path"] = ROOT_DIR / _entry["path"]
    TARGETS[_key] = _resolved


class CompilerEngine:
    @staticmethod
    def detect_backends():
        return detect_backends()

    @staticmethod
    def ensure_toolchain():
        """Verifica que exista un compilador CLI; si no, ofrece instalacion."""
        backends = CompilerEngine.detect_backends()
        if backends["platformio"] or backends["arduino_cli"]:
            return True

        console.print("\n[bold yellow]No se detectó compilador CLI en el sistema.[/bold yellow]")
        console.print("[bold cyan]Instalando automáticamente PlatformIO Core y descargando librerías...[/bold cyan]")
        return CompilerEngine.setup_full_environment()

    @staticmethod
    def setup_full_environment():
        """Instala PlatformIO y pre-descarga las librerías del proyecto."""
        console.print("[bold yellow]Paso 1/2: Instalando PlatformIO Core con pip...[/bold yellow]")
        try:
            res = subprocess.run(
                [sys.executable, "-m", "pip", "install", "-U", "platformio"],
                capture_output=False,
            )
            if res.returncode != 0:
                show_error("Error", "No se pudo instalar PlatformIO con pip.")
                return False
        except Exception as e:
            show_error("Error", str(e))
            return False

        console.print("\n[bold yellow]Paso 2/2: Pre-descargando librerías del proyecto...[/bold yellow]")
        try:
            subprocess.run(
                pio_command("pkg", "install", "-d", str(ROOT_DIR)),
                capture_output=True,
            )
            sync_companion_cpp(ROOT_DIR)
            show_success("Entorno Configurado", "PlatformIO y todas las librerías necesarias están listas para compilar.")
            return True
        except Exception as e:
            console.print(f"[dim]Nota de librerías: {e}[/dim]")
            return True

    @staticmethod
    def verify_source(target_key):
        entry = get_catalog_entry(target_key)
        if not entry:
            return False, "Target no encontrado"
        file_path = entry["path"]
        if not file_path.exists():
            return False, f"El archivo {file_path} no existe."

        try:
            content = file_path.read_text(encoding="utf-8")
            if len(content.strip()) < 50:
                return False, "Archivo fuente vacío o incompleto."
            open_b = content.count("{")
            close_b = content.count("}")
            if open_b != close_b:
                return False, f"Desbalance de llaves en el código: '{open_b}' abiertas vs '{close_b}' cerradas."
            return True, f"Fuente verificado ({len(content.splitlines())} líneas)."
        except Exception as e:
            return False, str(e)

    @staticmethod
    def compile_target(target_key, port=None):
        target = TARGETS.get(target_key)
        if not target:
            show_error("Error", "Target no válido")
            return False

        if not CompilerEngine.ensure_toolchain():
            show_error("Fallo de Entorno", "No se pudo preparar el compilador.")
            return False

        console.print(f"\n[bold cyan]Target seleccionado:[/bold cyan] [bold white]{target['name']}[/bold white]")
        valid, msg = CompilerEngine.verify_source(target_key)
        if not valid:
            show_error("Fallo de Verificación", msg)
            return False
        console.print(f"[bold green]✓[/bold green] {msg}")

        backends = CompilerEngine.detect_backends()

        if backends["platformio"]:
            env_name = target.get("pio_env", "drum_nano")
            console.print(f"[bold yellow]Compilando target '{env_name}' con PlatformIO...[/bold yellow]")

            base_cmd = pio_command("run", "-e", env_name)

            if port:
                console.print(f"[bold yellow]Configurado para flashear en {port}...[/bold yellow]")
                base_cmd.extend(["--target", "upload", "--upload-port", port])

            res = subprocess.run(base_cmd, cwd=str(ROOT_DIR), capture_output=False)
            if res.returncode == 0:
                action = "Flasheado" if port else "Compilado"
                show_success(f"{action} Exitoso", f"{target['name']} procesado correctamente.")
                return True
            show_error("Error de Compilación", "Revisa la salida de la terminal.")
            return False

        if backends["arduino_cli"]:
            console.print(f"[bold yellow]Compilando con Arduino-CLI (FQBN: {target['fqbn']})...[/bold yellow]")
            subprocess.run(["arduino-cli", "lib", "install", "RF24"], capture_output=True)
            subprocess.run(["arduino-cli", "lib", "install", "HID-Project"], capture_output=True)

            cmd = ["arduino-cli", "compile", "--fqbn", target["fqbn"], str(target["path"])]
            res = subprocess.run(cmd, capture_output=True, text=True)
            if res.returncode == 0:
                if port:
                    console.print(f"[bold yellow]Flasheando al puerto {port}...[/bold yellow]")
                    up_cmd = ["arduino-cli", "upload", "-p", port, "--fqbn", target["fqbn"], str(target["path"])]
                    up_res = subprocess.run(up_cmd, capture_output=True, text=True)
                    if up_res.returncode == 0:
                        show_success("Flasheo Exitoso", f"Firmware subido a {port}")
                    else:
                        show_error("Error de Flasheo", up_res.stderr)
                else:
                    show_success("Compilación Exitosa", "Firmware compilado.")
                return True
            show_error("Error de Compilación", res.stderr or res.stdout)
            return False
        return False
