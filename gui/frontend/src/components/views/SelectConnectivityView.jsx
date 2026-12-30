import React, { useState, useEffect } from 'react';
import layer0Overlay from '../../assets/screens/selectConectivity/selectconeconnectivity_0000_pngwing.com _2_.png';
import layer1TitleText from '../../assets/screens/selectConectivity/selectconeconnectivity_0001_selectBoard_27pt.png';
import layer2TitleUnderline from '../../assets/screens/selectConectivity/selectconeconnectivity_0002_Layer 1.png';
import layer3BlockSelect from '../../assets/screens/selectConectivity/selectconeconnectivity_0003_blockselect.png';
import layer4UsbText from '../../assets/screens/selectConectivity/selectconeconnectivity_0004_usb.png';
import layer5UsbFranja from '../../assets/screens/selectConectivity/selectconeconnectivity_0005_Layer 2.png';
import layer6WirelessText from '../../assets/screens/selectConectivity/selectconeconnectivity_0006_wireless.png';
import layer7WirelessFranja from '../../assets/screens/selectConectivity/selectconeconnectivity_0007_Layer 3.png';
import layer8Illustration from '../../assets/screens/selectConectivity/selectconeconnectivity_0008_Schnoz_imagen.png';
import layer9Suciedad from '../../assets/screens/selectConectivity/selectconeconnectivity_0009_suciedad.png';
import layer10Fondo from '../../assets/screens/selectConectivity/selectconeconnectivity_0010_Layer 0.png';
import BackButton from '../common/BackButton';
import WirelessWarningModal from '../common/WirelessWarningModal';

/**
 * SelectConnectivityView
 *
 * Pantalla 3 del flujo de instalación:
 * - Título: SELECT CONNECTIVITY con subrayado gestual.
 * - Opciones: USB y WIRELESS.
 * - Regla de compatibilidad de hardware:
 *   - Pro Micro, Raspberry Pi Pico y YD-RP2040: Permite elegir USB o WIRELESS.
 *   - Arduino Nano, LGT8F328P y demás placas sin USB HID nativo: Opción USB bloqueada
 *     visualmente mediante blockselect.png (sin textos explicativos innecesarios).
 * - Modal de Advertencia Wireless previo a la selección de COM y Dongle.
 * - Franjas rojas exclusivas por opción con animación stop-motion (Line Boil).
 * - Ilustración derecha con hero impact y balanceo lento.
 * - Botón Volver con back.png y animación errática al hacer hover.
 */
