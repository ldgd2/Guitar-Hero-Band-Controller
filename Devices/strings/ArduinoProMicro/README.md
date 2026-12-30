# Guitarra / Bajo - Arduino Pro Micro (ATmega32U4)

Este módulo implementa el controlador de guitarra y bajo utilizando el microcontrolador **Arduino Pro Micro (ATmega32U4 a 16MHz, 5V)**.

Permite elegir entre dos modos de funcionamiento: **Cable USB Directo (Gamepad HID nativo)** o **Inalámbrico 2.4GHz hacia el Dongle Receptor**.

---

## Opciones de Conectividad

| Carpeta | Modo | Conexión al PC | Latencia | Requisitos |
|---------|------|----------------|----------|------------|
| [`/USB`](./USB/) | **Wired USB** | Cable Micro-USB directo | < 1 ms | Librería `HID-Project` |
| [`/WIRELESS`](./WIRELESS/) | **Inalámbrico** | Radio NRF24L01+ hacia Dongle | 1 - 2 ms | NRF24L01+ y Dongle USB |

---

## Mapa de Pines Completo (Pro Micro)

| Pin Pro Micro | Función | Conexión / Periférico | Notas |
|:-------------:|---------|-----------------------|-------|
| **D2** | Fret Verde | Pulsador de traste a GND | Entrada digital (`INPUT_PULLUP`) |
| **D3** | Fret Rojo | Pulsador de traste a GND | Entrada digital (`INPUT_PULLUP`) |
| **D4** | Fret Amarillo | Pulsador de traste a GND | Entrada digital (`INPUT_PULLUP`) |
| **D5** | Fret Azul | Pulsador de traste a GND | Entrada digital (`INPUT_PULLUP`) |
| **D6** | Fret Naranja | Pulsador de traste a GND | Entrada digital (`INPUT_PULLUP`) |
| **D7** | Strum Up | Interruptor mecánico / clicker | Barra de rasgueo arriba |
| **D8** | Strum Down | Interruptor mecánico / clicker | Barra de rasgueo abajo |
| **A1** | Botón Start / Pair | Pulsador a GND | Menú / Vinculación inalámbrica |
| **A0** | Whammy Bar | Potenciómetro de palanca | Entrada analógica (0 a 1023) |
| **D9** | NRF24 CE | Pin CE del módulo NRF24 | Solo en modo WIRELESS |
| **D10** | NRF24 CSN | Pin CSN del módulo NRF24 | Solo en modo WIRELESS |
| **D14** | NRF24 MISO | Pin MISO del módulo NRF24 | SPI Hardware (Solo WIRELESS) |
| **D15** | NRF24 SCK | Pin SCK del módulo NRF24 | SPI Hardware (Solo WIRELESS) |
| **D16** | NRF24 MOSI | Pin MOSI del módulo NRF24 | SPI Hardware (Solo WIRELESS) |
| **A3** | Monitor Batería| Divisor resistivo 2:1 a batería | Solo en modo WIRELESS (18650) |

---

## Diagrama Esquemático

```
                    +--------------------+
                    | ARDUINO PRO MICRO  |
                    |    (ATmega32U4)    |
                    |                    |
(Al PC / USB) <==== | Micro-USB [Native] |  <-- En modo USB: Gamepad directo
                    |                    |
   [Trastes 5x] <---+ D2, D3, D4, D5, D6 |
   [Strum Up/Dn] <--+ D7, D8             |      [NRF24L01+ (Solo Wireless)]
   [Whammy Pot] <---+ A0                 +----> D9 (CE), D10 (CSN)
   [Start / Pair] <-+ A1                 +----> D14 (MISO), D15 (SCK), D16 (MOSI)
                    +--------------------+
```

---

## Instrucciones de Compilación y Flasheo

1. Abre el Arduino IDE.
2. Si usas el modo USB, instala la librería **HID-Project** desde el Gestor de Librerías.
3. En `Herramientas -> Placa`, selecciona **Arduino Leonardo** o **SparkFun Pro Micro**.
4. En `Herramientas -> Procesador`, selecciona **ATmega32U4 (5V, 16 MHz)**.
5. Selecciona el puerto COM y pulsa **Subir**.
