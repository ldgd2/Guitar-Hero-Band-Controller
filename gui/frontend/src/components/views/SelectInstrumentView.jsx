import React, { useState, useEffect } from 'react';
import layer0Overlay from '../../assets/screens/selectInstrument/selectInstrument_0000_pngwing.com _2_.png';
import layer1Craneo1 from '../../assets/screens/selectInstrument/selectInstrument_0001_craneo1_image.png';
import layer2Craneo2 from '../../assets/screens/selectInstrument/selectInstrument_0002_craneo2_image.png';
import layer3Mandibula1 from '../../assets/screens/selectInstrument/selectInstrument_0003_mandibula1_image.png';
import layer4Mandibula2 from '../../assets/screens/selectInstrument/selectInstrument_0004_mandibula2_image.png';
import layer5TitleText from '../../assets/screens/selectInstrument/selectInstrument_0005_install_text_27pt.png';
import layer6GuitarChar from '../../assets/screens/selectInstrument/selectInstrument_0006_guitar_4.167x.png';
import layer7DrumChar from '../../assets/screens/selectInstrument/selectInstrument_0007_drum_4.167x.png';
import layer8BassChar from '../../assets/screens/selectInstrument/selectInstrument_0008_bass_4.167x.png';
import layer9GuitarText from '../../assets/screens/selectInstrument/selectInstrument_0009_Guitar.png';
import layer10DrumText from '../../assets/screens/selectInstrument/selectInstrument_0010_drums.png';
import layer11BassText from '../../assets/screens/selectInstrument/selectInstrument_0011_BASS.png';
import layer12TitleUnderline from '../../assets/screens/selectInstrument/selectInstrument_0012_Layer 1.png';
import layer13GuitarFranja from '../../assets/screens/selectInstrument/selectInstrument_0013_Layer 4.png';
import layer14DrumFranja from '../../assets/screens/selectInstrument/selectInstrument_0014_Layer 3.png';
import layer15BassFranja from '../../assets/screens/selectInstrument/selectInstrument_0015_Layer 2.png';
import layer16Suciedad from '../../assets/screens/selectInstrument/selectInstrument_0016_suciedad.png';
import layer17Fondo from '../../assets/screens/selectInstrument/selectInstrument_0017_Layer 0.png';
import BackButton from '../common/BackButton';

/**
 * SelectInstrumentView
 *
 * Vista de Selección de Instrumento:
 * - Opciones: BASS, DRUMS, GUITAR.
 * - Ambas calaveras articuladas con cráneo y mandíbula separados (Cráneo 1/2 y Mandíbula 1/2).
 * - Animación errática por fotogramas de impacto: abren y cierran la boca de manera errática
 *   en la transición de entrada y periódicamente en momentos aleatorios.
 * - Franja roja de selección exclusiva con animación stop-motion de trazos dibujados a mano.
 */
