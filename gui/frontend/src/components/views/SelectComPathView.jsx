import React, { useState, useEffect } from 'react';
import layer0Overlay from '../../assets/screens/selectComPath/selectcom-path_0000_pngwing.com _2_.png';
import layer1TitlePath from '../../assets/screens/selectComPath/selectcom-path_0001_selectpath_27pt.png';
import layer2TitleCom from '../../assets/screens/selectComPath/selectcom-path_0002_selectcom_27pt.png';
import layer3Underline from '../../assets/screens/selectComPath/selectcom-path_0003_Layer 1.png';
import layer4PathLabel from '../../assets/screens/selectComPath/selectcom-path_0004__path.png';
import layer5ExamineText from '../../assets/screens/selectComPath/selectcom-path_0005_examine.png';
import layer6ExamineFranja from '../../assets/screens/selectComPath/selectcom-path_0006_Layer 2.png';
import franjaBrush from '../../assets/screens/selectComPath/com_franja_brush.png';
import franjaBrushAlt from '../../assets/screens/selectComPath/com_franja_brush_alt.png';
import layer11ArrowUp from '../../assets/screens/selectComPath/selectcom-path_0011_arrowUp.png';
import layer12ArrowDown from '../../assets/screens/selectComPath/selectcom-path_0012_arrowDown.png';
import layer13ScrollTrack from '../../assets/screens/selectComPath/selectcom-path_0013_Layer 4.png';
import layer14Brain from '../../assets/screens/selectComPath/selectcom-path_0016_void_image.png';
import layer15Suciedad from '../../assets/screens/selectComPath/selectcom-path_0015_suciedad.png';
import layer16Fondo from '../../assets/screens/selectComPath/selectcom-path_0016_Layer 0.png';
import layer1ContinueText from '../../assets/screens/compiling/compiling_0001_Continue.png';
import layer4FranjaContinue from '../../assets/screens/compiling/compiling_0004_franjaContinue.png';
import BackButton from '../common/BackButton';

/**
 * SelectComPathView
 *
 * Pantalla 4: Selección de Destino (COM / PATH):
 * - Regla estricta de Hardware:
 *   - Raspberry Pi Pico y YD-RP2040: NUNCA piden COM. Es 100% puro PATH.
 *   - Pro Micro, Arduino Nano, LGT8F328P: NUNCA piden PATH para el instrumento. Es 100% puro COM.
 * - Flujo WIRELESS (Doble Paso Obligatorio):
 *   - Paso 1: Seleccionar COM o PATH para el instrumento.
 *   - Paso 2: Seleccionar SI O SI el PATH para el receptor dongle (Pico/RP2040).
 * - Cerebro como elemento artístico vivo con animación orgánica pulsante (ya no es el botón).
 * - Botón "Continue" trasladado desde compilación a la esquina inferior derecha.
 */
