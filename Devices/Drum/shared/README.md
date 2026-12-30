# Drum Shared Firmware - Arquitectura Modular

El firmware de bateria esta dividido en modulos independientes. `DrumInput`
es solo la fachada: configura todo a partir de un `DrumKitConfig` y delega.

## Estructura

```
shared/
├── DrumInput.h/.cpp   Fachada: begin() / scanPiezos() / readPacket() / serial
├── DrumKit.h/.cpp     DrumKitConfig + factories (kit por defecto y legacy)
├── adc/
│   ├── IAnalogSampler.h  Interfaz: readChannel(channel)
│   ├── AnalogMux.*       74HC4051/4067: N canales -> 1 pin ADC
│   ├── MCP3008.*         ADC SPI 10-bit por software (8 canales dedicados)
│   └── InternalAdc.h     analogRead() directo en pines del MCU
├── dsp/
│   ├── PadChannel.*  DSP por canal: deteccion de ataque + anti-rebote
│   └── PadBank.*     N pads, estado 100% independiente por pad
└── input/
    ├── KickManager.* N kicks: cada uno ANALOG (piezo) o DIGITAL (switch)
    └── ButtonManager.* Botones de menu (START/SELECT/UP/DOWN), aislados
```

## Como definir tu kit

En el `.ino`, en vez de `drum.begin()`, construye un `DrumKitConfig`:

```cpp
#include "../../shared/DrumInput.h"

void setup() {
  DrumKitConfig cfg = makeDefaultDrumKit();   // base: 6 pads mux + kick switch

  // Ejemplo: 5 pads + kick ANALOGICO (piezo) en canal mux 5
  cfg.numPads = 5;
  cfg.kicks[0].type   = HIT_TYPE_ANALOG;
  cfg.kicks[0].source = 5;                    // canal ADC del pedal
  cfg.kicks[0].thresholdMin = 75;
  cfg.kicks[0].thresholdMax = 950;
  cfg.kicks[0].outBit  = 7;                   // sigue siendo el boton kick

  drum.begin(cfg);
}
```

### Reglas

- `pads[i].adcChannel` / `kicks[i].source` (analog) = canal del sampler activo:
  mux -> 0-15, MCP3008 -> 0-7, INTERNAL -> numero de pin analogico.
- `outBit` (2..15) decide que bit del packet enciende el hit. Dos entradas
  fisicas pueden compartir `outBit` (ej. pedal switch + piezo en el kick).
  Bits 2-7 van en `byte0` (layout GH estandar), bits 8-15 en `byte1`.
- `HIT_TYPE_DIGITAL` usa `source` = pin GPIO (a GND, pull-up interno) y
  `velocity` fija. `HIT_TYPE_ANALOG` usa DSP de ataque igual que un pad.

### ADC MCP3008 (tus componentes)

```cpp
cfg.adcType = DRUM_ADC_MCP3008;
cfg.mcpCs = 10; cfg.mcpSck = 16; cfg.mcpMosi = 17; cfg.mcpMiso = 14; // ejemplo
// cada pad/kick analogico usa su propio CH0..CH7 - sin mux
```

El MCP3008 se controla por software SPI (sin librerias). Con 6 canales la
conversion completa cuesta ~100-180us, igual que el mux pero sin transitorios
de conmutacion. En RP2040 ademas evitas el ADC interno ruidoso del Pico.

## Latencia: filosofia zero-lag

- Deteccion por ATAQUE: threshold break -> ventana de pico de 800us -> hit.
  Nunca se espera a que la señal decaiga (eso era lo que hacia lag al codigo
  tipo MIDI/peak-buffer).
- Anti-rebote por canal: tras un hit, el threshold sube al 45% del pico y
  decae en `retriggerMs`. Solo afecta al pad golpeado; los demas siguen
  listos para combos completos.
- Escaneo cada 500us (2000Hz). Digital kicks se leen en el mismo ciclo.
- `CMD:CALIBRATE` por serial muestrea ~400ms el ruido de cada canal y ajusta
  `thresholdMin` automaticamente (dev only, bloquea el loop brevemente).

## Protocolo serial (dev mode)

```
CMD:DEV_ENTER / CMD:DEV_EXIT     activa logs HIT:id:velocidad:pico
CMD:CALIBRATE                     auto-calibracion de thresholds
CMD:SET_THRESH:<hitId>:<min>      ajusta thresholdMin de un hit
CMD:TEST_HIT:<hitId>              inyecta un hit de prueba
```

`hitId`: pads = 0..numPads-1, kicks = numPads..numPads+numKicks-1.
