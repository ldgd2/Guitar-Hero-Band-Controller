import os
import sys
import shutil
import subprocess
from pathlib import Path

# Asegurar que la raiz del repo este en sys.path (suite_core, gui)
ROOT_DIR = Path(__file__).resolve().parent
PROJECT_ROOT = ROOT_DIR.parent
if str(PROJECT_ROOT) not in sys.path:
    sys.path.insert(0, str(PROJECT_ROOT))

import webview
from gui.core.api_bridge import ApiBridge

# Garantizar aislamiento y codificacion para PlatformIO y procesos secundarios
if "PLATFORMIO_CORE_DIR" not in os.environ:
    os.environ["PLATFORMIO_CORE_DIR"] = str(PROJECT_ROOT / ".pio_core")
os.environ.setdefault("PYTHONIOENCODING", "utf-8")
os.environ.setdefault("PYTHONUTF8", "1")

DIST_PATH = ROOT_DIR / "frontend" / "dist" / "index.html"


def ensure_frontend_built() -> Path:
    """Verifica si el bundle del frontend existe. Si no existe, intenta compilarlo si npm esta disponible."""
    if DIST_PATH.exists():
        return DIST_PATH

    frontend_dir = ROOT_DIR / "frontend"
    npm_path = shutil.which("npm")
    if npm_path and (frontend_dir / "package.json").exists():
        try:
            if not (frontend_dir / "node_modules").exists():
                subprocess.run([npm_path, "install"], cwd=str(frontend_dir), check=True)
            subprocess.run([npm_path, "run", "build"], cwd=str(frontend_dir), check=True)
            if DIST_PATH.exists():
                return DIST_PATH
        except Exception:
            pass

    # Generar página informativa de contingencia si no se pudo compilar
    fallback_dir = ROOT_DIR / "frontend" / "dist"
    fallback_dir.mkdir(parents=True, exist_ok=True)
    fallback_html = fallback_dir / "fallback.html"
    if not fallback_html.exists():
        fallback_html.write_text(
            """<!DOCTYPE html>
<html lang="es">
<head>
<meta charset="utf-8">
<title>Guitar Hero Live - Control Suite</title>
<style>
body { background: #0c0e12; color: #d0d4dc; font-family: -apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, sans-serif; display: flex; align-items: center; justify-content: center; height: 100vh; margin: 0; }
.card { background: #12151b; border: 1px solid #232730; border-radius: 8px; padding: 32px; max-width: 520px; box-shadow: 0 4px 16px rgba(0,0,0,0.5); }
h1 { font-size: 1.2rem; font-weight: 600; color: #f0f2f5; margin-top: 0; margin-bottom: 12px; }
p { font-size: 0.9rem; line-height: 1.5; color: #9aa0a6; margin-bottom: 16px; }
code { background: #1a1e26; padding: 2px 6px; border-radius: 4px; font-size: 0.85rem; color: #e2e8f0; font-family: Consolas, monospace; }
</style>
</head>
<body>
<div class="card">
  <h1>Interfaz pendiente de compilación</h1>
  <p>Los archivos de la interfaz gráfica no se encontraron en <code>gui/frontend/dist</code>.</p>
  <p>Para generar los archivos necesarios, ejecute <code>launch_gui.bat</code> desde la raíz del proyecto o ejecute <code>npm install && npm run build</code> dentro del directorio <code>gui/frontend</code>.</p>
</div>
</body>
</html>""",
            encoding="utf-8"
        )
    return fallback_html


def main():
    html_target = ensure_frontend_built()
    bridge = ApiBridge()
    target_url = html_target.resolve().as_uri()
    window = webview.create_window(
        title="Guitar Hero Live - Control Suite",
        url=target_url,
        js_api=bridge,
        width=1240,
        height=780,
        min_size=(1040, 660),
        background_color="#07090d",
        easy_drag=False
    )
    bridge.set_window(window)
    webview.start(debug=False)


if __name__ == "__main__":
    main()
