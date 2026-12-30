# Guitarra / Bajo - Raspberry Pi Pico (RP2040)

Este módulo implementa el firmware para el controlador de guitarra y bajo utilizando el microcontrolador **Raspberry Pi Pico (RP2040)** de doble núcleo ARM Cortex-M0+ a 133MHz.

Permite elegir entre dos modos de funcionamiento: **Cable USB Directo a 1000Hz (Gamepad HID nativo)** o **Inalámbrico 2.4GHz hacia el Dongle Receptor**.

---

## Opciones de Conectividad

```
RP2040-RaspberryPiPico/
├── USB/          # Modo Cable Directo: Gamepad USB HID nativo a 1000Hz (Sub-1ms)
└── WIRELESS/     # Modo Inalámbrico: Transmisor NRF24L01+ hacia el Dongle
```

| Carpeta | Modo | Conexión al PC | Latencia | Características |
|---------|------|----------------|----------|-----------------|
| [`/USB`](./USB/) | **Wired USB** | Cable USB directo al PC | < 1 ms | 1000Hz USB HID nativo (`bInterval = 1`). Plug & Play. |
| [`/WIRELESS`](./WIRELESS/) | **Inalámbrico** | Radio NRF24L01+ hacia Dongle | 1 - 2 ms | Transmisión de 2 bytes a 2Mbps. Batería 18650 recargable. |

---

## Mapa de Pines Completo (RP2040)

| Pin Físico | GPIO | Función | Conexión / Periférico | Notas |
|:----------:|:----:|---------|-----------------------|-------|
| 4 | **GP2** | Fret Verde | Pulsador de traste a GND | `INPUT_PULLUP` |
| 5 | **GP3** | Fret Rojo | Pulsador de traste a GND | `INPUT_PULLUP` |
| 6 | **GP4** | Fret Amarillo | Pulsador de traste a GND | `INPUT_PULLUP` |
| 7 | **GP5** | Fret Azul | Pulsador de traste a GND | `INPUT_PULLUP` |
| 9 | **GP6** | Fret Naranja | Pulsador de traste a GND | `INPUT_PULLUP` |
| 10 | **GP7** | Strum Up | Microswitch a GND | Barra rasgueo arriba |
| 11 | **GP8** | Strum Down | Microswitch a GND | Barra rasgueo abajo |
| 12 | **GP9** | Botón Start | Pulsador de menú a GND | `INPUT_PULLUP` |
| 31 | **GP26** | Whammy Bar | Potenciómetro (3.3V a GND) | ADC0 (Entrada analógica 0-3.3V) |
| 20 | **GP15** | Botón Pair | Pulsador a GND | Solo en modo WIRELESS |
| 21 | **GP16** | NRF24 MISO | MISO del módulo NRF24 | SPI0 RX (Solo WIRELESS) |
| 22 | **GP17** | NRF24 CE | CE del módulo NRF24 | Chip Enable (Solo WIRELESS) |
| 24 | **GP18** | NRF24 SCK | SCK del módulo NRF24 | SPI0 SCK (Solo WIRELESS) |
| 25 | **GP19** | NRF24 MOSI | MOSI del módulo NRF24 | SPI0 TX (Solo WIRELESS) |
| 26 | **GP20** | NRF24 CSN | CSN del módulo NRF24 | Chip Select (Solo WIRELESS) |
| 32 | **GP27** | Monitor Batería| Divisor resistivo 2:1 | ADC1 (Solo WIRELESS) |
| 16 | **GP12** | LED Rojo | Cátodo LED RGB (220Ω) | PWM por Hardware |
| 17 | **GP13** | LED Verde | Cátodo LED RGB (220Ω) | PWM por Hardware |
| 19 | **GP14** | LED Azul | Cátodo LED RGB (220Ω) | PWM por Hardware |

---

## Diagrama Esquemático

```
                    +--------------------+
                    | RASPBERRY PI PICO  |
                    |      (RP2040)      |
                    |                    |
(Al PC / USB) <==== | Micro-USB [Native] |  <-- En modo USB: Gamepad 1000Hz
                    |                    |
   [Trastes 5x] <---+ GP2, GP3, GP4,     |      [NRF24L01+ (Solo Wireless)]
   [            ] <-+ GP5, GP6           +----> GP17 (CE), GP20 (CSN)
   [Strum Up/Dn] <--+ GP7, GP8           +----> GP16 (MISO), GP18 (SCK), GP19 (MOSI)
   [Botón Start] <--+ GP9                |
   [Whammy Pot] <---+ GP26 (ADC0)        |
                    +--------------------+
```

---

## Instrucciones de Compilación y Flasheo

1. En Arduino IDE, instala el core `arduino-pico` de Earle Philhower.
2. Selecciona **Raspberry Pi Pico**.
3. En `Herramientas -> USB Stack`, selecciona **Adafruit TinyUSB**.
4. Pulsa **Subir** para flashear por USB.
