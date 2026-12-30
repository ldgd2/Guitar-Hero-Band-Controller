# Subsistema Modular de Pantalla (Display Engine)

Subsistema modular de renderizado visual y control de pantallas OLED para instrumentos (guitarras, baterías) y concentradores (dongles receptores).

Diseñado específicamente para controladores de videojuegos de ritmo con requisitos estrictos de baja latencia:
- **Cero bloqueos (`non-blocking`)**: Todas las animaciones y transiciones se operan mediante temporizadores asíncronos (`millis()`), sin llamadas a `delay()`.
- **Protección de tasa de sondeo USB (1000 Hz)**: El refresco visual está limitado internamente (20–30 FPS) para no saturar el bus I2C ni degradar el tiempo de respuesta de los instrumentos.
- **Eficiencia de memoria**: Fuentes y mapas de bits almacenados íntegramente en memoria de solo lectura (`PROGMEM`/Flash), permitiendo operar tanto en microcontroladores de 2 KB de RAM (ATmega328P) como en procesadores de alto rendimiento (RP2040).

---

## Estructura de Capas

```
shared/display/
├── core/                        # Capa de controladores físicos (Hardware Bus)
│   ├── IDisplayDriver.h         # Interfaz abstracta del controlador físico
│   ├── SSD1306Driver.h          # Controlador I2C para pantallas 0.96" SSD1306
│   └── SH1106Driver.h           # Controlador I2C para pantallas 1.3" SH1106
│
├── gfx/                         # Motor gráfico y tipografía
│   ├── Font5x7.h                # Tabla de caracteres ASCII 5x7 en memoria Flash
│   └── DisplayGfx.h             # Primitivas gráficas (líneas, cajas, barras, bitmaps)
│
├── widgets/                     # Componentes visuales reutilizables
│   ├── StatusBar.h              # Barra superior con título y separador limpio
│   ├── ProgressBar.h            # Medidor dinámico de intensidad / nivel de batería
│   ├── MarqueeLabel.h           # Texto con scroll horizontal automático
│   ├── ToastMessage.h           # Notificación emergente temporal no bloqueante
│   ├── Spinner.h                # Spinner animado para estados de espera
│   ├── BatteryIcon.h            # Icono de batería con nivel de carga
│   ├── SignalBars.h             # Barras de nivel de señal (0-4)
│   ├── Equalizer.h              # Ecualizador animado (boot/vibe)
│   ├── Checkbox.h               # Toggle "[x]" / "[ ]" para ajustes
│   ├── BigText.h                # Texto escalado 2x/3x (títulos, hits)
│   ├── PadGrid.h                # Grilla visual de pads (feedback de golpes)
│   └── Panel.h                  # Marco/borde con título para paneles
│
├── screens/                     # Vistas y pantallas completas
│   ├── IScreen.h                # Interfaz abstracta de ciclo de vida de pantalla
│   ├── ProfileScreen.h          # Vista de estado del perfil de consola activo
│   ├── CalibrationScreen.h      # Vista de calibración en vivo (niveles de pads/fret)
│   ├── SplashScreen.h           # Vista de animación de inicio y arranque
│   ├── PairingScreen.h          # Vista de sincronización inalámbrica (dongle / hub)
│   ├── MenuScreen.h             # Menú genérico navegable (cursor/valores/callbacks)
│   ├── BootScreen.h             # Pantalla de arranque animada (título+EQ+progreso)
│   ├── LoadingScreen.h          # Pantalla de carga con % y estado
│   ├── HomeScreen.h             # Dashboard: instrumento/consola/link/batería
│   ├── ConfirmScreen.h          # Diálogo modal Sí/No con callback
│   ├── PadTestScreen.h          # Test en vivo de pads (grid + velocidad)
│   ├── VisualizerScreen.h       # Pantalla EQ animada (idle/screensaver)
│   ├── StatsScreen.h            # Estadísticas de sesión (hits por pad, racha)
│   ├── AboutScreen.h            # Info del dispositivo (versión, build)
│   └── NowPlayingScreen.h       # Dashboard PC: canción + STAR + medidor
│
├── DisplayEngine.h              # Orquestador central de pantallas y notificaciones
├── DeviceMenu.h                 # Menú de ajustes del dispositivo (consola + link)
├── DisplayAll.h                 # Include umbrella de todo el kit UI
└── ProfileOled.h                # Fachada compatible con versiones anteriores
```

---

## Guía de Uso Rápido

### 1. Uso Tradicional (Fachada de compatibilidad)
```cpp
#include <display/ProfileOled.h>

ProfileOled oled;

void setup() {
  oled.begin();
  oled.showProfile("GUITARRA", PROFILE_XINPUT_PC);
}

void loop() {
  // En caso de cambio de modo:
  oled.showProfileChanged(PROFILE_PS3_PS2_GH);
}
```

