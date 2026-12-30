# Controlador de Bateria / Drums

<p align="center">
  <img src="https://img.shields.io/badge/MCU-Arduino_Pro_Micro-00979D?style=for-the-badge&logo=arduino&logoColor=white" alt="Pro Micro"/>
  <img src="https://img.shields.io/badge/SCAN_RATE-2000Hz-00ff00?style=for-the-badge" alt="Scan Rate"/>
  <img src="https://img.shields.io/badge/TX_RATE-500Hz-blue?style=for-the-badge" alt="TX Rate"/>
  <img src="https://img.shields.io/badge/PADS-5_Piezo-yellow?style=for-the-badge" alt="Pads"/>
</p>

Diseño robusto para manejar múltiples sensores analógicos simultáneamente sin bloqueos.
Utiliza un multiplexor de 16 canales CD74HC4067 para leer todos los piezos con un solo pin analógico.

### Opciones de Hardware y Conectividad

El proyecto soporta tres familias de microcontroladores según tu preferencia de conectividad:

```
Drum/
├── shared/                         # Lógica común de escaneo de piezos, DSP y paquetes (DrumInput)
├── ArduinoNano/                    # Solo Inalámbrico con Dongle (CH340 no soporta HID nativo)
│   └── README.md                   # Documentación, mapa de pines y esquemáticos Nano
├── ArduinoProMicro/                # USB Directo o Inalámbrico (ATmega32U4 con USB nativo)
│   ├── USB/                        # Modo Cable: Gamepad USB HID nativo
│   ├── WIRELESS/                   # Modo Inalámbrico: Transmisor NRF24L01+ hacia el Dongle
│   └── README.md                   # Documentación, mapa de pines y esquemáticos Pro Micro
└── RP2040-RaspberryPiPico/         # USB Directo a 1000Hz o Inalámbrico (Doble núcleo Cortex-M0+)
    ├── USB/                        # Modo Cable: Gamepad USB HID nativo a 1000Hz (Sub-1ms)
    ├── WIRELESS/                   # Modo Inalámbrico: Transmisor NRF24L01+ hacia el Dongle
    └── README.md                   # Documentación, mapa de pines y esquemáticos RP2040
```

