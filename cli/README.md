# Guitar Hero Band Controller - CLI Panel

Panel de control interactivo por terminal desarrollado en Python para la **configuración, calibración y compilación multi-MCU** del proyecto sin necesidad de modificar manualmente código C++.

---

## Cómo Iniciar el Panel

Desde la raíz del proyecto, ejecuta:

```bash
python cli/main.py
```

---

## Arquitectura Modular de Menús

Cada módulo, microcontrolador y modo de conectividad cuenta con su propio script `menu.py` independiente con navegación por migas de pan (*breadcrumbs*):

```
cli/
├── main.py                     # Punto de entrada principal interactivo
├── config/
│   └── config_manager.py       # Shim -> suite_core.config.ConfigManager
├── compiler/
│   ├── menu.py                 # Hub de compilación individual, flasheo y verificación
│   └── engine.py               # Capa Rich sobre suite_core.compiler (targets, builds)
├── drum/
│   ├── menu.py                 # Menú Padre Batería: Calibración de 6 pads y Anti-ghosting
│   ├── arduino_nano/
│   │   ├── menu.py             # Selección de chip Nano
│   │   ├── lgt8f328p/menu.py   # Configuración LGT8F a 32MHz y escala 12-bit
│   │   └── atmega/menu.py      # Configuración ATmega a 16MHz y bootloaders
│   ├── arduino_promicro/
│   │   ├── menu.py             # Selección de conectividad Pro Micro
│   │   ├── usb/menu.py         # Configuración USB HID Gamepad directo
│   │   └── wireless/menu.py    # Configuración Wireless NRF24L01+
│   └── rp2040/
│       ├── menu.py             # Selección de conectividad RP2040
│       ├── usb/menu.py         # Configuración TinyUSB 1000Hz (bInterval = 1)
│       └── wireless/menu.py    # Configuración SPI0 Wireless
├── strings/
│   ├── menu.py                 # Menú Padre Guitarra/Bajo: Trastes, debouncing y Whammy
│   ├── arduino_nano/
│   │   ├── menu.py             # Selección de chip Nano
│   │   ├── lgt8f328p/menu.py   # LGT8F a 32MHz
│   │   └── atmega/menu.py      # ATmega a 16MHz
│   ├── arduino_promicro/
│   │   ├── menu.py             # Pro Micro (USB / Wireless)
│   │   ├── usb/menu.py         # USB HID Gamepad
│   │   └── wireless/menu.py    # Wireless
│   └── rp2040/
│       ├── menu.py             # RP2040 (USB / Wireless)
│       ├── usb/menu.py         # USB HID Gamepad a 1000Hz
│       └── wireless/menu.py    # Wireless
└── dongle/
    └── menu.py                 # Configuración de canal RF, USB 1000Hz y despliegue a Pico
```

---

## Características Principales

1. **Configuración sin tocar código C++:**
   - Calibra los umbrales de los 6 pads (Snare, Toms, Cymbal, Kick) y los tiempos de retrigger cooldown.
   - Alterna entre modo Guitarra y Bajo.
   - Ajusta zona muerta y filtros de debounce para rasgueo y trastes.
   - Modifica el canal RF (default 108) y el modo No-ACK streaming en ráfagas de 2 bytes.
   - Todos los cambios se guardan en `project_config.json` y se auto-sincronizan en `shared/BandConfig.h`.

2. **Compilación Individual o en Lote:**
   - Permite seleccionar individualmente cualquiera de las 12 variantes de firmware del ecosistema.
   - Soporte para **Arduino-CLI** y **PlatformIO Core**.
   - Detección automática de puertos COM en Windows sin dependencias externas.

3. **Verificación de Integridad:**
   - Valida estáticamente y balancea la sintaxis de todos los archivos fuente `.ino` y `.cpp` del proyecto con 1 click.
