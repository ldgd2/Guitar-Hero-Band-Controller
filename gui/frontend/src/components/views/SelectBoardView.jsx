import React, { useState, useEffect } from 'react';
import layer0Overlay from '../../assets/screens/selectBoard/selectBoard_0000_pngwing.com _2_.png';
import layer1Craneo from '../../assets/screens/selectBoard/selectBoard_0001_craneo_image.png';
import layer2Mandibula from '../../assets/screens/selectBoard/selectBoard_0002_mandibula_image.png';
import layer3TitleText from '../../assets/screens/selectBoard/selectBoard_0003_selectBoard_27pt.png';
import layer4TitleUnderline from '../../assets/screens/selectBoard/selectBoard_0004_Layer 1.png';
import layer5TextPico from '../../assets/screens/selectBoard/selectBoard_0005_raspberry pi pico.png';
import layer6FranjaPico from '../../assets/screens/selectBoard/selectBoard_0006_Layer 2.png';
import layer7TextYdRp2040 from '../../assets/screens/selectBoard/selectBoard_0007_yd-rp2040.png';
import layer8FranjaYdRp2040 from '../../assets/screens/selectBoard/selectBoard_0008_Layer 3.png';
import layer9TextProMicro from '../../assets/screens/selectBoard/selectBoard_0009_pro micro.png';
import layer10FranjaProMicro from '../../assets/screens/selectBoard/selectBoard_0010_Layer 4.png';
import layer11TextArduinoNano from '../../assets/screens/selectBoard/selectBoard_0011_arduino nano.png';
import layer12FranjaArduinoNano from '../../assets/screens/selectBoard/selectBoard_0012_Layer 5.png';
import layer13TextLgt from '../../assets/screens/selectBoard/selectBoard_0013_LGT8F328P.png';
import layer14FranjaLgt from '../../assets/screens/selectBoard/selectBoard_0014_Layer 6.png';
import layer15BoardYdRp2040 from '../../assets/screens/selectBoard/selectBoard_0015_RP2040.png';
import layer16BoardPico from '../../assets/screens/selectBoard/selectBoard_0016_Raspberry Pi Pico.png';
import layer17BoardProMicro from '../../assets/screens/selectBoard/selectBoard_0017_Pro Micro.png';
import layer18BoardLgt from '../../assets/screens/selectBoard/selectBoard_0018_LGT8F328P.png';
import layer19BoardArduinoNano from '../../assets/screens/selectBoard/selectBoard_0019_ArduinoNano.png';
import layer20Suciedad from '../../assets/screens/selectBoard/selectBoard_0020_suciedad.png';
import layer21Fondo from '../../assets/screens/selectBoard/selectBoard_0021_Layer 0.png';
import BackButton from '../common/BackButton';

/**
 * SelectBoardView
 *
 * Vista de Selección de Placa / Microcontrolador:
 * - Opciones: Raspberry Pi Pico, YD-RP2040, Pro Micro, Arduino Nano, LGT8F328P.
 * - Al seleccionar / apuntar una placa, se muestra su imagen en alta definición a la derecha.
 * - Calavera articulada a la izquierda (cráneo y mandíbula): abre y cierra la boca en la transición
 *   de entrada y de forma orgánica en momentos aleatorios.
 * - Franja roja de selección exclusiva con animación stop-motion cartoon.
 */