export function SelectComPathView({
  instrument = 'guitar',
  board = 'pico',
  connectivity = 'usb',
  ports = [],
  activePort = '',
  refreshPorts,
  onSelectTarget,
  onBack
}) {
  const isPicoOrRp2040 = board === 'pico' || board === 'yd-rp2040';
  const isWireless = connectivity === 'wireless';

  // Paso en flujo wireless: 1 = Instrumento (COM o PATH), 2 = Receptor (SI O SI PATH)
  const [wirelessStep, setWirelessStep] = useState(1);

  // Determinar si la pantalla actual debe mostrar PATH o COM
  // Si es wireless paso 2 -> SIEMPRE PATH (el receptor dongle es un Pico/RP2040).
  // Si es paso 1 o USB -> depende de la placa del instrumento.
  const isCurrentModePath = isWireless && wirelessStep === 2 ? true : isPicoOrRp2040;

  // Estados de rutas y puertos
  const [instrumentPath, setInstrumentPath] = useState('');
  const [receiverPath, setReceiverPath] = useState('');
  const [instrumentPort, setInstrumentPort] = useState(activePort || '');

  // Estados de interacción
  const [isExamining, setIsExamining] = useState(false);
  const [examineHovered, setExamineHovered] = useState(false);
  const [continueHovered, setContinueHovered] = useState(false);

  // Estados de grid COM
  const [scrollOffset, setScrollOffset] = useState(0);
  const [selectedPortIndex, setSelectedPortIndex] = useState(0);
  const [hoveredSlot, setHoveredSlot] = useState(null);

  // Lista de puertos COM disponibles
  const availablePorts = ports && ports.length > 0
    ? ports
    : [
        { port: 'COM1', desc: 'Puerto Serie de Comunicaciones' },
        { port: 'COM2', desc: 'Dispositivo Serie USB' },
        { port: 'COM3', desc: 'Receptor Inalámbrico' },
        { port: 'COM4', desc: 'CH340 USB Serial' },
        { port: 'COM5', desc: 'Arduino Leonardo / Pro Micro' },
        { port: 'COM6', desc: 'Dispositivo Serie USB' }
      ];

  const visibleCount = 3;
  const maxScroll = Math.max(0, availablePorts.length - visibleCount);

  // Sincronizar el puerto seleccionado inicial
  useEffect(() => {
    if (!isCurrentModePath && availablePorts.length > 0) {
      const current = availablePorts[selectedPortIndex]?.port;
      if (current) setInstrumentPort(current);
    }
  }, [selectedPortIndex, isCurrentModePath, availablePorts]);

  // Auto-detección de unidad de Raspberry Pi Pico al entrar a modo PATH
  useEffect(() => {
    const currentPath = isWireless && wirelessStep === 2 ? receiverPath : instrumentPath;
    if (isCurrentModePath && !currentPath) {
      const detectDrive = async () => {
        try {
          if (window.pywebview?.api?.detect_rp2040_drive) {
            const detected = await window.pywebview.api.detect_rp2040_drive();
            if (detected) {
              if (isWireless && wirelessStep === 2) {
                setReceiverPath(detected);
              } else {
                setInstrumentPath(detected);
              }
            }
          }
        } catch {
          // Fallback silencioso
        }
      };
      detectDrive();
    }
  }, [isCurrentModePath, isWireless, wirelessStep, receiverPath, instrumentPath]);

  // Manejo de EXAMINE en modo PATH
  const handleExamine = async () => {
    if (isExamining) return;
    setIsExamining(true);

    try {
      if (window.pywebview?.api?.select_directory) {
        const path = await window.pywebview.api.select_directory();
        if (path) {
          if (isWireless && wirelessStep === 2) {
            setReceiverPath(path);
          } else {
            setInstrumentPath(path);
          }
        }
      } else {
        const promptMsg = isWireless && wirelessStep === 2
          ? 'Introduce la letra de unidad del RECEPTOR DONGLE (ejemplo: F:\\):'
          : 'Introduce la letra de unidad del INSTRUMENTO (ejemplo: E:\\):';
        const currentVal = isWireless && wirelessStep === 2 ? receiverPath : instrumentPath;
        const fallback = window.prompt(promptMsg, currentVal || 'E:\\');
        if (fallback) {
          if (isWireless && wirelessStep === 2) {
            setReceiverPath(fallback);
          } else {
            setInstrumentPath(fallback);
          }
        }
      }
    } catch {
      // Ignorar error
    } finally {
      setIsExamining(false);
    }
  };

  // Validación de si el botón Continue está habilitado
  const canContinue = () => {
    if (isWireless && wirelessStep === 2) {
      return Boolean(receiverPath);
    }
    if (isCurrentModePath) {
      return Boolean(instrumentPath);
    }
    return Boolean(instrumentPort || availablePorts[selectedPortIndex]?.port);
  };

  // Manejo de clic en CONTINUE
  const handleContinue = () => {
    if (!canContinue()) return;

    if (isWireless && wirelessStep === 1) {
      // Avanzar al Paso 2: Selección obligatoria del receptor dongle
      const portVal = !isPicoOrRp2040 ? (availablePorts[selectedPortIndex]?.port || instrumentPort) : '';
      if (portVal) setInstrumentPort(portVal);
      setWirelessStep(2);
      return;
    }

    // Paso final (Paso 2 de wireless o paso único de USB)
    if (onSelectTarget) {
      onSelectTarget({
        port: !isPicoOrRp2040 ? instrumentPort : '',
        path: isPicoOrRp2040 ? instrumentPath : '',
        receiverPath: isWireless ? receiverPath : ''
      });
    }
  };

  // Manejo del botón Volver
  const handleBack = () => {
    if (isWireless && wirelessStep === 2) {
      // En paso 2 de wireless, volver regresa al paso 1
      setWirelessStep(1);
      return;
    }
    if (onBack) onBack();
  };

  // Navegación por teclado
  useEffect(() => {
    const handleKeyDown = (e) => {
      if (e.key === 'Escape' || e.key === 'Backspace') {
        e.preventDefault();
        handleBack();
        return;
      }

      if (e.key === 'Enter') {
        e.preventDefault();
        handleContinue();
        return;
      }

      if (!isCurrentModePath) {
        if (e.key === 'ArrowUp' || e.key === 'w' || e.key === 'W') {
          e.preventDefault();
          setSelectedPortIndex((prev) => {
            const next = prev > 0 ? prev - 1 : availablePorts.length - 1;
            if (next < scrollOffset) {
              setScrollOffset(next);
            } else if (next >= scrollOffset + visibleCount) {
              setScrollOffset(Math.max(0, next - visibleCount + 1));
            }
            return next;
          });
        } else if (e.key === 'ArrowDown' || e.key === 's' || e.key === 'S') {
          e.preventDefault();
          setSelectedPortIndex((prev) => {
            const next = prev < availablePorts.length - 1 ? prev + 1 : 0;
            if (next >= scrollOffset + visibleCount) {
              setScrollOffset(next - visibleCount + 1);
            } else if (next < scrollOffset) {
              setScrollOffset(next);
            }
            return next;
          });
        }
      } else {
        if (e.key === ' ' || e.key === 'e' || e.key === 'E') {
          e.preventDefault();
          handleExamine();
        }
      }
    };

    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [isCurrentModePath, instrumentPath, receiverPath, wirelessStep, selectedPortIndex, scrollOffset, availablePorts, maxScroll]);

  // Ruta activa a mostrar en el casillero
  const displayActivePath = isWireless && wirelessStep === 2 ? receiverPath : instrumentPath;

  return (
    <div
      style={{
        position: 'relative',
        width: '100%',
        height: '100%',
        background: '#0a0c0f',
        overflow: 'hidden',
        userSelect: 'none',
        display: 'flex',
        alignItems: 'center',
        justifyContent: 'center'
      }}
    >
      <style>{`
        /* Animación Stop-Motion / Line Boil de la franja roja */
        @keyframes cartoonBoil {
          0% {
            transform: translate3d(0, 0, 0) scale(1, 1) rotate(0deg);
          }
          16.6% {
            transform: translate3d(2.2px, -1.2px, 0) scale(1.022, 0.982) rotate(0.6deg);
          }
          33.3% {
            transform: translate3d(-2px, 1.6px, 0) scale(0.984, 1.022) rotate(-0.5deg);
          }
          50% {
            transform: translate3d(2px, 1.2px, 0) scale(1.018, 0.99) rotate(0.4deg);
          }
          66.6% {
            transform: translate3d(-2.2px, -1.4px, 0) scale(0.988, 1.018) rotate(-0.7deg);
          }
          83.3% {
            transform: translate3d(1.4px, -1px, 0) scale(1.012, 0.992) rotate(0.5deg);
          }
          100% {
            transform: translate3d(0, 0, 0) scale(1, 1) rotate(0deg);
          }
        }

        /* Pulsación y vida bio-eléctrica continua del Cerebro */
        @keyframes brainLivingPulse {
          0%, 100% {
            transform: translate3d(0, 0, 0) scale(1) rotate(0deg);
            filter: drop-shadow(0 0 16px rgba(220, 38, 38, 0.45));
          }
          30% {
            transform: translate3d(2px, -3px, 0) scale(1.034) rotate(0.6deg);
            filter: drop-shadow(0 0 26px rgba(220, 38, 38, 0.75)) drop-shadow(0 0 6px rgba(255, 255, 255, 0.4));
          }
          65% {
            transform: translate3d(-2px, 2px, 0) scale(0.988) rotate(-0.4deg);
            filter: drop-shadow(0 0 10px rgba(185, 28, 28, 0.35));
          }
          85% {
            transform: translate3d(1px, -1px, 0) scale(1.02) rotate(0.3deg);
            filter: drop-shadow(0 0 20px rgba(239, 68, 68, 0.65));
          }
        }

        /* Pulsación sutil del botón Continue cuando está activo */
        @keyframes continueBtnPulse {
          0%, 100% {
            transform: scale(1);
          }
          50% {
            transform: scale(1.03) translate3d(2px, -1px, 0);
          }
        }
      `}</style>

      {/* Contenedor sincrónico 16:9 */}
      <div
        style={{
          position: 'relative',
          width: '100%',
          height: '100%',
          overflow: 'hidden'
        }}
      >
        {/* Capa 16: Pergamino Base */}
        <img
          src={layer16Fondo}
          alt="Base Pergamino"
          className="gh-backdrop-reveal"
          style={{
            position: 'absolute',
            inset: 0,
            width: '100%',
            height: '100%',
            objectFit: 'cover',
            objectPosition: 'center',
            zIndex: 1,
            pointerEvents: 'none'
          }}
        />

        {/* Capa 15: Textura de Suciedad y Desgaste */}
        <img
          src={layer15Suciedad}
          alt="Suciedad"
          className="gh-backdrop-reveal"
          style={{
            position: 'absolute',
            inset: 0,
            width: '100%',
            height: '100%',
            objectFit: 'cover',
            objectPosition: 'center',
            zIndex: 2,
            pointerEvents: 'none'
          }}
        />

        {/* ============================================================ */}
        {/* CEREBRO VIVO (ELEMENTO ARTÍSTICO CON IMPACTO INICIAL)         */}
        {/* ============================================================ */}
        <div
          className="gh-hero-impact"
          style={{
            position: 'absolute',
            inset: 0,
            width: '100%',
            height: '100%',
            zIndex: 5,
            pointerEvents: 'none',
            transformOrigin: '77% 49%'
          }}
        >
          <img
            src={layer14Brain}
            alt="Cerebro Bio-Mecánico"
            style={{
              position: 'absolute',
              inset: 0,
              width: '100%',
              height: '100%',
              objectFit: 'cover',
              objectPosition: 'center',
              pointerEvents: 'none'
            }}
          />
        </div>

        {/* Capa 3: Subrayado gestual del título */}
        <img
          src={layer3Underline}
          alt="Underline"
          className="gh-ui-reveal"
          style={{
            position: 'absolute',
            inset: 0,
            width: '100%',
            height: '100%',
            objectFit: 'cover',
            objectPosition: 'center',
            zIndex: 8,
            pointerEvents: 'none'
          }}
        />

        {/* ============================================================ */}
        {/* TÍTULO: SELECT PATH vs SELECT COM                            */}
        {/* ============================================================ */}
        {isCurrentModePath ? (
          <img
            src={layer1TitlePath}
            alt="SELECT PATH"
            className="gh-ui-reveal"
            style={{
              position: 'absolute',
              inset: 0,
              width: '100%',
              height: '100%',
              objectFit: 'cover',
              objectPosition: 'center',
              zIndex: 9,
              pointerEvents: 'none'
            }}
          />
        ) : (
          <img
            src={layer2TitleCom}
            alt="SELECT COM"
            className="gh-ui-reveal"
            style={{
              position: 'absolute',
              inset: 0,
              width: '100%',
              height: '100%',
              objectFit: 'cover',
              objectPosition: 'center',
              zIndex: 9,
              pointerEvents: 'none'
            }}
          />
        )}

        {/* Indicador de paso en modo WIRELESS */}
        {isWireless && (
          <div
            className="gh-ui-reveal"
            style={{
              position: 'absolute',
              top: '19.5%',
              left: '18%',
              zIndex: 10,
              fontFamily: "'Rocking', sans-serif",
              fontSize: 'clamp(18px, 1.8vw, 24px)',
              color: wirelessStep === 2 ? '#22c55e' : '#e0e4eb',
              letterSpacing: '1px',
              textTransform: 'uppercase',
              filter: 'drop-shadow(0 2px 4px rgba(0,0,0,0.8))'
            }}
          >
            {wirelessStep === 1
              ? `PASO 1 DE 2: DESTINO DEL ${instrument.toUpperCase()}`
              : `PASO 2 DE 2: RECEPTOR DONGLE (PICO / RP2040)`}
          </div>
        )}

        {/* ============================================================ */}
        {/* MODO PATH (Raspberry Pi Pico / YD-RP2040 / Receptor Dongle)  */}
        {/* ============================================================ */}
        {isCurrentModePath && (
          <>
            {/* Franja roja de selección sobre EXAMINE (se enciende con hover) */}
            {examineHovered && (
              <div
                style={{
                  position: 'absolute',
                  inset: 0,
                  width: '100%',
                  height: '100%',
                  zIndex: 11,
                  pointerEvents: 'none',
                  transformOrigin: '32.14% 36.76%'
                }}
              >
                <img
                  src={layer6ExamineFranja}
                  alt="Franja Examine"
                  style={{
                    position: 'absolute',
                    inset: 0,
                    width: '100%',
                    height: '100%',
                    objectFit: 'cover',
                    objectPosition: 'center',
                    pointerEvents: 'none',
                    animation: 'cartoonBoil 0.38s steps(1) infinite',
                    filter: 'drop-shadow(0 0 10px rgba(185, 28, 28, 0.8))'
                  }}
                />
              </div>
            )}

            {/* Texto EXAMINE */}
            <div
              style={{
                position: 'absolute',
                inset: 0,
                width: '100%',
                height: '100%',
                zIndex: 14,
                pointerEvents: 'none'
              }}
            >
              <img
                src={layer5ExamineText}
                alt="EXAMINE"
                className="gh-ui-reveal"
                style={{
                  position: 'absolute',
                  inset: 0,
                  width: '100%',
                  height: '100%',
                  objectFit: 'cover',
                  objectPosition: 'center',
                  pointerEvents: 'none',
                  transformOrigin: '32.11% 36.48%',
                  transform: examineHovered ? 'scale(1.06)' : 'scale(1)',
                  transition: 'transform 0.16s ease, filter 0.16s ease',
                  filter: examineHovered
                    ? 'brightness(1.22) drop-shadow(0 0 4px rgba(255, 255, 255, 0.45))'
                    : 'brightness(0.92)'
                }}
              />
            </div>

            {/* Hitbox interactiva de EXAMINE */}
            <div
              onClick={handleExamine}
              onMouseEnter={() => setExamineHovered(true)}
              onMouseLeave={() => setExamineHovered(false)}
              style={{
                position: 'absolute',
                left: '21%',
                top: '32%',
                width: '23%',
                height: '10%',
                zIndex: 22,
                cursor: 'pointer'
              }}
              title="Buscar unidad o carpeta de destino"
            />

            {/* Reemplazo de $path con la ruta seleccionada */}
            <div
              style={{
                position: 'absolute',
                left: '18%',
                top: '52%',
                width: '32%',
                minHeight: '70px',
                zIndex: 16,
                display: 'flex',
                alignItems: 'center'
              }}
            >
              {displayActivePath ? (
                <div
                  className="gh-ui-reveal"
                  style={{
                    fontFamily: "'Rocking', sans-serif",
                    fontSize: 'clamp(20px, 2.2vw, 32px)',
                    color: '#0e1117',
                    letterSpacing: '1px',
                    wordBreak: 'break-all',
                    lineHeight: 1.25,
                    filter: 'drop-shadow(0 1px 2px rgba(255, 255, 255, 0.3))'
                  }}
                >
                  {displayActivePath}
                </div>
              ) : (
                <img
                  src={layer4PathLabel}
                  alt="$path"
                  style={{
                    maxWidth: '100%',
                    height: 'auto',
                    opacity: 0.5,
                    filter: 'grayscale(0.6)'
                  }}
                />
              )}
            </div>
          </>
        )}

        {/* ============================================================ */}
        {/* MODO COM (Grid Vertical con Flechas de Navegación)           */}
        {/* ============================================================ */}
        {!isCurrentModePath && (
          <>
            <div
              onWheel={(e) => {
                if (e.deltaY > 0 && scrollOffset < maxScroll) {
                  setScrollOffset((prev) => Math.min(maxScroll, prev + 1));
                } else if (e.deltaY < 0 && scrollOffset > 0) {
                  setScrollOffset((prev) => Math.max(0, prev - 1));
                }
              }}
              style={{
                position: 'absolute',
                left: '17%',
                top: '25.5%',
                width: '30%',
                height: '54%',
                overflow: 'hidden',
                zIndex: 14,
                boxSizing: 'border-box'
              }}
            >
              <div
                style={{
                  display: 'flex',
                  flexDirection: 'column',
                  transform: `translate3d(0, -${scrollOffset * 125}px, 0)`,
                  transition: 'transform 0.22s cubic-bezier(0.2, 0.8, 0.2, 1)',
                  willChange: 'transform'
                }}
              >
                {availablePorts.map((item, index) => {
                  const isSelected = selectedPortIndex === index;
                  const isHovered = hoveredSlot === index;
                  const showFranja = isSelected || isHovered;

                  return (
                    <div
                      key={`port-${item.port}-${index}`}
                      onClick={() => {
                        setSelectedPortIndex(index);
                        setInstrumentPort(item.port);
                      }}
                      onMouseEnter={() => setHoveredSlot(index)}
                      onMouseLeave={() => setHoveredSlot(null)}
                      style={{
                        position: 'relative',
                        height: '125px',
                        display: 'flex',
                        alignItems: 'center',
                        justifyContent: 'center',
                        cursor: 'pointer',
                        userSelect: 'none'
                      }}
                    >
                      {/* Franja roja con animación Stop-Motion */}
                      {showFranja && (
                        <div
                          style={{
                            position: 'absolute',
                            left: '50%',
                            top: '50%',
                            transform: 'translate(-50%, -50%)',
                            width: index % 2 === 0 ? '480px' : '410px',
                            height: '115px',
                            pointerEvents: 'none',
                            zIndex: 1
                          }}
                        >
                          <img
                            src={index % 2 === 0 ? franjaBrush : franjaBrushAlt}
                            alt="Franja"
                            style={{
                              width: '100%',
                              height: '100%',
                              objectFit: 'contain',
                              animation: 'cartoonBoil 0.38s steps(1) infinite',
                              filter: 'drop-shadow(0 0 10px rgba(185, 28, 28, 0.8))'
                            }}
                          />
                        </div>
                      )}

                      {/* Texto del Puerto COM */}
                      <span
                        className="gh-ui-reveal"
                        style={{
                          position: 'relative',
                          zIndex: 2,
                          fontFamily: "'Rocking', sans-serif",
                          fontSize: 'clamp(28px, 3.2vw, 44px)',
                          color: '#0e1117',
                          letterSpacing: '1.5px',
                          textTransform: 'uppercase',
                          filter: showFranja
                            ? 'brightness(1.15) drop-shadow(0 0 1px rgba(0,0,0,0.5))'
                            : 'brightness(0.95)',
                          pointerEvents: 'none'
                        }}
                      >
                        {item.port}
                      </span>
                    </div>
                  );
                })}
              </div>
            </div>

            {/* Pista de Desplazamiento (Layer 4) */}
            <div
              style={{
                position: 'absolute',
                inset: 0,
                width: '100%',
                height: '100%',
                zIndex: 13,
                pointerEvents: 'none'
              }}
            >
              <img
                src={layer13ScrollTrack}
                alt="Scroll Track"
                style={{
                  position: 'absolute',
                  inset: 0,
                  width: '100%',
                  height: '100%',
                  objectFit: 'cover',
                  objectPosition: 'center',
                  pointerEvents: 'none'
                }}
              />
            </div>

            {/* Flecha Arriba (arrowUp) */}
            <div
              onClick={() => {
                if (scrollOffset > 0) {
                  setScrollOffset((prev) => Math.max(0, prev - 1));
                  const newIdx = Math.max(0, selectedPortIndex - 1);
                  setSelectedPortIndex(newIdx);
                  setInstrumentPort(availablePorts[newIdx]?.port);
                }
              }}
              style={{
                position: 'absolute',
                top: '25%',
                left: '47.5%',
                width: '5.5%',
                height: '11%',
                zIndex: 26,
                cursor: scrollOffset > 0 ? 'pointer' : 'default'
              }}
              title={scrollOffset > 0 ? 'Desplazar arriba' : undefined}
            >
              <img
                src={layer11ArrowUp}
                alt="Flecha Arriba"
                style={{
                  width: '100%',
                  height: '100%',
                  objectFit: 'contain',
                  opacity: scrollOffset > 0 ? 1 : 0.35,
                  transition: 'opacity 0.2s ease, filter 0.2s ease',
                  filter: scrollOffset > 0 ? 'drop-shadow(0 0 2px rgba(255,255,255,0.4))' : 'none',
                  pointerEvents: 'none'
                }}
              />
            </div>

            {/* Flecha Abajo (arrowDown) */}
            <div
              onClick={() => {
                if (scrollOffset < maxScroll) {
                  setScrollOffset((prev) => Math.min(maxScroll, prev + 1));
                  const newIdx = Math.min(availablePorts.length - 1, selectedPortIndex + 1);
                  setSelectedPortIndex(newIdx);
                  setInstrumentPort(availablePorts[newIdx]?.port);
                }
              }}
              style={{
                position: 'absolute',
                top: '68%',
                left: '52%',
                width: '5.5%',
                height: '11%',
                zIndex: 26,
                cursor: scrollOffset < maxScroll ? 'pointer' : 'default'
              }}
              title={scrollOffset < maxScroll ? 'Desplazar abajo' : undefined}
            >
              <img
                src={layer12ArrowDown}
                alt="Flecha Abajo"
                style={{
                  width: '100%',
                  height: '100%',
                  objectFit: 'contain',
                  opacity: scrollOffset < maxScroll ? 1 : 0.35,
                  transition: 'opacity 0.2s ease, filter 0.2s ease',
                  filter: scrollOffset < maxScroll ? 'drop-shadow(0 0 2px rgba(255,255,255,0.4))' : 'none',
                  pointerEvents: 'none'
                }}
              />
            </div>
          </>
        )}

        {/* ============================================================ */}
        {/* BOTÓN CONTINUE (ESQUINA INFERIOR DERECHA)                    */}
        {/* ============================================================ */}
        <div
          onClick={handleContinue}
          onMouseEnter={() => setContinueHovered(true)}
          onMouseLeave={() => setContinueHovered(false)}
          style={{
            position: 'absolute',
            inset: 0,
            width: '100%',
            height: '100%',
            zIndex: 26,
            cursor: canContinue() ? 'pointer' : 'not-allowed',
            opacity: canContinue() ? 1 : 0.32,
            transition: 'opacity 0.3s ease',
            pointerEvents: 'auto'
          }}
          title={canContinue() ? 'Continuar' : 'Completa la selección para continuar'}
        >
          {/* Franja roja con efecto Stop-Motion al estar habilitado o en hover */}
          {(continueHovered && canContinue()) && (
            <img
              src={layer4FranjaContinue}
              alt="Franja Continuar"
              style={{
                position: 'absolute',
                inset: 0,
                width: '100%',
                height: '100%',
                objectFit: 'cover',
                objectPosition: 'center',
                pointerEvents: 'none',
                transformOrigin: '80.5% 88.5%',
                animation: 'cartoonBoil 0.38s steps(1) infinite',
                filter: 'drop-shadow(0 0 12px rgba(185, 28, 28, 0.85))'
              }}
            />
          )}

          {/* Texto del botón CONTINUE */}
          <img
            src={layer1ContinueText}
            alt="CONTINUE"
            className="gh-ui-reveal"
            style={{
              position: 'absolute',
              inset: 0,
              width: '100%',
              height: '100%',
              objectFit: 'cover',
              objectPosition: 'center',
              pointerEvents: 'none',
              transformOrigin: '84.6% 88.8%',
              animation: canContinue() && continueHovered ? 'continueBtnPulse 1.2s ease-in-out infinite' : 'none',
              filter: continueHovered && canContinue()
                ? 'brightness(1.25) drop-shadow(0 0 6px rgba(255, 255, 255, 0.75))'
                : 'brightness(1)',
              transition: 'filter 0.2s ease, transform 0.2s ease'
            }}
          />
        </div>

        {/* Capa 0: Overlay frontal de textura */}
        <img
          src={layer0Overlay}
          alt="Overlay Textura"
          style={{
            position: 'absolute',
            inset: 0,
            width: '100%',
            height: '100%',
            objectFit: 'cover',
            objectPosition: 'center',
            zIndex: 30,
            pointerEvents: 'none'
          }}
        />

        {/* Botón flotante para volver atrás */}
        <BackButton onClick={handleBack} title={isWireless && wirelessStep === 2 ? 'Volver al paso 1' : 'Volver'} />

        {/* Viñeta perimetral de encuadre */}
        <div
          style={{
            position: 'absolute',
            inset: 0,
            background: 'radial-gradient(ellipse 76% 70% at 50% 50%, rgba(0, 0, 0, 0) 40%, rgba(6, 8, 12, 0.38) 68%, rgba(3, 4, 7, 0.78) 88%, rgba(1, 2, 4, 0.94) 100%)',
            zIndex: 32,
            pointerEvents: 'none'
          }}
        />
        <div
          style={{
            position: 'absolute',
            inset: 0,
            boxShadow: 'inset 0 0 70px rgba(0, 0, 0, 0.65), inset 0 0 130px rgba(0, 0, 0, 0.5)',
            zIndex: 33,
            pointerEvents: 'none'
          }}
        />
      </div>
    </div>
  );
}

export default SelectComPathView;
