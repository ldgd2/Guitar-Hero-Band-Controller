# Guitarra / Bajo - Arduino Nano ATmega328P / ATmega328PB / ATmega32U4 (16 MHz)

Este módulo contiene el firmware inalámbrico para el controlador de guitarra y bajo sobre placas clásicas basadas en microcontroladores AVR de Microchip a **16 MHz**.

---

## Características de Rendimiento

- **Frecuencia de CPU:** 16 MHz
- **Resolución ADC Whammy:** 10 bits (0 - 1023 niveles) mapeados a 8 bits (0 - 255)
- **Conectividad:** Inalámbrica mediante ráfagas de 2 bytes a 2 Mbps hacia el Dongle Receptor
- **Alimentación:** 2x 18650 en paralelo + TP4056 + Step-Up 5V Mini PFM

---

## Mapa de Pines Completo

| Pin Arduino Nano | Función | Conexión / Periférico | Notas |
|:----------------:|---------|-----------------------|-------|
| **D2** | Fret Verde | Pulsador de traste a GND | `INPUT_PULLUP` |
| **D4** | Fret Rojo | Pulsador de traste a GND | `INPUT_PULLUP` |
| **D7** | Fret Amarillo | Pulsador de traste a GND | `INPUT_PULLUP` |
| **D8** | Fret Azul | Pulsador de traste a GND | `INPUT_PULLUP` |
| **A3** | Fret Naranja | Pulsador de traste a GND | `INPUT_PULLUP` |
| **A4** | Strum Up | Microswitch a GND | Barra rasgueo arriba |
| **A5** | Strum Down | Microswitch a GND | Barra rasgueo abajo |
| **A2** | Start | Pulsador de menú a GND | `INPUT_PULLUP` |
| **A0** | Whammy Bar | Potenciómetro de palanca | Lectura analógica 10-bit |
| **A1** | Botón Pair | Pulsador a GND | Vinculación (Hold 3s) |
| **D9** | NRF24 CE | Pin CE de la radio | Chip Enable |
| **D10** | NRF24 CSN | Pin CSN de la radio | Chip Select |
| **D11** | NRF24 MOSI | Pin MOSI de la radio | SPI Hardware |
| **D12** | NRF24 MISO | Pin MISO de la radio | SPI Hardware |
| **D13** | NRF24 SCK | Pin SCK de la radio | SPI Hardware |
| **A7** | Monitor Batería| Punto medio del divisor 2:1 | Lectura analógica 18650 |
| **D3, D5, D6**| LED RGB | Cátodos RGB (220Ω) | PWM Hardware |

---

## Instrucciones de Compilación y Flasheo

1. Abre el archivo [`guitar_nano_atmega.ino`](./guitar_nano_atmega.ino) en el Arduino IDE.
2. En `Herramientas -> Placa`, selecciona **Arduino Nano**.
3. En `Herramientas -> Procesador`:
   - Selecciona **ATmega328P** (o **ATmega328P (Old Bootloader)** si el upload falla).
4. Selecciona el puerto COM y pulsa **Subir**.