export function SelectConnectivityView({ instrument = 'guitar', board = 'pico', onSelectConnectivity, onBack }) {
  // Las placas con soporte USB HID nativo permiten USB y WIRELESS
  const supportsUsb = board === 'pico' || board === 'yd-rp2040' || board === 'promicro';

  // 0: USB, 1: WIRELESS (si no soporta USB, inicia obligatoriamente en WIRELESS)
  const [selectedIndex, setSelectedIndex] = useState(supportsUsb ? 0 : 1);
  const [hoveredIndex, setHoveredIndex] = useState(null);
  const [isKeyboardNav, setIsKeyboardNav] = useState(false);
  const [isTransitioning, setIsTransitioning] = useState(false);
  const [showWarning, setShowWarning] = useState(false);

  const activeIndex = hoveredIndex !== null ? hoveredIndex : selectedIndex;

  const options = [
    {
      id: 'usb',
      index: 0,
      label: 'USB',
      textImg: layer4UsbText,
      franjaImg: layer5UsbFranja,
      origin: '34.4% 36.1%',
      enabled: supportsUsb,
      hitbox: { top: '30%', left: '20%', width: '30%', height: '12%' }
    },
    {
      id: 'wireless',
      index: 1,
      label: 'WIRELESS',
      textImg: layer6WirelessText,
      franjaImg: layer7WirelessFranja,
      origin: '35.2% 47.7%',
      enabled: true,
      hitbox: { top: '42%', left: '20%', width: '30%', height: '12%' }
    }
  ];

  const handleSelect = (optIndex) => {
    const opt = options[optIndex];
    if (!opt || !opt.enabled || isTransitioning) return;

    setSelectedIndex(optIndex);

    // Al seleccionar WIRELESS, se muestra primero el modal de advertencia
    if (opt.id === 'wireless') {
      setShowWarning(true);
      return;
    }

    // Modo USB continúa directamente a la siguiente fase
    setIsTransitioning(true);
    setTimeout(() => {
      if (onSelectConnectivity) {
        onSelectConnectivity(opt.id);
      }
    }, 240);
  };

  const handleWarningContinue = () => {
    setShowWarning(false);
    setIsTransitioning(true);
    setTimeout(() => {
      if (onSelectConnectivity) {
        onSelectConnectivity('wireless');
      }
    }, 240);
  };

  const handleWarningClose = () => {
    setShowWarning(false);
  };

  // Navegación por teclado
  useEffect(() => {
    const handleKeyDown = (e) => {
      if (isTransitioning || showWarning) return;

      if (e.key === 'ArrowUp' || e.key === 'w' || e.key === 'W') {
        e.preventDefault();
        setIsKeyboardNav(true);
        setHoveredIndex(null);
        if (supportsUsb) {
          setSelectedIndex((prev) => (prev > 0 ? 0 : 1));
        } else {
          setSelectedIndex(1);
        }
      } else if (e.key === 'ArrowDown' || e.key === 's' || e.key === 'S') {
        e.preventDefault();
        setIsKeyboardNav(true);
        setHoveredIndex(null);
        if (supportsUsb) {
          setSelectedIndex((prev) => (prev < 1 ? 1 : 0));
        } else {
          setSelectedIndex(1);
        }
      } else if (e.key === 'Enter' || e.key === ' ') {
        e.preventDefault();
        const target = activeIndex !== null ? activeIndex : selectedIndex;
        handleSelect(target);
      } else if (e.key === 'Escape' || e.key === 'Backspace') {
        e.preventDefault();
        if (onBack) onBack();
      }
    };

    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [selectedIndex, activeIndex, supportsUsb, isTransitioning, showWarning, onBack]);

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

        /* Groove ambiental y respiración de la ilustración derecha */
        @keyframes connectivityArtGroove {
          0%, 100% {
            transform: translate3d(0, 0, 0) rotate(0deg) scale(1);
          }
          25% {
            transform: translate3d(-5px, 3px, 0) rotate(-0.5deg) scale(1.008);
          }
          50% {
            transform: translate3d(3px, -4px, 0) rotate(0.4deg) scale(0.994);
          }
          75% {
            transform: translate3d(4px, 2px, 0) rotate(0.6deg) scale(1.006);
          }
        }

        /* Pulsación de onda de radio para WIRELESS */
        @keyframes wirelessSignalPulse {
          0%, 100% {
            filter: brightness(1.22) drop-shadow(0 0 5px rgba(255, 255, 255, 0.6)) drop-shadow(0 0 12px rgba(220, 38, 38, 0.5));
            transform: scale(1.05) translate3d(2px, -1px, 0);
          }
          50% {
            filter: brightness(1.32) drop-shadow(0 0 9px rgba(255, 255, 255, 0.8)) drop-shadow(0 0 20px rgba(239, 68, 68, 0.75));
            transform: scale(1.065) translate3d(0px, 1px, 0);
          }
        }

        /* Tensión de cable de alta potencia para USB */
        @keyframes usbCableTension {
          0%, 100% {
            filter: brightness(1.22) drop-shadow(0 0 5px rgba(255, 255, 255, 0.55)) drop-shadow(0 0 10px rgba(220, 38, 38, 0.45));
            transform: scale(1.05) translate3d(0, 0, 0);
          }
          50% {
            filter: brightness(1.28) drop-shadow(0 0 8px rgba(255, 255, 255, 0.75)) drop-shadow(0 0 18px rgba(220, 38, 38, 0.65));
            transform: scale(1.06) translate3d(2px, -1px, 0);
          }
        }

        /* Respiración sutil de la capa de bloqueo */
        @keyframes blockOverlayBreathe {
          0%, 100% { opacity: 0.94; transform: scale(1); }
          50% { opacity: 0.99; transform: scale(1.003); }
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
        {/* Capa 10: Pergamino Base */}
        <img
          src={layer10Fondo}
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

        {/* Capa 9: Textura de Suciedad */}
        <img
          src={layer9Suciedad}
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

        {/* Capa 8: Ilustración derecha con Hero Impact */}
        <div
          className="gh-hero-impact"
          style={{
            position: 'absolute',
            inset: 0,
            width: '100%',
            height: '100%',
            zIndex: 4,
            pointerEvents: 'none',
            transformOrigin: '75% 48%'
          }}
        >
          <img
            src={layer8Illustration}
            alt="Ilustración Conectividad"
            style={{
              position: 'absolute',
              inset: 0,
              width: '100%',
              height: '100%',
              objectFit: 'cover',
              objectPosition: 'center',
              pointerEvents: 'none',
              filter: 'drop-shadow(0 8px 24px rgba(0, 0, 0, 0.85))'
            }}
          />
        </div>

        {/* Capa 2: Subrayado gestual del título */}
        <img
          src={layer2TitleUnderline}
          alt="Underline SELECT CONNECTIVITY"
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

        {/* Capa 1: Título SELECT CONNECTIVITY */}
        <img
          src={layer1TitleText}
          alt="SELECT CONNECTIVITY"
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

        {/* ============================================================ */}
        {/* FRANJAS ROJAS DE SELECCIÓN (SOLO LA OPCIÓN ACTIVA Y HABILITADA) */}
        {/* ============================================================ */}
        {options.map((opt) => {
          const isSelected = activeIndex === opt.index && opt.enabled;
          if (!isSelected) return null;

          return (
            <div
              key={`franja-${opt.id}`}
              style={{
                position: 'absolute',
                inset: 0,
                width: '100%',
                height: '100%',
                zIndex: 11,
                pointerEvents: 'none',
                transformOrigin: opt.origin
              }}
            >
              <img
                src={opt.franjaImg}
                alt={`Franja ${opt.label}`}
                style={{
                  position: 'absolute',
                  inset: 0,
                  width: '100%',
                  height: '100%',
                  objectFit: 'cover',
                  objectPosition: 'center',
                  pointerEvents: 'none',
                  animation: 'cartoonBoil 0.38s steps(1) infinite',
                  filter: 'drop-shadow(0 0 10px rgba(185, 28, 28, 0.8)) drop-shadow(0 0 3px rgba(220, 38, 38, 0.9))'
                }}
              />
            </div>
          );
        })}

        {/* ============================================================ */}
        {/* TEXTOS / BOTONES: USB Y WIRELESS                            */}
        {/* ============================================================ */}
        {options.map((opt) => {
          const isSelected = activeIndex === opt.index;
          const activeAnim = isSelected && opt.enabled
            ? (opt.id === 'wireless' ? 'wirelessSignalPulse 2.4s ease-in-out infinite' : 'usbCableTension 2.4s ease-in-out infinite')
            : 'none';

          return (
            <div
              key={`text-wrap-${opt.id}`}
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
                src={opt.textImg}
                alt={opt.label}
                className="gh-ui-reveal"
                style={{
                  position: 'absolute',
                  inset: 0,
                  width: '100%',
                  height: '100%',
                  objectFit: 'cover',
                  objectPosition: 'center',
                  pointerEvents: 'none',
                  transformOrigin: opt.origin,
                  animation: activeAnim,
                  transform: isSelected && opt.enabled
                    ? 'scale(1.05)'
                    : 'scale(1)',
                  transition: 'transform 0.16s ease, filter 0.16s ease, opacity 0.2s ease',
                  opacity: opt.enabled ? (isSelected ? 1 : 0.88) : 0.35,
                  filter: !opt.enabled
                    ? 'grayscale(1) brightness(0.4)'
                    : isSelected
                    ? 'brightness(1.22) drop-shadow(0 0 4px rgba(255, 255, 255, 0.45))'
                    : 'brightness(0.92)'
                }}
              />
            </div>
          );
        })}

        {/* ============================================================ */}
        {/* CAPA DE BLOQUEO VISUAL: blockselect.png cuando USB no soporta */}
        {/* ============================================================ */}
        {!supportsUsb && (
          <img
            src={layer3BlockSelect}
            alt="USB Bloqueado"
            className="gh-ui-reveal"
            style={{
              position: 'absolute',
              inset: 0,
              width: '100%',
              height: '100%',
              objectFit: 'cover',
              objectPosition: 'center',
              zIndex: 16,
              pointerEvents: 'none',
              animation: 'blockOverlayBreathe 4s ease-in-out infinite',
              filter: 'drop-shadow(0 4px 14px rgba(0, 0, 0, 0.75))'
            }}
          />
        )}

        {/* Hitboxes interactivas para clic y hover */}
        {options.map((opt) => (
          <div
            key={`hitbox-${opt.id}`}
            onClick={() => handleSelect(opt.index)}
            onMouseEnter={() => {
              if (opt.enabled) {
                setIsKeyboardNav(false);
                setHoveredIndex(opt.index);
                setSelectedIndex(opt.index);
              }
            }}
            onMouseLeave={() => setHoveredIndex(null)}
            style={{
              position: 'absolute',
              top: opt.hitbox.top,
              left: opt.hitbox.left,
              width: opt.hitbox.width,
              height: opt.hitbox.height,
              zIndex: 25,
              cursor: opt.enabled ? 'pointer' : 'not-allowed'
            }}
          />
        ))}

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

        {/* Botón flotante Volver (con back.png y animación errática) */}
        <BackButton onClick={onBack} title="Volver" />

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

        {/* Modal de Advertencia Wireless previo a la instalación */}
        <WirelessWarningModal
          isOpen={showWarning}
          onContinue={handleWarningContinue}
          onClose={handleWarningClose}
        />
      </div>
    </div>
  );
}

export default SelectConnectivityView;
