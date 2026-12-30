# Batería - Arduino Pro Micro (ATmega32U4)

Este módulo implementa el controlador de batería utilizando el microcontrolador **Arduino Pro Micro (ATmega32U4 a 16MHz, 5V)**. Gracias a su transceptor USB integrado en silicio, este microcontrolador puede funcionar tanto en modo **Cable Directo (USB HID nativo)** como en modo **Inalámbrico 2.4GHz**.

---

## Opciones de Conectividad

| Carpeta | Modo | Conexión al PC | Latencia | Requisitos |
|---------|------|----------------|----------|------------|
| [`/USB`](./USB/) | **Wired USB** | Cable Micro-USB directo | < 1 ms | Librería `HID-Project` |
| [`/WIRELESS`](./WIRELESS/) | **Inalámbrico** | Radio NRF24L01+ hacia Dongle | 1 - 2 ms | NRF24L01+ y Dongle USB |

---

## Mapa de Pines Completo (Pro Micro)

> **ATENCIÓN:** En el ATmega32U4, los pines de hardware SPI están en **D14 (MISO), D15 (SCK) y D16 (MOSI)**, no en D11-D13 como en el Nano.

| Pin Pro Micro | Función | Conexión / Periférico | Notas |
|:-------------:|---------|-----------------------|-------|
| **D2** | MUX S0 | CD74HC4067 Pin S0 | Control Bit 0 |
| **D3** | MUX S1 | CD74HC4067 Pin S1 | Control Bit 1 |
| **D4** | MUX S2 | CD74HC4067 Pin S2 | Control Bit 2 |
| **D5** | MUX S3 | CD74HC4067 Pin S3 | Control Bit 3 (PWM disponible) |
| **A0 (D18)** | MUX SIG | CD74HC4067 Pin SIG | Señal analógica (+ pull-down 100kΩ a GND) |
| **D6** | LED Verde | Cátodo LED RGB (resistencia 220Ω) | PWM por Hardware |
| **A3 (D21)** | LED Azul | Cátodo LED RGB (resistencia 220Ω) | Control digital ON/OFF |
| **D5 / Raw** | LED Rojo | Cátodo LED RGB (resistencia 220Ω) | Compartido |
| **D7** | Select | Pulsador a GND | Botón de Menú (`INPUT_PULLUP`) |
| **D8** | Up | Pulsador a GND | Botón de Menú (`INPUT_PULLUP`) |
| **A1 (D19)** | Down | Pulsador a GND | Botón de Menú (`INPUT_PULLUP`) |
| **D6 / D10** | Start | Pulsador a GND | Botón de Menú (`INPUT_PULLUP`) |
| **D12** | Kick Digital | Interruptor de pie (Pedal) a GND | Entrada de pedal opcional directo |
| **D9** | NRF24 CE | Pin CE del módulo NRF24 | Solo en modo WIRELESS |
| **D10** | NRF24 CSN | Pin CSN del módulo NRF24 | Solo en modo WIRELESS |
| **D14** | NRF24 MISO | Pin MISO del módulo NRF24 | Bus SPI Hardware |
| **D15** | NRF24 SCK | Pin SCK del módulo NRF24 | Bus SPI Hardware |
| **D16** | NRF24 MOSI | Pin MOSI del módulo NRF24 | Bus SPI Hardware |
| **A2 (D20)** | Pair Button | Pulsador a GND | Solo en modo WIRELESS (Hold 3s) |
| **A6 (D4/Raw)**| Monitor Batería| Divisor resistivo 2:1 a batería | Solo en modo WIRELESS (18650) |

---

## Diagrama Esquemático

```
                    +--------------------+
                    | ARDUINO PRO MICRO  |
                    |    (ATmega32U4)    |
                    |                    |
(Al PC / USB) <==== | Micro-USB [D+/D-]  |  <-- En modo USB: Plug & Play
                    |                    |
   [CD74HC4067]     |                    |      [NRF24L01+ (Solo Wireless)]
   S0, S1, S2, S3 <-+ D2, D3, D4, D5     |
   SIG (A0) <-------+ A0                 +----> D9 (CE), D10 (CSN)
                    |                    +----> D14 (MISO), D15 (SCK), D16 (MOSI)
   [Pedal Bombo] <--+ D12                |
   [LED RGB] <------+ D5, D6, A3         |
                    +--------------------+
```

---

## Instrucciones de Compilación y Flasheo

1. Abre el Arduino IDE.
2. Si usas el modo USB, instala la librería **HID-Project** desde el Gestor de Librerías (`Sketch -> Include Library -> Manage Libraries -> Buscar "HID-Project" de NicoHood`).
3. En `Herramientas -> Placa`:
   - Selecciona **Arduino Leonardo** o **SparkFun Pro Micro**.
4. En `Herramientas -> Procesador` (si usas SparkFun):
   - Selecciona **ATmega32U4 (5V, 16 MHz)**.
5. Selecciona el puerto COM y pulsa **Subir (Upload)**.