export function SelectInstrumentView({ onSelectInstrument, onBack }) {
  // 0: BASS, 1: DRUMS, 2: GUITAR
  const [selectedIndex, setSelectedIndex] = useState(1);
  const [hoveredIndex, setHoveredIndex] = useState(null);
  const [isKeyboardNav, setIsKeyboardNav] = useState(false);

  // La franja roja se muestra únicamente en la opción activa
  const activeIndex = hoveredIndex !== null ? hoveredIndex : (isKeyboardNav ? selectedIndex : null);

  const instruments = [
    {
      id: 'bass',
      label: 'BASS',
      charImg: layer8BassChar,
      textImg: layer11BassText,
      franjaImg: layer15BassFranja,
      origin: '27.0% 72.7%',
      hitbox: { left: '18%', width: '23%' }
    },
    {
      id: 'drums',
      label: 'DRUMS',
      charImg: layer7DrumChar,
      textImg: layer10DrumText,
      franjaImg: layer14DrumFranja,
      origin: '52.5% 72.7%',
      hitbox: { left: '42%', width: '23%' }
    },
    {
      id: 'guitar',
      label: 'GUITAR',
      charImg: layer6GuitarChar,
      textImg: layer9GuitarText,
      franjaImg: layer13GuitarFranja,
      origin: '76.6% 72.7%',
      hitbox: { left: '66%', width: '23%' }
    }
  ];



  const handleSelect = (index) => {
    setSelectedIndex(index);
    if (onSelectInstrument) {
      onSelectInstrument(instruments[index].id);
    }
  };

  // Navegación por teclado (Flechas Izquierda / Derecha, A / D, Enter, Espacio, Escape)
  useEffect(() => {
    const handleKeyDown = (e) => {
      if (e.key === 'ArrowLeft' || e.key === 'a' || e.key === 'A') {
        e.preventDefault();
        setIsKeyboardNav(true);
        setHoveredIndex(null);
        setSelectedIndex((prev) => (prev > 0 ? prev - 1 : instruments.length - 1));
      } else if (e.key === 'ArrowRight' || e.key === 'd' || e.key === 'D') {
        e.preventDefault();
        setIsKeyboardNav(true);
        setHoveredIndex(null);
        setSelectedIndex((prev) => (prev < instruments.length - 1 ? prev + 1 : 0));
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

        /* ════════════════════════════════════════════════════════════════ */
        /* ANIMACIONES ERRÁTICAS DE APERTURA Y CIERRE (MANDÍBULA 1 Y 2)   */
        /* ════════════════════════════════════════════════════════════════ */

        /* Mandíbula 1 (Calavera Superior Derecha) - Chasquidos erráticos orgánicos */
        @keyframes skullJaw1ErraticChomp {
          0%, 100% {
            transform: translate3d(0, 0, 0) rotate(0deg);
          }
          16% {
            transform: translate3d(0, 0, 0) rotate(0deg);
          }
          22% {
            /* Fotograma 1: Apertura rápida errática */
            transform: translate3d(4px, 26px, 0) rotate(3deg);
          }
          28% {
            /* Fotograma 2: Cierre a medio camino */
            transform: translate3d(2px, 8px, 0) rotate(1deg);
          }
          34% {
            /* Fotograma 3: Apertura amplia */
            transform: translate3d(5px, 32px, 0) rotate(4deg);
          }
          40% {
            /* Fotograma 4: Mordisco seco de impacto */
            transform: translate3d(0, 0, 0) rotate(0deg);
          }
          44% {
            /* Clatter / micro-vibración del impacto */
            transform: translate3d(1px, 2px, 0) rotate(0.4deg);
          }
          48% {
            transform: translate3d(0, 0, 0) rotate(0deg);
          }
          68% {
            transform: translate3d(0, 0, 0) rotate(0deg);
          }
          73% {
            /* Fotograma 5: Doble chasquido errático rápido */
            transform: translate3d(3px, 16px, 0) rotate(2deg);
          }
          78% {
            transform: translate3d(0, 0, 0) rotate(0deg);
          }
          83% {
            transform: translate3d(4px, 22px, 0) rotate(2.6deg);
          }
          89% {
            transform: translate3d(0, 0, 0) rotate(0deg);
          }
        }

        /* Mandíbula 2 (Calavera Inferior Izquierda) - Chasquidos erráticos desfasados */
        @keyframes skullJaw2ErraticChomp {
          0%, 100% {
            transform: translate3d(0, 0, 0) rotate(0deg);
          }
          20% {
            transform: translate3d(0, 0, 0) rotate(0deg);
          }
          26% {
            /* Apertura rápida hacia abajo */
            transform: translate3d(3px, 28px, 0) rotate(-3deg);
          }
          31% {
            /* Cierre a medio camino */
            transform: translate3d(1px, 9px, 0) rotate(-1deg);
          }
          37% {
            /* Apertura amplia */
            transform: translate3d(4px, 34px, 0) rotate(-3.8deg);
          }
          43% {
            /* Mordisco seco de golpe */
            transform: translate3d(0, 0, 0) rotate(0deg);
          }
          47% {
            /* Micro-vibración */
            transform: translate3d(-1px, 2px, 0) rotate(-0.4deg);
          }
          51% {
            transform: translate3d(0, 0, 0) rotate(0deg);
          }
          65% {
            transform: translate3d(0, 0, 0) rotate(0deg);
          }
          70% {
            /* Chasquido repentino */
            transform: translate3d(2px, 18px, 0) rotate(-1.8deg);
          }
          75% {
            transform: translate3d(0, 0, 0) rotate(0deg);
          }
          80% {
            transform: translate3d(3px, 24px, 0) rotate(-2.5deg);
          }
          86% {
            transform: translate3d(0, 0, 0) rotate(0deg);
          }
        }

        /* Balanceo ambiental continuo del Cráneo 1 (Superior) */
        @keyframes skull1Sway {
          0%, 100% {
            transform: translate3d(0, 0, 0) rotate(0deg);
          }
          35% {
            transform: translate3d(-5px, 4px, 0) rotate(-0.6deg);
          }
          70% {
            transform: translate3d(4px, -3px, 0) rotate(0.5deg);
          }
        }

        /* Balanceo ambiental continuo del Cráneo 2 (Inferior) */
        @keyframes skull2Sway {
          0%, 100% {
            transform: translate3d(0, 0, 0) rotate(0deg);
          }
          38% {
            transform: translate3d(4px, -4px, 0) rotate(0.6deg);
          }
          72% {
            transform: translate3d(-4px, 3px, 0) rotate(-0.5deg);
          }
        }

        /* Groove rítmico de los 3 personajes */
        @keyframes charGrooveBass {
          0%, 100% { transform: translateY(0) rotate(0deg); }
          50% { transform: translateY(-3px) rotate(-0.6deg); }
        }
        @keyframes charGrooveDrum {
          0%, 100% { transform: translateY(0) rotate(0deg); }
          50% { transform: translateY(-4px) rotate(0.5deg); }
        }
        @keyframes charGrooveGuitar {
          0%, 100% { transform: translateY(0) rotate(0deg); }
          50% { transform: translateY(-3px) rotate(0.7deg); }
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
        {/* Capa 17: Pergamino base */}
        <img
          src={layer17Fondo}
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

        {/* Capa 16: Textura de Suciedad y Desgaste */}
        <img
          src={layer16Suciedad}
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
        {/* CALAVERA 2: INFERIOR IZQUIERDA (Cráneo 2 + Mandíbula 2)       */}
        {/* ============================================================ */}
        <div
          className="gh-hero-impact"
          style={{
            position: 'absolute',
            inset: 0,
            width: '100%',
            height: '100%',
            zIndex: 3,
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
            {/* Capa 4: Mandíbula 2 articulada con animación errática (DEBAJO del cráneo) */}
            <div
              style={{
                position: 'absolute',
                inset: 0,
                width: '100%',
                height: '100%',
                zIndex: 2,
                pointerEvents: 'none',
                transformOrigin: '3.5% 59.5%',
                animation: 'skullJaw2ErraticChomp 5.4s cubic-bezier(0.2, 0.8, 0.2, 1) infinite',
                transform: 'translate3d(0, 0, 0) rotate(0deg)',
                willChange: 'transform'
              }}
            >
              <img
                src={layer4Mandibula2}
                alt="Mandíbula 2"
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

            {/* Capa 2: Cráneo 2 (POR ENCIMA de la mandíbula para oclusión anatómica limpia) */}
            <img
              src={layer2Craneo2}
              alt="Cráneo 2"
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
        {/* CALAVERA 1: SUPERIOR DERECHA (Cráneo 1 + Mandíbula 1)         */}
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
            transformOrigin: '92% 18%'
          }}
        >
          {/* Contenedor anatómico del cráneo */}
          <div
            style={{
              position: 'absolute',
              inset: 0,
              width: '100%',
              height: '100%',
              pointerEvents: 'none',
              transformOrigin: '92% 18%'
            }}
          >
            {/* Capa 3: Mandíbula 1 articulada con animación errática (DEBAJO del cráneo) */}
            <div
              style={{
                position: 'absolute',
                inset: 0,
                width: '100%',
                height: '100%',
                zIndex: 2,
                pointerEvents: 'none',
                transformOrigin: '88% 12%',
                animation: 'skullJaw1ErraticChomp 4.8s cubic-bezier(0.2, 0.8, 0.2, 1) infinite',
                transform: 'translate3d(0, 0, 0) rotate(0deg)',
                willChange: 'transform'
              }}
            >
              <img
                src={layer3Mandibula1}
                alt="Mandíbula 1"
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

            {/* Capa 1: Cráneo 1 (POR ENCIMA de la mandíbula para oclusión anatómica limpia) */}
            <img
              src={layer1Craneo1}
              alt="Cráneo 1"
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
        {/* Capa 12: Subrayado gestual del título */}
        <img
          src={layer12TitleUnderline}
          alt="Underline SELECT AN INSTRUMENT"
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

        {/* Capa 5: Título SELECT AN INSTRUMENT */}
        <img
          src={layer5TitleText}
          alt="SELECT AN INSTRUMENT"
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
        {/* PERSONAJES DE INSTRUMENTOS (BASS, DRUMS, GUITAR)             */}
        {/* ============================================================ */}
        {instruments.map((inst, idx) => {
          const isSelected = activeIndex === idx;
          const grooveAnim =
            idx === 0
              ? 'charGrooveBass 3.2s ease-in-out infinite'
              : idx === 1
              ? 'charGrooveDrum 2.8s ease-in-out infinite'
              : 'charGrooveGuitar 3s ease-in-out infinite';

          return (
            <div
              key={`char-wrap-${inst.id}`}
              className="gh-ui-reveal"
              style={{
                position: 'absolute',
                inset: 0,
                width: '100%',
                height: '100%',
                zIndex: 10,
                pointerEvents: 'none',
                transformOrigin: inst.origin,
                transform: isSelected ? 'translateY(-8px) scale(1.025)' : 'translateY(0) scale(1)',
                transition: 'transform 0.22s cubic-bezier(0.16, 1, 0.3, 1)'
              }}
            >
              <div
                style={{
                  position: 'absolute',
                  inset: 0,
                  width: '100%',
                  height: '100%',
                  animation: grooveAnim,
                  willChange: 'transform'
                }}
              >
                <img
                  src={inst.charImg}
                  alt={inst.label}
                  style={{
                    position: 'absolute',
                    inset: 0,
                    width: '100%',
                    height: '100%',
                    objectFit: 'cover',
                    objectPosition: 'center',
                    pointerEvents: 'none',
                    filter: isSelected
                      ? 'drop-shadow(0 6px 14px rgba(0, 0, 0, 0.75)) drop-shadow(0 0 8px rgba(185, 28, 28, 0.4))'
                      : 'drop-shadow(0 4px 10px rgba(0, 0, 0, 0.6))',
                    transition: 'filter 0.22s ease'
                  }}
                />
              </div>
            </div>
          );
        })}

        {/* ============================================================ */}
        {/* FRANJAS ROJAS DE SELECCIÓN (SOLO LA OPCIÓN ACTIVA)          */}
        {/* ============================================================ */}
        {instruments.map((inst, idx) => {
          const isSelected = activeIndex === idx;
          if (!isSelected) return null;

          return (
            <div
              key={`franja-${inst.id}`}
              style={{
                position: 'absolute',
                inset: 0,
                width: '100%',
                height: '100%',
                zIndex: 12,
                pointerEvents: 'none',
                transformOrigin: inst.origin
              }}
            >
              <img
                src={inst.franjaImg}
                alt={`Franja ${inst.label}`}
                style={{
                  position: 'absolute',
                  inset: 0,
                  width: '100%',
                  height: '100%',
                  objectFit: 'cover',
                  objectPosition: 'center',
                  pointerEvents: 'none',
                  transformOrigin: inst.origin,
                  animation: 'cartoonBoil 0.38s steps(1) infinite',
                  filter: 'drop-shadow(0 0 10px rgba(185, 28, 28, 0.8)) drop-shadow(0 0 3px rgba(220, 38, 38, 0.9))'
                }}
              />
            </div>
          );
        })}

        {/* ============================================================ */}
        {/* TEXTOS DE LOS INSTRUMENTOS (BASS, DRUMS, GUITAR)             */}
        {/* ============================================================ */}
        {instruments.map((inst, idx) => {
          const isSelected = activeIndex === idx;

          return (
            <img
              key={`text-${inst.id}`}
              src={inst.textImg}
              alt={inst.label}
              className="gh-ui-reveal"
              style={{
                position: 'absolute',
                inset: 0,
                width: '100%',
                height: '100%',
                objectFit: 'cover',
                objectPosition: 'center',
                zIndex: 13,
                pointerEvents: 'none',
                transformOrigin: inst.origin,
                filter: isSelected
                  ? 'brightness(1.18) drop-shadow(0 0 6px rgba(255, 255, 255, 0.5))'
                  : 'brightness(1)',
                transition: 'filter 0.2s ease'
              }}
            />
          );
        })}

        {/* ============================================================ */}
        {/* HITBOXES DE SELECCIÓN E INTERACCIÓN CON RATÓN               */}
        {/* ============================================================ */}
        {instruments.map((inst, idx) => (
          <div
            key={`hitbox-${inst.id}`}
            onMouseEnter={() => {
              setIsKeyboardNav(false);
              setHoveredIndex(idx);
            }}
            onMouseLeave={() => setHoveredIndex(null)}
            onClick={() => handleSelect(idx)}
            style={{
              position: 'absolute',
              top: '26%',
              left: inst.hitbox.left,
              width: inst.hitbox.width,
              height: '58%',
              cursor: 'pointer',
              zIndex: 20,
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

        {/* Botón Volver al Menú Principal */}
        <BackButton onClick={onBack} title="Volver al Menú" />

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

export default SelectInstrumentView;