#### Guías Específicas por Microcontrolador:
- 📖 [Guía y Esquemáticos de Arduino Nano](file:///c:/Users/ldgd2/Documents/proyecto_lider/Guitar-Hero-Band-Controller/Drum/ArduinoNano/README.md)
- 📖 [Guía y Esquemáticos de Arduino Pro Micro](file:///c:/Users/ldgd2/Documents/proyecto_lider/Guitar-Hero-Band-Controller/Drum/ArduinoProMicro/README.md)
- 📖 [Guía y Esquemáticos de Raspberry Pi Pico (RP2040)](file:///c:/Users/ldgd2/Documents/proyecto_lider/Guitar-Hero-Band-Controller/Drum/RP2040-RaspberryPiPico/README.md)

---

## Tabla de Contenidos

1. [Lista de Componentes](#lista-de-componentes)
2. [Diagramas de Conexion](#diagramas-de-conexion)
3. [Sistema de Energia](#sistema-de-energia)
4. [Sistema LED](#sistema-led)
5. [Multiplexor CD74HC4067](#multiplexor-cd74hc4067)
6. [Circuito de Piezos](#circuito-de-piezos)
7. [Pedal de Bombo](#pedal-de-bombo)
8. [Arquitectura del Codigo](#arquitectura-del-codigo)
9. [Protocolo de Comunicacion](#protocolo-de-comunicacion)
10. [Sistema de Emparejamiento](#sistema-de-emparejamiento)
11. [Calibracion](#calibracion)
12. [Subir el Codigo](#subir-el-codigo)
13. [Solucion de Problemas](#solucion-de-problemas)

---

## Lista de Componentes

### Cerebro

| Componente | Cantidad |
|------------|----------|
| Arduino Pro Micro (ATmega32U4) | 1 |

### Expansion

| Componente | Cantidad |
|------------|----------|
| Multiplexor CD74HC4067 (16 canales) | 1 |

### Comunicacion

| Componente | Cantidad |
|------------|----------|
| Modulo NRF24L01 (antena en placa) | 1 |
| Adaptador de voltaje (zocalo 8 pines) | 1 |

### Energia

| Componente | Cantidad |
|------------|----------|
| Baterias Li-Ion 18650 | 2 |
| Soporte de bateria doble (paralelo) | 1 |
| Modulo elevador Step-Up Mini PFM | 1 |
| Modulo cargador TP4056 (USB-C) | 1 |
| Interruptor ON/OFF | 1 |

### Sensores y Acondicionamiento de Señal (Filtros Piezo)

> Cantidades calculadas para 6 pads (Caja, Tom 1, Tom 2, Tom 3, Platillo, Bombo). Si tu bombo usa pedal digital por botón/reed switch directo en el pin 12, solo necesitas 5 juegos.

| Componente | Valor / Modelo | Cantidad | Función exacta para el firmware |
|------------|----------------|:--------:|---------------------------------|
| **Discos piezoeléctricos** | 27 mm | 5 o 6 | Transductores de impacto mecánico |
| **Resistencias de descarga** | 1 MΩ (1/4W) | 5 o 6 | Drena la carga del piezo; sincroniza con el decaimiento dinámico |
| **Capacitores de filtro** | 1 nF (Cerámico `102`) | 5 o 6 | Filtro pasa-bajos anti-ruido acústico (constante ~1ms para `PEAK_SCAN_WINDOW_US 800`) |
| **Diodos Zener** | 5.1V (ej. 1N4733A) | 5 o 6 | Recorta picos inductivos positivos mayores a 5.1V para proteger el MUX |
| **Diodos Schottky** | 1N5819 o BAT85 | 5 o 6 | Recorta rebotes de voltaje AC negativo a GND; evita cuelgues del MCU |
| **Resistencias en serie** | 1 kΩ (1/4W) | 5 o 6 | Limita la corriente del impacto antes de llegar a los diodos y al MUX |
| **Resistencia Bleed MUX SIG** | 100 kΩ (1/4W) | 1 | Pull-down en pin SIG hacia GND; drena carga capacitiva entre canales (Anti-Ghosting) |
| **Reed Switch / Pedal** | Switch magnético o pulsador | 1 | Pedal de bombo (opcional por pin 12 o Mux C5) |

### Estabilidad y Filtros de Alimentación

| Componente | Valor / Modelo | Cantidad | Función exacta para el firmware |
|------------|----------------|:--------:|---------------------------------|
| **Capacitor electrolítico** | 100 µF (16V o 25V) | 1 | "Tanque" buffer de energía para picos de transmisión del NRF24 a 2Mbps |
| **Capacitores cerámicos** | 100 nF (Cerámico `104`) | 2 | Filtros de desacoplo de alta frecuencia (1 pegado al MUX, 1 al NRF24) |

### Periféricos (Monitor de Batería y LEDs)

| Componente | Valor / Modelo | Cantidad | Función exacta para el firmware |
|------------|----------------|:--------:|---------------------------------|
| **Resistencias divisor** | 10 kΩ (1/4W) | 2 | Divisor simétrico 2:1 para lectura de batería 18650 en pin A6 |
| **Resistencias LED** | 220 Ω (1/4W) | 3 | Limita corriente en pines PWM del LED RGB (`triggerFlash`) |
| **Pulsadores táctiles** | Pulsadores 6x6mm | 5 | Botones de menú (Start, Select, Up, Down, Pair) |
| **LED RGB** | 5mm Ánodo Común | 1 | Feedback visual (Wave, Morph, Solid, Flash) |

---

## Diagramas de Conexion

### Diagrama General

![Diagrama general del drum](./resource/diagram/drum/drumDiagram.png)

### Mapa de Pines Completo

| Pin Pro Micro | Funcion | Direccion | Notas |
|---------------|---------|-----------|-------|
| D2 | MUX S0 | OUTPUT | Control de canal bit 0 |
| D3 | MUX S1 | OUTPUT | Control de canal bit 1 |
| D4 | MUX S2 | OUTPUT | Control de canal bit 2 |
| D5 | MUX S3 / LED Rojo | OUTPUT | Compartido (PWM) |
| D6 | LED Verde | OUTPUT | PWM |
| D7 | Select | INPUT_PULLUP | Boton menu |
| D8 | Up | INPUT_PULLUP | Boton menu |
| D9 | NRF24 CE | OUTPUT | Chip Enable radio |
| D10 | NRF24 CSN | OUTPUT | Chip Select radio |
| D14/MISO | NRF24 MISO | INPUT | SPI |
| D15/SCLK | NRF24 SCK | OUTPUT | SPI |
| D16/MOSI | NRF24 MOSI | OUTPUT | SPI |
| A0 | MUX SIG | INPUT | Senal analogica del MUX |
| A1 | Down | INPUT_PULLUP | Boton menu |
| A2 | Pair | INPUT_PULLUP | Boton emparejamiento |
| A3 | LED Azul | OUTPUT | Digital (sin PWM) |
| A6 | Bateria | INPUT | Monitor de voltaje |

---

## Sistema de Energia

![Diagrama de energia](./resource/diagram/battery/batteryDiagram.png)

### Esquema de Conexion

```
+------------------+
|  BATERIAS 18650  |
|   (PARALELO)     |
|                  |
|  (+)----+----(+) |
|         |        |
|  (-)----+----(-)	|
+--------+---------+
         |
         | B+ / B-
         v
+------------------+
|     TP4056       |
|   (Cargador)     |
|                  |
|  USB-C <-- Carga |
|                  |
| OUT+ ----+       |
| OUT- ----|----+  |
+----------+----+--+
           |    |
           v    |
+----------+--+ |
|  SWITCH     | |
|  ON/OFF     | |
+------+------+ |
       |        |
       v        v
+------+--------+--+
|    Step-Up       |
|    Mini PFM      |
|                  |
|  IN+ <--- Switch |
|  IN- <--- OUT-   |
|                  |
|  OUT+ ---> 5V    |
|  OUT- ---> GND   |
+--------+---------+
         |
         v
+------------------+
|   PRO MICRO      |
|                  |
|  VCC <--- 5V     |
|  GND <--- GND    |
+------------------+
```

> **IMPORTANTE**: Las baterias van en PARALELO (3.7V), NO en serie (7.4V).

### Monitoreo de Bateria

El pin A6 lee el voltaje a traves de un divisor:

```cpp
#define BATTERY_CRITICAL_ADC  348   // ~3.4V - STOP
#define BATTERY_LOW_ADC       378   // ~3.7V - Warning
```

Cuando el voltaje cae bajo 3.4V:
1. Se activa `isBatteryCritical = true`
2. LED fijo en ROJO
3. Se detiene toda transmision
4. Protege las baterias de descarga profunda

---

## Sistema LED

![Diagrama LED Drum](./resource/diagram/led/ledIndicatorDrum.png)

### Conexion del LED RGB (Anodo Comun)

En el Pro Micro, los pines PWM son limitados. La conexion es diferente al Nano:

```
                 Pro Micro
                +---------+
                |         |
     +5V -------+-- VCC   |
                |         |
     LED Anodo -+----+    |
     (comun)    |    |    |
                |    |    |
     R (catodo) +--[220R]--D5  (PWM)
                |    |    |
     G (catodo) +--[220R]--D6  (PWM)
                |    |    |
     B (catodo) +--[220R]--A3  (Digital, sin PWM)
                |         |
                +---------+
```

### Logica Invertida (Anodo Comun)

| Valor PWM | Estado LED |
|-----------|------------|
| 255 | Apagado |
| 0 | Maximo brillo |
| 128 | 50% brillo |

### Limitacion del Pin Azul

El pin A3 no tiene PWM en el Pro Micro. El codigo usa un umbral digital:

```cpp
void setLED(uint8_t r, uint8_t g, uint8_t b) {
  analogWrite(PIN_LED_R_ALT, r);  // D5 - PWM
  analogWrite(PIN_LED_G, g);       // D6 - PWM
  digitalWrite(PIN_LED_B, (b > 127) ? HIGH : LOW);  // A3 - Digital
}
```

### Colores por Jugador

| ID | Color | RGB Display | PWM Anodo Comun |
|----|-------|-------------|-----------------|
| 0 | Blanco | (128,128,128) | (128,128,128) |
| P1 | Rojo | (255,0,0) | (0,255,255) |
| P2 | Azul | (0,0,255) | (255,255,0) |
| P3 | Verde | (0,255,0) | (255,0,255) |
| P4 | Magenta | (255,0,255) | (0,255,0) |

### Animaciones

| Animacion | Descripcion | Cuando |
|-----------|-------------|--------|
| ANIM_WAVE | Respiracion suave 2s | Buscando Hub |
| ANIM_MORPH | Transicion de color 1.5s | Al conectar |
| ANIM_HEARTBEAT | Pulso sutil cada 5s | Standby |
| ANIM_SOLID | Color fijo | Jugando |
| ANIM_DEAD_BATTERY | Rojo fijo | Bateria critica |
| ANIM_HIT_FLASH | Flash blanco breve | Al golpear pad |

---

## Multiplexor CD74HC4067

El multiplexor permite leer 16 entradas analogicas usando solo 5 pines.

![Diagrama del multiplexor](./resource/diagram/drum/muxDiagram.png)

### Conexion Fisica

```
CD74HC4067 (16-Channel MUX)
+-----------------------------------+
|                                   |
|  VCC -------- 5V                  |
|  GND -------- GND                 |
|  EN  -------- GND                 |  (Siempre habilitado)
|                                   |
|  S0  -------- D2                  |  Control bits
|  S1  -------- D3                  |
|  S2  -------- D4                  |
|  S3  -------- D5                  |
|                                   |
|  SIG -------- A0                  |  Señal analógica al MCU
|   |                               |
|  [100kΩ] (Bleed Pull-down)        |  Drena carga residual entre canales
|   |                               |
|  GND                              |
|                                   |
|  C0  <------- Snare (Caja)        |  Entradas de piezos filtrados
|  C1  <------- Tom1 (Amarillo)     |
|  C2  <------- Tom2 (Azul)         |
|  C3  <------- Tom3 (Naranja/HiHat) |
|  C4  <------- Cymbal (Verde)      |
|  C5  <------- Kick (Bombo analóg) |
|  C6-C15 <---- GND (Aterrizados)   |  OBLIGATORIO: Evita efecto antena
|                                   |
+-----------------------------------+
```

### Seleccion de Canal

El codigo selecciona cada canal con S0-S3:

```cpp
void selectMuxChannel(uint8_t channel) {
  digitalWrite(MUX_S0, channel & 0x01);        // Bit 0
  digitalWrite(MUX_S1, (channel >> 1) & 0x01); // Bit 1
  digitalWrite(MUX_S2, (channel >> 2) & 0x01); // Bit 2
  digitalWrite(MUX_S3, (channel >> 3) & 0x01); // Bit 3
}
```

| Canal | S3 | S2 | S1 | S0 | Pad | Estado Hardware |
|:-----:|:--:|:--:|:--:|:--:|:----|:---------------|
| 0 | 0 | 0 | 0 | 0 | Snare (Caja) | Conectado a piezo filtrado |
| 1 | 0 | 0 | 0 | 1 | Tom1 (Amarillo) | Conectado a piezo filtrado |
| 2 | 0 | 0 | 1 | 0 | Tom2 (Azul) | Conectado a piezo filtrado |
| 3 | 0 | 0 | 1 | 1 | Tom3 (Naranja) | Conectado a piezo filtrado |
| 4 | 0 | 1 | 0 | 0 | Cymbal (Verde) | Conectado a piezo filtrado |
| 5 | 0 | 1 | 0 | 1 | Kick (Bombo) | Conectado a piezo filtrado |
| 6-15 | - | - | - | - | Sin usar | **Conectados directo a GND** |

### Lectura de Canal con Doble Lectura (Anti-Ghosting)

```cpp
uint16_t readMuxChannel(uint8_t channel) {
  selectMuxChannel(channel);
  delayMicroseconds(2);       // Tiempo de estabilización de conmutación CMOS
  (void)analogRead(MUX_SIG);  // Lectura de descarte: drena carga capacitiva previa
  return analogRead(MUX_SIG); // Lectura real estabilizada
}
```

### Prevención de "Ghosting" (Falsos Dobles Golpes)

El CD74HC4067 y el circuito interno de Sample & Hold del ADC del microcontrolador presentan una pequeña capacitancia parásita (5 a 15 pF). Al golpear un pad (por ejemplo, el Snare en canal 0) a alta energía y conmutar inmediatamente al siguiente pad (canal 1), la carga eléctrica residual puede quedarse atrapada en el bus analógico `SIG`, provocando que el firmware detecte un falso golpe fantasma en el pad contiguo.

Se resuelve mediante dos técnicas complementarias:

1. **Solución por Hardware (Resistencia Bleed Pull-Down):**
   - Se instala una resistencia pull-down de entre **10 kΩ y 1 MΩ** (valor óptimo recomendado: **100 kΩ**, 1/4W) entre el pin `SIG` del multiplexor y Tierra (`GND`).
   - Esta resistencia drena a tierra cualquier voltaje residual en microsegundos tan pronto el multiplexor conmuta de canal, sin atenuar la sensibilidad del golpe.
2. **Solución por Software (Doble Lectura / Dummy Read):**
   - Tras conmutar los pines `S0-S3`, se ejecuta un primer `analogRead(MUX_SIG)` cuyo valor se descarta.
   - Esta lectura fuerza al condensador de muestreo interno del ADC del ATmega32U4 a cargarse/descargarse al nivel de impedancia del nuevo canal, de modo que la segunda lectura entrega el valor de tensión 100% puro y libre de crosstalk.

### Ruido en Canales Vacíos (Efecto Antena)

El multiplexor cuenta con 16 entradas analógicas, pero una batería típica solo utiliza de 5 a 6 canales (C0 a C5). Las entradas CMOS no conectadas quedan en un estado de **alta impedancia (flotantes)**, actuando físicamente como pequeñas antenas receptoras de interferencias electromagnéticas (EMI) generadas por la radio NRF24L01+, fuentes conmutadas Step-Up y cables cercanos. Este ruido se acopla capacitivamente por dentro del integrado hacia los canales activos.

- **Solución Obligatoria:** Conectar físicamente todos los canales no utilizados (**C6 al C15**) directamente a **GND (Tierra)** en la PCB o protoboard.
- **Verificación:** Si se realiza una lectura diagnóstica por Monitor Serie de los canales C6 a C15, deben reportar un **0 absoluto y plano**, garantizando inmunidad electromagnética total.

---

## Circuito de Piezos

Cada disco piezoelectrico necesita un circuito de proteccion.

![Diagrama de piezo](./resource/diagram/drum/piezoDiagram.png)

### Esquema de Acondicionamiento Profesional (Por cada Pad)

Este circuito de grado industrial sincroniza el hardware con la ventana de escaneo de alta velocidad (`PEAK_SCAN_WINDOW_US 800`) y el reloj del ADC acelerado a 1MHz (`ADCSRA = ... | 0x04`):

```
                     +---------------------------------------+
                     |         DISCO PIEZOELÉCTRICO          |
                     |                 27mm                  |
                     +-------------------+-------------------+
                                         | (+) Señal
                                         |
                                         +-------------------+
                                         |                   |
                                     +---+---+           +---+---+
                                     |  1 MΩ |           |  1 nF |  (Filtro Pasa-Bajos RC
                                     |       |           | (102) |   Constante ~1 ms)
                                     +---+---+           +---+---+
                                         |                   |
                                         +---------+---------+
                                                   |
                                               +---+---+
                                               |  1 kΩ |  (Resistencia limitadora de corriente)
                                               +---+---+
                                                   |
                                                   +---------+------------> Al canal del MUX (C0 - C5)
                                                   |         |
                                                 --+--     --+--
                                            5.1V  / \       / \  Schottky (1N5819 / BAT85)
                                           Zener ( Z )     ( S ) (Corta picos negativos AC < -0.3V)
                                                  ---       ---
                                                   |         |
                                                   +----+----+
                                                        |
                                                   (-) GND
```

### Función de Cada Componente en el Acondicionamiento

| Componente | Conexión | Función Técnica y Relación con el Código |
|------------|----------|------------------------------------------|
| **1 MΩ** | Paralelo al piezo | Drena la carga estática del piezo hacia GND. Permite que el umbral dinámico (`dynamicThreshold`) baje sincronizado con la caída física del voltaje. |
| **1 nF (102)** | Paralelo al piezo | Crea un filtro pasa-bajos pasivo ($RC$) que elimina interferencias y armónicos acústicos de alta frecuencia del plástico, optimizado para `PEAK_SCAN_WINDOW_US 800`. |
| **1 kΩ** | En serie a la salida | Limita la corriente instantánea del baquetazo antes de llegar a los diodos y al MUX, garantizando que los diodos recorten con precisión sin quemarse. |
| **Zener 5.1V** | Cátodo a señal, Ánodo a GND | Recorta picos positivos que superen los 5.1V, protegiendo las entradas analógicas del CD74HC4067 y del microcontrolador ATmega32U4. |
| **Schottky (1N5819 / BAT85)** | Cátodo a señal, Ánodo a GND | Recorta la oscilación inversa negativa (voltaje AC) producida por el rebote de la membrana piezoeléctrica, derivándola a GND y evitando cuelgues o lecturas espurias en el bus del multiplexor. |

---

## Pedal de Bombo

Tienes dos opciones para el pedal:

### Opcion A: Reed Switch (Recomendado)

![Diagrama Reed Switch](./resource/diagram/drum/reedSwitchDiagram.png)

```
      PEDAL (con iman)
          |
          v
    +-----+-----+
    |   IMAN    |
    +-----+-----+
          |
          | (Se acerca al presionar)
          v
    +-----+-----+
    | REED      |
    | SWITCH    |----> Canal C5 del MUX
    +-----+-----+
          |
         GND
```

**Ventajas:**
- Sin rebotes
- No necesita circuito adicional
- Muy duradero

**Configuracion en codigo:**
El Reed Switch actua como boton digital. Cuando el iman se acerca, cierra el circuito.

### Opcion B: Piezo

Usa el mismo circuito que los pads (1M + Zener).

**Ventajas:**
- Detecta intensidad del golpe

**Desventajas:**
- Necesita mucho acolchado
- Mas propenso a falsos positivos

---

## Arquitectura del Codigo

### Librerias

```cpp
#include <SPI.h>      // Comunicacion SPI
#include <RF24.h>     // Driver NRF24L01 (by TMRh20)
#include <EEPROM.h>   // Almacenamiento persistente
```

### Constantes Principales

```cpp
#define INSTRUMENT_TYPE     0x03      // Tipo: Drum
#define RF_CHANNEL          108       // Canal de radio
#define SCAN_INTERVAL_US    500       // 0.5ms = 2000Hz scan
#define TX_INTERVAL_US      2000      // 2ms = 500Hz transmision
#define PIEZO_THRESHOLD_MIN 30        // Minimo para detectar golpe
#define PIEZO_COOLDOWN_MS   30        // Debounce entre golpes
```

### Buffer Circular

El sistema almacena golpes en un buffer circular para manejar hits simultaneos:

```cpp
struct DrumHit {
  uint8_t pad;        // Cual pad (0-5)
  uint8_t velocity;   // Fuerza (0-255)
  uint32_t timestamp; // Cuando ocurrio
};

volatile DrumHit hitBuffer[8];
volatile uint8_t hitBufferHead = 0;
volatile uint8_t hitBufferTail = 0;
```

```
Buffer circular de 8 slots:

   tail                    head
     |                      |
     v                      v
+----+----+----+----+----+----+----+----+
| H0 | H1 | H2 |    |    |    |    |    |
+----+----+----+----+----+----+----+----+
  0    1    2    3    4    5    6    7

Cuando esta lleno, descarta el mas antiguo.
```

### Loop Principal

```cpp
void loop() {
  uint32_t nowMicros = micros();
  uint32_t nowMillis = millis();
  
  // PRIORIDAD 1: Escanear piezos (2000Hz)
  if (nowMicros - lastScanTime >= SCAN_INTERVAL_US) {
    scanPiezos();
    lastScanTime = nowMicros;
  }
  
  // PRIORIDAD 2: Verificar bateria (cada 5s)
  if (nowMillis - lastBatteryCheck >= BATTERY_CHECK_MS) {
    // Leer ADC y verificar umbral
  }
  
  // PRIORIDAD 3: Boton de pairing
  checkPairButton();
  
  // PRIORIDAD 4: Modo pairing
  if (isPairing) {
    handlePairing();
    return;
  }
  
  // PRIORIDAD 5: Transmitir datos (500Hz)
  if (isConnected && (nowMicros - lastTxTime >= TX_INTERVAL_US)) {
    transmitData();
    lastTxTime = nowMicros;
  }
  
  // PRIORIDAD 6: Animacion LED (50 FPS)
  if (nowMillis - lastAnimFrame >= ANIMATION_FRAME_MS) {
    updateAnimation();
    lastAnimFrame = nowMillis;
  }
}
```

### Flujo de Escaneo de Piezos

```
scanPiezos() @ 2000Hz
         |
         v
    +----+----+
    |  pad=0  |  (Snare)
    +----+----+
         |
   +-----+-----+
   |           |
cooldown?    no cooldown
   |           |
 skip          v
          +---------+
          | readMux |  Lee valor analogico
          +----+----+
               |
          +----+----+
          |         |
        < 30      >= 30  (threshold)
          |         |
        skip        v
               +----------+
               | velocity |  ADC / 4
               +----+-----+
                    |
                    v
               +----------+
               |  buffer  |  Agregar hit
               +----+-----+
                    |
                    v
               +----------+
               | pending  |  Marcar bit
               | PadHits  |
               +----------+
                    |
         +----------+----------+
         |                     |
         v                     v
    +----+-----+          +----+----+
    |  pad++   |          |  LED    |
    |  (0->5)  |          |  flash  |
    +----------+          +---------+
```

---

## Protocolo de Comunicacion

### Estructura del Paquete

**Paquete de Datos (2 bytes)**

```
+---------------------------+---------------------------+
|          Byte 0           |          Byte 1           |
+---------------------------+---------------------------+
| Botones + Pads (bitmap)   |         Reservado         |
+---------------------------+---------------------------+

Byte 0 - Mapeo de bits:
  Bit 7: Start
  Bit 6: Select
  Bit 5: Up
  Bit 4: Down
  Bit 3: Cymbal
  Bit 2: Tom3/HiHat
  Bit 1: Tom2
  Bit 0: Tom1

(Snare y Kick se mapean internamente)
```

### Flujo de Transmision

```
transmitData() @ 500Hz
         |
         v
+------------------+
|   readButtons()  |  Lee Start, Select, Up, Down
+--------+---------+
         |
         v
+------------------+
| Combinar botones |
| + pendingPadHits |
+--------+---------+
         |
         v
+------------------+
|  radio.write()   |  Envia 2 bytes
+--------+---------+
         |
    +----+----+
    |         |
 SUCCESS    FAIL
    |         |
    v         v
+-------+ +----------+
| read  | | Heartbeat|
| ACK   | | animation|
+---+---+ +----------+
    |
    v
+----------+
| Procesar |
| color    |
+----------+
```

### ACK Payload (del Hub)

El Hub puede enviar datos en la respuesta ACK:

```
+---------------------------+---------------------------+
|          Byte 0           |          Byte 1           |
+---------------------------+---------------------------+
|    [AnimID:4][ColorID:4]  |         Reservado         |
+---------------------------+---------------------------+
```

Cuando recibe un nuevo color:

```cpp
if (radio.isAckPayloadAvailable()) {
  uint8_t ackData[2];
  radio.read(ackData, 2);
  
  uint8_t colorId = ackData[0] & 0x0F;
  if (colorId != 0 && colorId != playerColor) {
    playerColor = colorId;
    targetColor = PLAYER_COLORS[colorId];
    setAnimation(ANIM_MORPH);  // Transicion suave
  }
}
```

---

## Sistema de Emparejamiento

### Almacenamiento en EEPROM

| Direccion | Tamano | Contenido |
|-----------|--------|-----------|
| 0x00 | 2 bytes | Magic "GH" (0x4748) |
| 0x02 | 2 bytes | Device ID unico |
| 0x04 | 1 byte | Player ID (1-4) |
| 0x05 | 1 byte | Color asignado |

### Proceso de Pairing

```
1. Mantener PAIR 3 segundos
         |
         v
2. isPairing = true
   LED: Wave blanco
         |
         v
3. Cambiar radio a PAIRING_PIPE
   Payload size = 4 bytes
         |
         v
4. Enviar cada 100ms:
   [0xAA, 0x03, ID_Lo, ID_Hi]
         |
    +----+----+
    |         |
  timeout   respuesta
  (30s)        |
    |          v
    v    +----------+
  exit   | Leer ACK |
         | [PID,Col]|
         +----+-----+
              |
              v
         +----------+
         | Guardar  |
         | EEPROM   |
         +----------+
              |
              v
         +----------+
         | Morph a  |
         | color    |
         +----------+
              |
              v
         +----------+
         | Cambiar  |
         | a pipe   |
         | jugador  |
         +----------+
```

### Codigo de Pairing

```cpp
void handlePairing() {
  // Timeout de 30 segundos
  if (millis() - pairingStart >= 30000) {
    exitPairingMode();
    return;
  }
  
  // Construir solicitud
  uint8_t request[4] = {
    0xAA,                      // Magic
    INSTRUMENT_TYPE,           // 0x03 = Drum
    (uint8_t)(deviceId & 0xFF),
    (uint8_t)(deviceId >> 8)
  };
  
  // Enviar
  bool success = radio.write(request, 4);
  
  if (success && radio.isAckPayloadAvailable()) {
    uint8_t response[2];
    radio.read(response, 2);
    
    if (response[0] >= 1 && response[0] <= 4) {
      playerId = response[0];
      playerColor = response[1];
      saveSettings();
      // Animacion y salir
    }
  }
  
  delay(100);  // Esperar antes de reintentar
}
```

---

## Calibracion

### Ajustar Sensibilidad

En el archivo `drum_controller.ino`:

```cpp
// Linea 85: Umbral minimo de deteccion
#define PIEZO_THRESHOLD_MIN   30
// Aumentar si hay golpes falsos
// Reducir si no detecta golpes suaves

// Linea 87: Tiempo entre golpes (debounce)
#define PIEZO_COOLDOWN_MS     30
// Aumentar si hay golpes dobles
// Reducir si pierde golpes rapidos

// Linea 88: Escala de velocidad
#define PIEZO_VELOCITY_SCALE  4
// Aumentar para menos sensibilidad
// Reducir para mas sensibilidad
```

### Valores Recomendados

| Estilo de juego | THRESHOLD | COOLDOWN | SCALE |
|-----------------|-----------|----------|-------|
| Casual | 40 | 40 | 4 |
| Normal | 30 | 30 | 4 |
| Competitivo | 20 | 20 | 3 |

---

## Subir el Codigo

### Requisitos

1. Arduino IDE instalado
2. Libreria **RF24 by TMRh20** (Library Manager)
3. Placa **Arduino Pro Micro** o compatible

### Pasos

1. Abrir `drum_controller.ino`
2. Seleccionar placa: **Arduino Leonardo** o **SparkFun Pro Micro**
3. Seleccionar procesador: **ATmega32U4 (5V, 16MHz)**
4. Seleccionar puerto COM
5. Click **Upload**

> El Pro Micro usa el mismo bootloader que el Leonardo.

### Verificar Funcionamiento

1. LED debe hacer Wave blanco al encender
2. Si parpadea rojo rapido: problema con radio
3. Si Wave funciona: listo para emparejar

---

## Solucion de Problemas

| Problema | Causa Probable | Solucion |
|----------|----------------|----------|
| LED parpadea rojo rapido | Radio no inicializa | Verificar SPI y adaptador 3.3V |
| No detecta golpes | Piezo mal conectado | Verificar soldadura y 1M |
| Golpes falsos constantes | Ruido electrico | Agregar Zener, aumentar threshold |
| Golpe doble en cada hit | Cooldown corto | Aumentar PIEZO_COOLDOWN_MS |
| Falso golpe en pad contiguo (Ghosting) | Carga residual en pin SIG / MUX | Instalar pull-down 100kΩ en SIG y usar doble lectura en código |
| Disparos erráticos o ruido general | Canales libres C6-C15 flotantes (antena) | Conectar físicamente pines C6 al C15 directo a GND |
| Pierde golpes rapidos | Cooldown largo | Reducir PIEZO_COOLDOWN_MS |
| Pedal no funciona | Iman mal posicionado | Ajustar distancia iman-reed |
| LED azul no funciona | Pin A3 sin PWM | Es normal, solo ON/OFF |
| No empareja | Hub no en modo pairing | Mantener PAIR en Hub 5 seg primero |
| Bateria se agota rapido | Step-Up ineficiente | Verificar modulo PFM |

---

## Expansion Futura

El multiplexor tiene 10 canales libres (C6-C15):

| Canal | Posible Uso |
|-------|-------------|
| C6 | Hi-Hat cerrado |
| C7 | Hi-Hat abierto |
| C8 | Ride |
| C9 | Crash adicional |
| C10-C15 | Pads extra, potenciometros |

---

