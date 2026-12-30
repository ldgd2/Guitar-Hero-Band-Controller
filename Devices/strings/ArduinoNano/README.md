# Guitarra / Bajo - Arduino Nano

El controlador de guitarra y bajo en formato Nano se divide en dos arquitecturas según el chip que monte tu placa:

```
ArduinoNano/
├── LGT8F328P/                  # Arduboard Nano a 32 MHz con ADC de 12 bits (Recomendado)
│   ├── guitar_nano_lgt8f328p.ino # Firmware de alto rendimiento para LGT8F328P
│   └── README.md               # Guía, configuración a 32MHz y conexión AMS1117
└── ATmega328PB-ATmega32U4/     # Placas clásicas a 16 MHz con ADC de 10 bits
    ├── guitar_nano_atmega.ino  # Firmware para ATmega328P / ATmega328PB / ATmega32U4
    └── README.md               # Guía, selección de procesador y bootloader
```

---

## Comparativa Técnica

| Característica | Arduboard LGT8F328P | Nano Clásico (ATmega328P/PB/32U4) |
| :--- | :--- | :--- |
| **Frecuencia de Reloj** | **32 MHz** (Doble de velocidad) | 16 MHz |
| **Resolución del ADC Whammy**| **12 bits (4096 niveles)** | 10 bits (1024 niveles) |
| **Latencia de Escaneo** | Sub-microsegundos por ciclo | ~13 µs por ciclo analógico |
| **Alimentación NRF24** | Pin 5V al módulo AMS1117 | Pin 5V al módulo AMS1117 |
| **Enlace Inalámbrico** | NRF24L01+ a 2Mbps hacia Dongle | NRF24L01+ a 2Mbps hacia Dongle |

---

## Subdirectorios y Firmware

- 🚀 [Ir a la carpeta **LGT8F328P (32 MHz)**](./LGT8F328P/)
- ⚡ [Ir a la carpeta **ATmega328PB-ATmega32U4 (16 MHz)**](./ATmega328PB-ATmega32U4/)
