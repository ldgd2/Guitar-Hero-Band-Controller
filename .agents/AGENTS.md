# Reglas Globales del Proyecto Guitar Hero Band Controller

## 1. UI / UX Writing y Abstracción de Hardware
- **Hablar en humano**: El usuario solo necesita saber qué ocurrió y qué acción realizar. Ocultar nombres de chips internos, frecuencias de sondeo y jerga técnica de la interfaz principal. Los detalles técnicos van a la consola de logs.
- **Cero emojis y cero pseudo-iconos ASCII**: PROHIBIDO usar emojis o caracteres como iconos. Usar únicamente componentes SVG vectoriales limpios.
- **Sin estética cyberpunk / neón**: Fondos en grises oscuros elegantes (`#0c0e12`, `#12151b`), sombras suaves naturales, cero resplandores chillones en tarjetas y contenedores.
- **Gestión por excepción**: No poner avisos redundantes de "ESTADO: ONLINE". La interfaz solo llama la atención cuando algo falla o requiere intervención del usuario.
- **Voz neutral y directa**: Frases concisas, sin entusiasmo artificial ("¡Genial!", "¡Ups!").
