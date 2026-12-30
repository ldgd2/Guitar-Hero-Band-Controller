# Guitarra / Bajo - Arduboard Nano LGT8F328P (32 MHz / 12-bit ADC)

Este módulo implementa el firmware del controlador de guitarra y bajo sobre el microcontrolador **LGT8F328P**:
- **Reloj a 32 MHz:** Doble de velocidad que un Nano tradicional para latencia nula en la lectura de trastes, rasgueo y transmisión por SPI.
- **ADC de 12 bits:** Suavidad y precisión máxima en el recorrido analógico de la palanca de Whammy (0-4095 niveles).
- **Alimentación de radio:** Conecta el pin de entrada del módulo AMS1117 (zócalo 3.3V del NRF24) al **pin de 5V** del LGT8F328P.

---

## Mapa de Pines Completo

| Pin Físico | Función | Conexión / Periférico | Notas |
|:----------:|---------|-----------------------|-------|
| **D2** | Fret Verde | Pulsador de traste a GND | `INPUT_PULLUP` |
| **D4** | Fret Rojo | Pulsador de traste a GND | `INPUT_PULLUP` |
| **D7** | Fret Amarillo | Pulsador de traste a GND | `INPUT_PULLUP` |
| **D8** | Fret Azul | Pulsador de traste a GND | `INPUT_PULLUP` |
| **A3** | Fret Naranja | Pulsador de traste a GND | `INPUT_PULLUP` |
| **A4** | Strum Up | Microswitch a GND | Barra rasgueo arriba |
| **A5** | Strum Down | Microswitch a GND | Barra rasgueo abajo |
| **A2** | Start | Pulsador de menú a GND | `INPUT_PULLUP` |
| **A0** | Whammy Bar | Potenciómetro (0-5V) | Lectura analógica 12-bit |
| **A1** | Botón Pair | Pulsador a GND | Emparejamiento (Hold 3s) |
| **D9** | NRF24 CE | Pin CE de la radio | Chip Enable |
| **D10** | NRF24 CSN | Pin CSN de la radio | Chip Select |
| **D11** | NRF24 MOSI | Pin MOSI de la radio | SPI Hardware |
| **D12** | NRF24 MISO | Pin MISO de la radio | SPI Hardware |
| **D13** | NRF24 SCK | Pin SCK de la radio | SPI Hardware |
| **5V** | VCC Radio | Entrada VCC del adaptador AMS1117 | **Alimentación recomendada para NRF24** |
| **A7** | Monitor Batería| Punto medio del divisor 2:1 | Lectura analógica 18650 |
| **D3, D5, D6**| LED RGB | Cátodos RGB (220Ω) | PWM Hardware |

---

## Configuración en Arduino IDE

1. Instala el paquete de tarjetas `lgt8fx`:
   `https://raw.githubusercontent.com/dbuezas/lgt8fx/master/package_lgt8fx_index.json`
2. En `Herramientas`, selecciona:
   - **Placa:** `LGT8F328P`
   - **Clock:** `32 MHz`
   - **Clock Source:** `Internal`
3. Selecciona el puerto COM y pulsa **Subir**.