### 2. Uso Avanzado con el Motor de Pantallas Modular
```cpp
#include <display/core/SSD1306Driver.h>
#include <display/DisplayEngine.h>
#include <display/screens/ProfileScreen.h>
#include <display/screens/CalibrationScreen.h>

SSD1306Driver driver(0x3C);
DisplayEngine engine(&driver);

ProfileScreen profileScreen("BATERIA", "PLAYSTATION 3");
CalibrationScreen calibScreen;

void setup() {
  engine.begin();
  engine.setScreen(&profileScreen);
}

void loop() {
  uint32_t now = millis();

  // Actualización periódica no bloqueante del motor
  engine.update(now);

  // Ejemplo: Disparar notificación emergente de 1.5 segundos
  if (huboCambioDePerfil) {
    engine.showToast("[PERFIL CAMBIADO]", "MODO XINPUT", "GUARDADO", 1500);
  }
}
```

---

## Creación de una Pantalla Personalizada

Para crear una vista nueva, hereda de `IScreen`:

```cpp
#include <display/screens/IScreen.h>

class CustomScreen : public IScreen {
public:
  void render(DisplayGfx& gfx) override {
    gfx.clear();
    gfx.printAt(0, 4, "[MI PANTALLA]");
    gfx.drawHLine(1, 0, 128);
    gfx.printAt(3, 8, "ESTADO: ACTIVO");
  }

  void update(uint32_t nowMs) override {
    // Lógica o animaciones temporizadas
  }
};
```

---

## Recursos Visuales y Transiciones

### Include umbrella
```cpp
#include <display/DisplayAll.h>   // todo el kit UI en un solo include
```

### Transiciones cinematográficas entre pantallas
`DisplayEngine::transitionTo()` hace un wipe de barras negras sobre la pantalla
actual, intercambia la pantalla en el punto medio y retrae las barras. No
bloquea el loop (se anima a ~30 FPS por `update()`).

```cpp
engine.transitionTo(&menuScreen, DisplayEngine::WIPE_DOWN, 320);
// Wipes: WIPE_DOWN / WIPE_UP / WIPE_LEFT / WIPE_RIGHT
```

### Efectos extendidos (`transitionFx`)

```cpp
engine.transitionFx(&screen, DisplayEngine::FX_DITHER, 400);
```

| Efecto | Descripción |
|---|---|
| `FX_BLINDS_H` | Persianas horizontales (estilo ventana) |
| `FX_BLINDS_V` | Persianas verticales |
| `FX_DITHER` | Dither ordenado 8x8 — pseudo-fade clásico |
| `FX_DISSOLVE` | Columnas aleatorias (efecto estática) |
| `FX_GLITCH` | Bloques 16x8 aleatorios (glitch digital) |

Todos los efectos son simétricos: cubren al 100% en el punto medio (ahí ocurre
el swap de pantalla, invisible) y se retraen. Deterministas vía LCG — sin
allocations, sin framebuffer, aptos para AVR/RP2040.

`setScreen()` sigue siendo el cambio instantáneo (usa transiciones solo en
idle/menú; en gameplay el scan de 500µs no se entera igualmente porque el
render está rate-limited, pero `setScreen` es más barato).

### Pantallas ya hechas (configurables por setters)

| Pantalla | Uso | Configuración |
|---|---|---|
| `BootScreen` | Arranque con animación | `setTitle/setSubtitle/setVersion/setDuration` |
| `LoadingScreen` | Cargas, flashes, conexiones | `setProgress`/`setStatus`/`setIndeterminate` |
| `HomeScreen` | Dashboard idle | `setInstrument/setConsoleProfile/setConnectionMode/setBattery/setSignalLevel` |
| `MenuScreen` | Menú genérico | `setItems()` con callbacks por fila |
| `DeviceMenu` | Menú de ajustes listo | `toggle()/navigate()/adjust()/confirm()` |
| `ConfirmScreen` | Diálogo Sí/No | `setMessage/setCallback` + `navigate/confirm` |
| `PadTestScreen` | Test de pads en vivo | `onPadHit(pad, vel)` desde el input |
| `VisualizerScreen` | Screensaver EQ | `setCenterText/setSpeed` |
| `StatsScreen` | Estadísticas sesión | `onPadHit(pad)` / `reset()` |
| `AboutScreen` | Info del dispositivo | `setVersion/setBuildDate/setExtra` |

### Ejemplo: dashboard + menú + transición

```cpp
SSD1306Driver driver(0x3C);
DisplayEngine engine(&driver);
HomeScreen home;
DeviceMenu menu(engine, &home);

void setup() {
  engine.begin();
  menu.begin();
  home.setInstrument("BATERIA");
  home.setConsoleProfile("GH");
}

void loop() {
  menu.update();                       // tick del engine + auto-cierre idle
  if (botonMenu.pressed()) menu.toggle();        // abre/cierra con wipe animado
  if (menu.isOpen()) {
    if (botonUp.pressed())   menu.navigate(-1);
    if (botonDown.pressed()) menu.navigate(+1);
    if (botonLeft.pressed()) menu.adjust(-1);
    if (botonRight.pressed()) menu.adjust(+1);
    if (botonOk.pressed())   menu.confirm();
  }
  if (menu.consumeReboot()) NVIC_SystemReset();
}
```

`DeviceMenu` ya implementa: cambio de consola (EEPROM), modo de conexión
USB/2.4GHz/AMBOS (EEPROM) y reinicio. El firmware solo enruta botones y
lee `consumeLinkModeChanged()` para activar el path de radio.
