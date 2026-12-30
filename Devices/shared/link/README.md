# GameLink — Telemetría PC <-> Dispositivo (solo USB)

Canal bidireccional **exclusivo del perfil `PROFILE_UNIVERSAL_PC`**. Los perfiles
de consola (PS3/PS4/Xbox/Switch) y el modo dongle 2.4GHz **nunca** registran la
interfaz CDC — el gameplay HID queda intacto.

## Transporte

USB Composite device:
- **Interface 0**: HID gamepad (inalterado, 1000 Hz)
- **Interface 1**: CDC Serial → aparece como puerto COM en Windows

En el firmware (`drum_pico_usb.ino`):
- `gameCdc.begin()` solo se llama si `activeProfile == PROFILE_UNIVERSAL_PC`
- `gameLink.pump()` corre en **`loop1()` (core 1)** — core 0 jamás toca el link
- `NowPlayingScreen` se muestra como home screen en ese perfil

## Protocolo (ASCII, una orden por línea, `\n`)

| Comando | Efecto en pantalla |
|---|---|
| `SONG\|<titulo>\|<artista>` | Marquee "titulo - artista" (se muestra al cambiar de tema) |
| `STAR\|1` / `STAR\|0` | Activa/desactiva indicador STAR (parpadea "PWR!") |
| `METER\|<0-255>` | Barra de nivel + zona BIEN/REGULAR/MAL |
| `MULT\|<1-4>` | Multiplicador x2/x3/x4 |
| `COMBO\|<n>` | Contador de combo |
| `CLEAR` | Resetea métricas en vivo (conserva canción) |

Líneas > 96 chars se descartan. Campos desconocidos se ignoran.

## Ejemplo Python (pyserial) para probar

```python
import serial, time

port = serial.Serial("COM5", 115200)   # ajustar al COM del dispositivo
port.write(b"SONG|Through the Fire and Flames|DragonForce\n")
port.write(b"STAR|1\n")
port.write(b"METER|200\n")
port.write(b"MULT|4\n")
port.write(b"COMBO|128\n")
```

## Botones del panel frontal (`PanelNav`)

Firmware: `drum_pico_usb.ino` asigna **GP12 = UP**, **GP13 = DOWN** (a GND).

| Acción | Efecto |
|---|---|
| Tap UP / DOWN | Mueve el cursor del menú |
| **Mantener UP** (≥550 ms) | Confirma / activa la opción (cicla valores) |
| **Mantener DOWN** (≥550 ms) | Atrás / cancelar (cierra el menú) |
| Cualquier botón | Abre el menú **solo si hay canción en vivo** |

Reglas de la pantalla:
- **En canción** (`SONG` recibido + telemetría fresca <20 s): pulsar un botón
  abre el menú con transición wipe. El menú se cierra solo a los ~15 s sin
  input o con HOLD DOWN → vuelve a `NowPlayingScreen` que retoma la canción.
- **Fuera de canción** (menús del juego, sin link, telemetría vieja): los
  botones no hacen nada — la pantalla sigue mostrando el panel/dashboard.
- Si la canción termina con el menú abierto, se cierra automáticamente.

## Integración con GH:WoR recomp

El recomp/bridge del PC lee el estado del juego (canción, star power, rock
meter) y escribe estas líneas al COM. Recomendado: thread aparte con cola,
escribir solo en cambios de estado o ~15 Hz para `METER`/`COMBO`.

## Archivos

- `GameLink.h` — parser puro (`parseLine`) + `GameState` + pump() por Stream
- `../display/screens/NowPlayingScreen.h` — dashboard que consume `GameState`