export function SelectBoardView({ instrument = 'guitar', onSelectBoard, onBack }) {
  // 0: Pico, 1: YD-RP2040, 2: Pro Micro, 3: Arduino Nano, 4: LGT8F328P
  const [selectedIndex, setSelectedIndex] = useState(0);
  const [hoveredIndex, setHoveredIndex] = useState(null);
  const [isKeyboardNav, setIsKeyboardNav] = useState(false);

  // Estado para la animación de apertura y cierre errático de la boca de la calavera
  const [chompKey, setChompKey] = useState(1);
  const [isChomping, setIsChomping] = useState(true);

  // La franja e imagen activa corresponden al cursor o a la selección por teclado
  const activeIndex = hoveredIndex !== null ? hoveredIndex : (isKeyboardNav ? selectedIndex : selectedIndex);

  const boards = [
    {
      id: 'pico',
      label: 'Raspberry Pi Pico',
      textImg: layer5TextPico,
      franjaImg: layer6FranjaPico,
      boardImg: layer16BoardPico,
      origin: '34.4% 36.2%',
      hitbox: { top: '29%', height: '13%' }
    },
    {
      id: 'yd-rp2040',
      label: 'YD-RP2040',
      textImg: layer7TextYdRp2040,
      franjaImg: layer8FranjaYdRp2040,
      boardImg: layer15BoardYdRp2040,
      origin: '35.3% 47.8%',
      hitbox: { top: '43%', height: '11%' }
    },
    {
      id: 'promicro',
      label: 'Pro Micro',
      textImg: layer9TextProMicro,
      franjaImg: layer10FranjaProMicro,
      boardImg: layer17BoardProMicro,
      origin: '36.2% 59.0%',
      hitbox: { top: '54%', height: '11%' }
    },
    {
      id: 'nano',
      label: 'Arduino Nano',
      textImg: layer11TextArduinoNano,
      franjaImg: layer12FranjaArduinoNano,
      boardImg: layer19BoardArduinoNano,
      origin: '37.2% 72.0%',
      hitbox: { top: '67%', height: '11%' }
    },
    {
      id: 'lgt8f328p',
      label: 'LGT8F328P',
      textImg: layer13TextLgt,
      franjaImg: layer14FranjaLgt,
      boardImg: layer18BoardLgt,
      origin: '38.2% 82.6%',
      hitbox: { top: '78%', height: '11%' }
    }
  ];

  // Disparador de chasquidos erráticos: inicia inmediatamente en la entrada y se repite de forma aleatoria
  useEffect(() => {
    let timeoutId;
    let chompDurationTimer;

    // Al montar la vista, la animación errática de entrada se ejecuta de inmediato (1.25s)
    chompDurationTimer = setTimeout(() => {
      setIsChomping(false);
      scheduleNextChomp();
    }, 1250);

    const scheduleNextChomp = () => {
      // Intervalo entre mordiscos: 2.8 a 5.2 segundos
      const delay = Math.floor(Math.random() * 2400) + 2800;
      timeoutId = setTimeout(() => {
        setChompKey((prev) => prev + 1);
        setIsChomping(true);
        chompDurationTimer = setTimeout(() => {
          setIsChomping(false);
          scheduleNextChomp();
        }, 1250);
      }, delay);
    };

    return () => {
      clearTimeout(timeoutId);
      clearTimeout(chompDurationTimer);
    };
  }, []);

  const handleSelect = (index) => {
    setSelectedIndex(index);
    if (onSelectBoard) {
      onSelectBoard({
        instrument,
        board: boards[index].id,
        boardLabel: boards[index].label
      });
    }
  };

  // Navegación por teclado (Flechas Arriba / Abajo, W / S, Enter, Espacio, Escape)
  useEffect(() => {
    const handleKeyDown = (e) => {
      if (e.key === 'ArrowUp' || e.key === 'w' || e.key === 'W') {
        e.preventDefault();
        setIsKeyboardNav(true);
        setHoveredIndex(null);
        setSelectedIndex((prev) => (prev > 0 ? prev - 1 : boards.length - 1));
      } else if (e.key === 'ArrowDown' || e.key === 's' || e.key === 'S') {
        e.preventDefault();
        setIsKeyboardNav(true);
        setHoveredIndex(null);
        setSelectedIndex((prev) => (prev < boards.length - 1 ? prev + 1 : 0));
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
  }, [selectedIndex, activeIndex, onBack]);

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

        /* Apertura y chasquidos erráticos a saltos (Mandíbula Calavera) */
        @keyframes skullJawBoardErraticChomp {
          0% {
            transform: translate3d(0, 0, 0) rotate(0deg);
          }
          10% {
            /* Fotograma 1: Apertura amplia de impacto */
            transform: translate3d(4px, 48px, 0) rotate(-5.5deg);
          }
          24% {
            /* Fotograma 2: Cierre a medio camino */
            transform: translate3d(2px, 16px, 0) rotate(-2.0deg);
          }
          40% {
            /* Fotograma 3: Apertura errática máxima */
            transform: translate3d(5px, 60px, 0) rotate(-7.0deg);
          }
          58% {
            /* Fotograma 4: Mordisco seco de golpe */
            transform: translate3d(0, 0, 0) rotate(0deg);
          }
          72% {
            /* Fotograma 5: Chasquido intermedio */
            transform: translate3d(3px, 26px, 0) rotate(-3.2deg);
          }
          85% {
            /* Fotograma 6: Clatter / micro-vibración */
            transform: translate3d(1px, 8px, 0) rotate(-1.0deg);
          }
          100% {
            transform: translate3d(0, 0, 0) rotate(0deg);
          }
        }

        /* Balanceo ambiental de la calavera izquierda */
        @keyframes skullBoardSway {
          0%, 100% {
            transform: translate3d(0, 0, 0) rotate(0deg);
          }
          35% {
            transform: translate3d(4px, -4px, 0) rotate(0.6deg);
          }
          70% {
            transform: translate3d(-3px, 3px, 0) rotate(-0.5deg);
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
        {/* Capa 21: Pergamino base */}
        <img
          src={layer21Fondo}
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

        {/* Capa 20: Textura de Suciedad y Desgaste */}
        <img
          src={layer20Suciedad}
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
        {/* CALAVERA ARTICULADA (Cráneo + Mandíbula con apertura)         */}
        {/* ============================================================ */}
        <div
          className="gh-hero-impact"
          style={{
            position: 'absolute',
            inset: 0,
            width: '100%',
            height: '100%',
            zIndex: 4,
            pointerEvents: 'none',
            transformOrigin: '8% 60%'
          }}
        >
          {/* Contenedor anatómico */}
          <div
            style={{
              position: 'absolute',
              inset: 0,
              width: '100%',
              height: '100%',
              pointerEvents: 'none',
              transformOrigin: '8% 60%'
            }}
          >
            {/* Capa 2: Mandíbula articulada móvil con animación errática a saltos (DEBAJO del cráneo) */}
            <div
              key={`board-mandibula-${chompKey}`}
              style={{
                position: 'absolute',
                inset: 0,
                width: '100%',
                height: '100%',
                zIndex: 2,
                pointerEvents: 'none',
                transformOrigin: '3.5% 59.5%',
                animation: isChomping ? 'skullJawBoardErraticChomp 1.25s steps(1) forwards' : 'none',
                transform: 'translate3d(0, 0, 0) rotate(0deg)',
                willChange: 'transform'
              }}
            >
              <img
                src={layer2Mandibula}
                alt="Mandíbula Calavera"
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

            {/* Capa 1: Cráneo superior con dientes superiores (POR ENCIMA de la mandíbula) */}
            <img
              src={layer1Craneo}
              alt="Cráneo Calavera"
              style={{
                position: 'absolute',
                inset: 0,
                width: '100%',
                height: '100%',
                objectFit: 'cover',
                objectPosition: 'center',
                zIndex: 3,
                pointerEvents: 'none'
              }}
            />
          </div>
        </div>

        {/* ============================================================ */}
        {/* TÍTULO Y SUBRAYADO GESTUAL                                    */}
        {/* ============================================================ */}
        {/* Capa 4: Subrayado gestual del título */}
        <img
          src={layer4TitleUnderline}
          alt="Underline SELECT BOARD"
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

        {/* Capa 3: Título SELECT BOARD */}
        <img
          src={layer3TitleText}
          alt="SELECT BOARD"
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
        {/* FRANJAS ROJAS DE SELECCIÓN (SOLO LA OPCIÓN ACTIVA)          */}
        {/* ============================================================ */}
        {boards.map((b, idx) => {
          const isSelected = activeIndex === idx;
          if (!isSelected) return null;

          return (
            <div
              key={`franja-${b.id}`}
              style={{
                position: 'absolute',
                inset: 0,
                width: '100%',
                height: '100%',
                zIndex: 11,
                pointerEvents: 'none',
                transformOrigin: b.origin
              }}
            >
              <img
                src={b.franjaImg}
                alt={`Franja ${b.label}`}
                style={{
                  position: 'absolute',
                  inset: 0,
                  width: '100%',
                  height: '100%',
                  objectFit: 'cover',
                  objectPosition: 'center',
                  pointerEvents: 'none',
                  transformOrigin: b.origin,
                  animation: 'cartoonBoil 0.38s steps(1) infinite',
                  filter: 'drop-shadow(0 0 10px rgba(185, 28, 28, 0.8)) drop-shadow(0 0 3px rgba(220, 38, 38, 0.9))'
                }}
              />
            </div>
          );
        })}

        {/* ============================================================ */}
        {/* TEXTOS DE LAS PLACAS (PICO, YD-RP2040, PRO MICRO, NANO, LGT)  */}
        {/* ============================================================ */}
        {boards.map((b, idx) => {
          const isSelected = activeIndex === idx;

          return (
            <img
              key={`text-${b.id}`}
              src={b.textImg}
              alt={b.label}
              className="gh-ui-reveal"
              style={{
                position: 'absolute',
                inset: 0,
                width: '100%',
                height: '100%',
                objectFit: 'cover',
                objectPosition: 'center',
                zIndex: 12,
                pointerEvents: 'none',
                transformOrigin: b.origin,
                filter: isSelected
                  ? 'brightness(1.18) drop-shadow(0 0 6px rgba(255, 255, 255, 0.5))'
                  : 'brightness(1)',
                transition: 'filter 0.2s ease'
              }}
            />
          );
        })}

        {/* ============================================================ */}
        {/* IMAGEN DE LA PLACA SELECCIONADA A LA DERECHA                 */}
        {/* ============================================================ */}
        {boards.map((b, idx) => {
          const isSelected = activeIndex === idx;

          return (
            <img
              key={`board-preview-${b.id}`}
              src={b.boardImg}
              alt={b.label}
              style={{
                position: 'absolute',
                inset: 0,
                width: '100%',
                height: '100%',
                objectFit: 'cover',
                objectPosition: 'center',
                zIndex: 15,
                pointerEvents: 'none',
                opacity: isSelected ? 1 : 0,
                transform: isSelected ? 'scale(1) translate3d(0, 0, 0)' : 'scale(0.97) translate3d(12px, 0, 0)',
                filter: isSelected
                  ? 'drop-shadow(0 14px 28px rgba(0, 0, 0, 0.85)) drop-shadow(0 0 20px rgba(185, 28, 28, 0.35)) brightness(1.05)'
                  : 'none',
                transition: 'opacity 0.28s cubic-bezier(0.16, 1, 0.3, 1), transform 0.28s cubic-bezier(0.16, 1, 0.3, 1)'
              }}
            />
          );
        })}

        {/* ============================================================ */}
        {/* HITBOXES DE SELECCIÓN E INTERACCIÓN CON RATÓN               */}
        {/* ============================================================ */}
        {boards.map((b, idx) => (
          <div
            key={`hitbox-${b.id}`}
            onMouseEnter={() => {
              setIsKeyboardNav(false);
              setHoveredIndex(idx);
            }}
            onMouseLeave={() => setHoveredIndex(null)}
            onClick={() => handleSelect(idx)}
            style={{
              position: 'absolute',
              top: b.hitbox.top,
              left: '23%',
              width: '28%',
              height: b.hitbox.height,
              cursor: 'pointer',
              zIndex: 22,
              pointerEvents: 'auto'
            }}
          />
        ))}

        {/* Capa 0: Overlay frontal de textura grunge (pngwing) */}
        <img
          src={layer0Overlay}
          alt="Overlay Textura"
          className="gh-backdrop-reveal"
          style={{
            position: 'absolute',
            inset: 0,
            width: '100%',
            height: '100%',
            objectFit: 'cover',
            objectPosition: 'center',
            zIndex: 25,
            pointerEvents: 'none',
            mixBlendMode: 'multiply',
            opacity: 0.65
          }}
        />

        {/* Botón Volver a la Selección de Instrumento */}
        <BackButton onClick={onBack} title="Volver a Instrumentos" />

        {/* Viñeta perimetral de encuadre cinematográfico */}
        <div
          style={{
            position: 'absolute',
            inset: 0,
            background: 'radial-gradient(ellipse 76% 70% at 50% 50%, rgba(0, 0, 0, 0) 36%, rgba(6, 8, 12, 0.38) 66%, rgba(3, 4, 7, 0.78) 88%, rgba(1, 2, 4, 0.94) 100%)',
            zIndex: 30,
            pointerEvents: 'none'
          }}
        />
        <div
          style={{
            position: 'absolute',
            inset: 0,
            boxShadow: 'inset 0 0 70px rgba(0, 0, 0, 0.65), inset 0 0 130px rgba(0, 0, 0, 0.5)',
            zIndex: 31,
            pointerEvents: 'none'
          }}
        />
      </div>
    </div>
  );
}

export default SelectBoardView;

