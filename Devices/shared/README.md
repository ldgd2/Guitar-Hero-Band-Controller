# Band Controller Shared Ecosystem (Core Modules)

[Español](#español) | [English](#english)

---

<a name="español"></a>
# [ES] Arquitectura Modular del Ecosistema

Este directorio contiene el núcleo modular y reutilizable para todos los controladores del ecosistema Guitar Hero Band Controller.

## Estructura de Módulos

```
shared/
├── BandController.h        # Cabecera general que incluye todos los módulos
├── devices/                # Identidad, tipos y persistencia EEPROM
│   ├── DeviceTypes.h       # IDs de instrumentos, estructuras de paquetes (RF)
│   ├── DeviceManager.h     # Clase gestora de identidad y estado
│   └── DeviceManager.cpp
├── radio/                  # Capa de comunicación RF24 y emparejamiento
│   ├── RadioManager.h      # Transmisión, pipes, retries y ACK payloads
│   └── RadioManager.cpp
├── led/                    # Subsistema visual y animaciones RGB
│   ├── LEDManager.h        # Animaciones (Wave, Morph, Heartbeat, Solid, Flash)
│   └── LEDManager.cpp
└── power/                  # Monitor de batería y protección
    ├── BatteryManager.h    # Lectura ADC, corte por batería crítica
    └── BatteryManager.cpp
```

## 1. Módulo `devices` (Identidad y Asignación)
- Asigna y gestiona el ID de cada instrumento (`INST_GUITAR = 0x01`, `INST_BASS = 0x02`, `INST_DRUM = 0x03`, `INST_MIC = 0x04`, `INST_KEYS = 0x05`).
- Genera un `deviceId` único de 16 bits a partir de ruido analógico aleatorio si es el primer arranque.
- Guarda y recupera de la EEPROM el Player ID (1-4) y el color asignado tras el emparejamiento con el Dongle.
- Permite que cualquier instrumento simplemente declare:
  ```cpp
  DeviceManager device;
  device.begin(INST_GUITAR); // O INST_DRUM, INST_BASS, etc.
  ```

## 2. Módulo `radio` (Comunicaciones Inalámbricas)
- Maneja el chip NRF24L01 a 2Mbps en el canal 108 con Auto-ACK y payloads dinámicos bidireccionales.
- Asigna automáticamente los pipes de comunicación y los retardos de reintento escalonados (`RETRY_DELAYS`) según el Player ID asignado para evitar colisiones RF en partidas multijugador.
- Procesa el protocolo de emparejamiento (Pairing) al mantener presionado el botón PAIR por 3 segundos.
- Envía paquetes ultraligeros de 2 bytes para latencia competitiva (<2ms) y lee paquetes ACK del Dongle para sincronización de colores y animaciones en tiempo real.

## 3. Módulo `led` (Feedback Visual)
- Compatible con LEDs RGB de Ánodo Común (por defecto) o Cátodo Común.
- Máquina de estados no bloqueante que corre a 50 FPS (20ms):
  - `ANIM_WAVE`: Efecto respiración blanco durante emparejamiento.
  - `ANIM_MORPH`: Transición suave hacia el color de jugador asignado.
  - `ANIM_HEARTBEAT`: Pulso tenue cada 5s cuando está en espera o sin conexión.
  - `ANIM_SOLID`: Color fijo durante el juego activo.
  - `ANIM_DEAD_BATTERY`: Rojo fijo de advertencia.
  - `ANIM_HIT_FLASH`: Destello blanco breve al golpear un pad en batería.

## 4. Módulo `power` (Gestor de Batería)
- Monitorea el divisor de voltaje (10k/10k) en intervalos de 5 segundos.
- Umbrales calibrados para celdas 18650:
  - Batería Normal (> 3.7V)
  - Batería Baja (< 3.7V / ~378 ADC)
  - Batería Crítica (< 3.4V / ~348 ADC): Detiene inmediatamente la transmisión de radio para proteger las celdas de litio contra sobredescarga.

## Cómo Añadir un Nuevo Instrumento
Para añadir un nuevo instrumento (ej. Teclado/Keytar):
1. Añade el tipo en `DeviceTypes.h` (`INST_KEYS = 0x05`).
2. Crea tu clase de lectura de entrada (ej. `KeyboardInput.h`).
3. En tu `.ino` o `main.cpp`, inicializa `device.begin(INST_KEYS)`, `radio`, `led`, y transmite los 2 bytes en el loop principal. ¡Todo el emparejamiento, batería y animaciones funcionan de inmediato sin duplicar código!

## Compilación con PlatformIO (VS Code)
En la raíz del proyecto se encuentra el archivo `platformio.ini`:
```bash
# Compilar controlador de Guitarra / Bajo
pio run -e strings

# Compilar controlador de Batería
pio run -e drum

# Subir a la placa correspondiente
pio run -e strings -t upload
pio run -e drum -t upload
```

---

<a name="english"></a>
# [EN] Shared Ecosystem Architecture

This directory houses the shared modular core for all instruments in the Guitar Hero Band Controller project.

## Module Breakdown
- `devices/`: Unique device IDs, instrument types, EEPROM settings persistence, and player assignment.
- `radio/`: NRF24L01 high-speed 2Mbps wireless pipeline, staggered anti-collision retries, pairing handshake, and ACK payload parsing.
- `led/`: Non-blocking 50 FPS RGB LED animation engine (breathing wave, color morphing, heartbeat pulse, solid player color, critical battery indicator, and drum hit flashes).
- `power/`: Periodic battery ADC measurement and automatic RF safe-shutdown on critical voltage (<3.4V).
