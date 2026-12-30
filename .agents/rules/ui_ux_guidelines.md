# Reglas de UI/UX y Redacción de Interfaces (UX Writing)

Este proyecto debe seguir estándares estrictos de diseño profesional, sobrio, accesible y centrado en el usuario.

---

## 1. Ocultar el Backend y el Hardware (Hablar en humano)
El usuario solo necesita saber **qué pasó** y **qué debe hacer**, no cómo está construido el sistema internamente.
- NUNCA expongas nombres de chips internos, microcontroladores del dongle, frecuencias de muestreo o detalles de sockets en el texto principal de la interfaz.
- Los detalles técnicos profundos van exclusivamente en la consola de depuración / terminal de logs para técnicos o desarrolladores.

- **Incorrecto:** "Dongle RP2040 configurado exitosamente a 1000 Hz. Listo para enlazar."
- **Correcto:** "Receptor conectado. Presiona el botón para emparejar."

- **Incorrecto:** "Error: Violación de la llave foránea en PostgreSQL al intentar eliminar el registro."
- **Correcto:** "No se puede eliminar este elemento porque está en uso."

---

## 2. Cero Emojis y Cero Símbolos ASCII como Iconos
- **PROHIBIDO** el uso de emojis (ej. 🚀, ✨, 🤖, 🎸, 🥁, 🔧, ⚙, 📋, ⚡, 📖, 🔊, 🔇) en títulos, botones, estados, pestañas o alertas.
- **PROHIBIDO** el uso de caracteres o glifos ASCII/Unicode como sustitutos de iconos (ej. ▶, ▷, ▾, ▲, ▼, ✓, ✕, ★, ♥, ♡).
- **ÚNICO MÉTODO PERMITIDO:** Iconos vectoriales SVG limpios importados desde el sistema de diseño (`UiIcons.jsx` o SVG inline/assets).
- El tono debe ser **neutral, directo e invisible**. Sin exclamaciones excesivas ni frases condescendientes ("¡Ups!", "¡Genial!", "¡Listo, campeón!").

- **Incorrecto:** "¡Ups! 😅 Parece que el socket TCP se cerró inesperadamente 🔌."
- **Correcto:** "Se perdió la conexión. Reintentando..."

---

## 3. Matar la Estética "Gamer / Hacker" (Bajarle al Neón)
- **Fondos:** Usar grises oscuros profundos y sobrios (ej. `#0c0e12`, `#12151b`, `#181c24`), NO negro puro `#000000` con verde/cian fluorescente.
- **Sombras:** Usar sombras sutiles y naturales (`box-shadow: 0 2px 8px rgba(0,0,0,0.25)`). Eliminar resplandores tipo neón (`box-shadow: 0 0 20px #00ff00`) en contenedores, tarjetas y paneles.
- **Acentos:** El color de acento se reserva estrictamente para el botón de acción principal (CTA) y elementos interactivos activos. Los contenedores y bordes deben ser neutros y discretos.

---

## 4. Eliminar la Redundancia de Estados ("Activo", "Online")
Aplica el principio de **gestión por excepción**:
- El estado normal esperado es que el sistema funcione. No satures la interfaz con carteles gigantes de "ESTADO: ONLINE 🟢" o "SISTEMA OPERATIVO Y ACTIVO".
- La interfaz solo debe llamar la atención cuando algo requiere acción o falla ("Desconectado", "Sin señal").
- Un indicador sutil (un punto de estado o el icono de conexión) es suficiente.

---

## 5. Consistencia en la Voz (Ni robot, ni colega)
- Mantener una voz profesional, concisa y consistente. No mezclar jerga cruda de ingeniería con lenguaje publicitario en la misma pantalla.
- Mensajes cortos que se leen en medio segundo.

- **Incorrecto:** "¡Genial! El payload MQTT ha sido parseado con éxito, ¡ya puedes seguir navegando!"
- **Correcto:** "Datos sincronizados."
