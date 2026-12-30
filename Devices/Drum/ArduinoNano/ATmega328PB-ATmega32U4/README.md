# Batería - Arduino Nano ATmega328P / ATmega328PB / ATmega32U4 (16 MHz)

Este submódulo contiene el firmware para las placas tradicionales basadas en la arquitectura clásica AVR de Microchip/Atmel a **16 MHz**:
- **ATmega328P:** El microcontrolador estándar de los Arduino Nano V3 tradicionales y clones con CH340.
- **ATmega328PB:** Versión mejorada con puertos periféricos adicionales (utilizable con MiniCore).
- **ATmega32U4:** Versiones compactas estilo Nano/Micro de 16MHz.

---

## Características de Rendimiento

- **Frecuencia de CPU:** 16 MHz
- **Resolución ADC:** 10 bits (0 - 1023 niveles)
- **Aceleración ADC por Hardware:** El firmware modifica el registro `ADCSRA` asignando el preescalador en 16 para obtener un reloj de ADC de 1 MHz. Esto reduce el tiempo de cada conversión de **104 µs a solo 13 µs**.
- **Conectividad:** Inalámbrica mediante ráfagas de 2 bytes a 2 Mbps hacia el Dongle Receptor.

---

## Mapa de Pines Completo

| Pin Físico | Función | Conexión / Periférico | Notas |
|:----------:|---------|-----------------------|-------|
| **D2** | MUX S0 | CD74HC4067 S0 | Control Bit 0 |
| **D3** | MUX S1 | CD74HC4067 S1 | Control Bit 1 (PWM) |
| **D4** | MUX S2 | CD74HC4067 S2 | Control Bit 2 |
| **D5** | MUX S3 | CD74HC4067 S3 | Control Bit 3 (PWM) |
| **A0** | MUX SIG | CD74HC4067 SIG | Entrada analógica con pull-down 100kΩ a GND |
| **D9** | NRF24 CE | Pin CE de la radio | Chip Enable |
| **D10** | NRF24 CSN | Pin CSN de la radio | Chip Select |
| **D11** | NRF24 MOSI | Pin MOSI de la radio | SPI Hardware |
| **D12** | NRF24 MISO | Pin MISO de la radio | SPI Hardware |
| **D13** | NRF24 SCK | Pin SCK de la radio | SPI Hardware |
| **A2** | Botón Pair | Pulsador a GND | Emparejamiento (Hold 3s) |
| **A6** | Monitor Batería| Punto medio del divisor 2:1 | Lectura analógica 18650 |
| **D6** | LED Rojo | Cátodo LED RGB (220Ω) | PWM por Hardware |
| **A3** | LED Azul | Cátodo LED RGB (220Ω) | Salida digital |

---

## Instrucciones de Compilación y Flasheo

1. Abre el archivo [`drum_nano_atmega.ino`](./drum_nano_atmega.ino) en el Arduino IDE.
2. En `Herramientas -> Placa`, selecciona **Arduino Nano**.
3. En `Herramientas -> Procesador`:
   - Si tu placa es reciente: selecciona **ATmega328P**.
   - Si la subida arroja error de sincronización (`stk500_getsync()`): selecciona **ATmega328P (Old Bootloader)**.
4. Selecciona el puerto COM y pulsa **Subir**.
