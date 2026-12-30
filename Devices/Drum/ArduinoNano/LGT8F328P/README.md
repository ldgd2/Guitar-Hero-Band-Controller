# Batería - Arduboard Nano LGT8F328P (32 MHz / 12-bit ADC)

El microcontrolador **LGT8F328P** es el ganador absoluto para el controlador de batería en formato Nano:
- **Reloj a 32 MHz:** Opera al doble de frecuencia que un Arduino tradicional (16 MHz), reduciendo el tiempo de ejecución a la mitad y garantizando **latencia cero** al conmutar canales en el multiplexor CD74HC4067 y transmitir ráfagas por SPI al NRF24L01+.
- **ADC de 12 bits (4096 niveles):** Proporciona 4 veces más resolución que el ADC estándar de 10 bits (1024 niveles). Esto permite capturar la curva de impacto mecánico del disco piezoeléctrico con máxima fidelidad dinámica (rolls suaves vs golpes fuertes).
- **Alimentación del módulo de radio:** Conecta la entrada del adaptador AMS1117 (zócalo de 3.3V del NRF24L01+) directamente al **pin de 5V** del LGT8F328P para suministrar corriente limpia y estable durante las ráfagas RF.

---

## Mapa de Pines (LGT8F328P)

| Pin Físico | Función | Conexión / Periférico | Notas |
|:----------:|---------|-----------------------|-------|
| **D2** | MUX S0 | CD74HC4067 S0 | Control Bit 0 |
| **D3** | MUX S1 | CD74HC4067 S1 | Control Bit 1 |
| **D4** | MUX S2 | CD74HC4067 S2 | Control Bit 2 |
| **D5** | MUX S3 | CD74HC4067 S3 | Control Bit 3 |
| **A0** | MUX SIG | CD74HC4067 SIG | **Lectura analógica 12-bit (0-4095)** + pull-down 100kΩ a GND |
| **D9** | NRF24 CE | Pin CE de la radio | Chip Enable |
| **D10** | NRF24 CSN | Pin CSN de la radio | Chip Select |
| **D11** | NRF24 MOSI | Pin MOSI de la radio | SPI Hardware |
| **D12** | NRF24 MISO | Pin MISO de la radio | SPI Hardware |
| **D13** | NRF24 SCK | Pin SCK de la radio | SPI Hardware |
| **A2** | Botón Pair | Pulsador a GND | Emparejamiento (Hold 3s) |
| **A6** | Monitor Batería| Punto medio del divisor 2:1 | Lectura analógica 18650 |
| **5V** | VCC Radio | Entrada VCC del adaptador AMS1117 | **Alimentación recomendada para NRF24** |
| **GND** | Tierra | Común a todo el circuito | Tierra común |

---

## Diagrama Esquemático

```
                    +--------------------+
                    |  LGT8F328P (32MHz) |
                    |                    |
   [CD74HC4067]     |                    |      [NRF24L01+ con Adaptador AMS1117]
   S0, S1, S2, S3 <-+ D2, D3, D4, D5     +----> 5V (Alimenta entrada del AMS1117)
   SIG (12-bit) <---+ A0                 +----> D9 (CE), D10 (CSN)
                    |                    +----> D11 (MOSI), D12 (MISO), D13 (SCK)
   [Botón Pair] <---+ A2                 |
   [Batería Div] <--+ A6                 |
   [LED RGB] <------+ D5, D6, A3         |
                    +--------------------+
```

---

## Configuración del Arduino IDE para LGT8F328P

1. Abre el Arduino IDE y ve a `Archivo -> Preferencias`.
2. En *Gestor de URLs Adicionales de Tarjetas*, agrega:
   ```
   https://raw.githubusercontent.com/dbuezas/lgt8fx/master/package_lgt8fx_index.json
   ```
3. Ve a `Herramientas -> Placa -> Gestor de Tarjetas`, busca **LGT8fx** e instálalo.
4. En el menú `Herramientas`, configura:
   - **Placa:** `LGT8F328P`
   - **Clock Source:** `Internal (32MHz)`
   - **Clock:** `32 MHz`
   - **Variant:** `328P-LQFP32 (e.g. MiniEVB nano-style)`
5. Selecciona el puerto COM y pulsa **Subir**.
