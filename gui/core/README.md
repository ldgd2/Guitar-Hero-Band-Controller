# Arquitectura del Core de la GUI

La lógica de dominio vive en **`suite_core/`** (paquete compartido por GUI, CLI
y hooks de PlatformIO). `gui/core/` es solo la capa de adaptación hacia el
frontend pywebview.

```
suite_core/                      # Nucleo de dominio (sin dependencias de UI)
├── paths.py                     # Rutas canonicas del proyecto
├── targets.py                   # Catalogo de firmware + aliases + resolver de entornos PIO
├── config.py                    # project_config.json -> Devices/shared/BandConfig.h
├── data/                        # targets.json, devices.json, console_profiles.json
├── firmware/ino_sync.py         # Genera .cpp companeros de los .ino
├── hardware/                    # detector.py, protocol.py, worker.py
├── profiles/                    # console_profiles.py, calibration.py
└── compiler/                    # engine.py, flasher.py, toolchain.py, worker.py, maintenance.py

gui/
├── main.py                      # Entry point pywebview
├── core/
│   ├── api_bridge.py            # RPC JS<->Python (js_api) con serializacion json.dumps
│   └── __init__.py              # Re-exporta suite_core para compatibilidad
└── frontend/                    # React + Vite (dist/ es lo que carga pywebview)

cli/                             # CLI Rich interactivo (misma suite_core)
└── main.py
```

## Flujo de compilacion

`CompilerWorker` (suite_core) ejecuta: perfil de consola -> `inject_active_profile`
-> `sync_companion_cpp` -> `resolve_target_env` -> `execute_build` (`pio run`)
-> `flash_firmware` (UF2 para RP2040, `pio run -t upload` para AVR).

Ademas, `platformio.ini` declara `extra_scripts = pre:tools/pio_hooks/sync_companion_cpp.py`,
por lo que los `.cpp` companeros se regeneran en **cualquier** invocacion de
`pio run`, aunque no pase por la GUI ni el CLI. Los `.cpp` generados estan
gitignored; los `.ino` son la fuente canonica.
