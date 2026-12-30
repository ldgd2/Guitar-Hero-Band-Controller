# Batería - Raspberry Pi Pico (RP2040)

Este módulo implementa el firmware para el microcontrolador **Raspberry Pi Pico (RP2040)** de doble núcleo ARM Cortex-M0+ a 133MHz. 

El RP2040 cuenta con un periférico USB nativo Full-Speed con soporte directo para múltiples endpoints y memoria de paquetes dedicada (DPRAM), lo que le permite alcanzar una tasa de sondeo estricta de **1000 Hz (1 ms)** tanto en modo cableado como servir de emisor de radio de altísima velocidad.

---

## Opciones de Conectividad

```
RP2040-RaspberryPiPico/
├── USB/          # Modo Cable Directo al PC (Gamepad USB HID nativo a 1000Hz)
└── WIRELESS/     # Modo Inalámbrico con NRF24L01+ conectado a SPI0
```

| Carpeta | Modo | Conexión al PC | Latencia | Características |
|---------|------|----------------|----------|-----------------|
| [`/USB`](./USB/) | **Wired USB** | Cable USB directo al PC | < 1 ms | 1000Hz USB HID nativo (`bInterval = 1`). Cero latencia por radio. |
| [`/WIRELESS`](./WIRELESS/) | **Inalámbrico** | Radio NRF24L01+ hacia Dongle | 1 - 2 ms | Transmisión de 2 bytes a 2Mbps. Totalmente inalámbrico con batería 18650. |

---

## Consideraciones Eléctricas Importantes (3.3V)

- **Lógica de 3.3V:** El RP2040 opera a 3.3V. Las señales analógicas que ingresan a los pines ADC (GP26, GP27, GP28) **nunca deben superar los 3.3V**.
- **Diodos Zener en los piezos:** Para el RP2040 se recomienda usar diodos Zener de **3.3V o 3.6V** (en lugar de 5.1V) para proteger las entradas del ADC.
- **Multiplexor CD74HC4067:** Aliméntalo a 3.3V (pin 36 del Pico / 3V3_OUT) o 5V con divisor de señal en SIG.

---

## Mapa de Pines Completo (RP2040)

| Pin Físico | GPIO | Función | Conexión / Periférico | Notas |
|:----------:|:----:|---------|-----------------------|-------|
| 4 | **GP2** | MUX S0 | CD74HC4067 S0 | Control Bit 0 |
| 5 | **GP3** | MUX S1 | CD74HC4067 S1 | Control Bit 1 |
| 6 | **GP4** | MUX S2 | CD74HC4067 S2 | Control Bit 2 |
| 7 | **GP5** | MUX S3 | CD74HC4067 S3 | Control Bit 3 |
| 31 | **GP26** | MUX SIG | CD74HC4067 SIG | ADC0 (Entrada analógica + pull-down 100kΩ) |
| 14 | **GP10** | Kick Digital | Interruptor de pedal a GND | Entrada digital de pedal |
| 9 | **GP6** | LED Rojo | Cátodo LED RGB (220Ω) | PWM por Hardware |
| 10 | **GP7** | LED Verde | Cátodo LED RGB (220Ω) | PWM por Hardware |
| 11 | **GP8** | LED Azul | Cátodo LED RGB (220Ω) | PWM por Hardware |
| 20 | **GP15** | Botón Pair | Pulsador a GND | Solo en modo WIRELESS |
| 21 | **GP16** | NRF24 MISO | MISO del módulo NRF24 | SPI0 RX (Solo WIRELESS) |
| 22 | **GP17** | NRF24 CE | CE del módulo NRF24 | Chip Enable (Solo WIRELESS) |
| 24 | **GP18** | NRF24 SCK | SCK del módulo NRF24 | SPI0 SCK (Solo WIRELESS) |
| 25 | **GP19** | NRF24 MOSI | MOSI del módulo NRF24 | SPI0 TX (Solo WIRELESS) |
| 26 | **GP20** | NRF24 CSN | CSN del módulo NRF24 | Chip Select (Solo WIRELESS) |
| 32 | **GP27** | Monitor Batería| Divisor resistivo 2:1 | ADC1 (Solo WIRELESS) |
| 36 | **3V3** | Alimentación | VCC del NRF24 y MUX | Salida 3.3V regulada |

---

## Diagrama Esquemático

```
                    +--------------------+
                    | RASPBERRY PI PICO  |
                    |      (RP2040)      |
                    |                    |
(Al PC / USB) <==== | Micro-USB [Native] |  <-- En modo USB: 1000Hz HID Directo
                    |                    |
   [CD74HC4067]     |                    |      [NRF24L01+ (Solo Wireless)]
   S0, S1, S2, S3 <-+ GP2, GP3, GP4, GP5 |
   SIG (ADC0) <-----+ GP26               +----> GP17 (CE), GP20 (CSN)
                    |                    +----> GP16 (MISO), GP18 (SCK), GP19 (MOSI)
   [Pedal Bombo] <--+ GP10               |
   [LED RGB PWM] <--+ GP6, GP7, GP8      |
                    +--------------------+
```

---

## Compilación en Arduino IDE con `arduino-pico`

1. Instala el core de Raspberry Pi Pico en Arduino IDE mediante el Administrador de Placas (URL de placas adicionales):
   `https://github.com/earlephilhower/arduino-pico/releases/download/global/package_rp2040_index.json`
2. Selecciona **Raspberry Pi Pico**.
3. En `Herramientas -> USB Stack`, asegúrate de seleccionar **Adafruit TinyUSB**.
4. Pulsa **Subir** (o pon la placa en modo BOOTSEL para cargar el `.uf2`).
