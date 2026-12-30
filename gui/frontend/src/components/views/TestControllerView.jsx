import React, { useState, useEffect } from 'react';
import layer0Texture from '../../assets/screens/test/test_0000_pngwing.com _2_.png';
import layer2Title from '../../assets/screens/test/test_0002_SETTINGS_text_27pt.png';
import layer3Underline from '../../assets/screens/test/test_0003_Layer 4.png';
import layer4TextGuitar from '../../assets/screens/test/test_0004_Install_text_19.2pt.png';
import layer5SkullLeft from '../../assets/screens/test/test_0005_skull1_image.png';
import layer6SkullRight from '../../assets/screens/test/test_0006_skull2_image.png';
import layer7TextBass from '../../assets/screens/test/test_0007_ClearCache_text_19.2pt.png';
import layer8TextDrum from '../../assets/screens/test/test_0008_ClearCache_text_19.2pt.png';
import layer9FranjaBass from '../../assets/screens/test/test_0009_Layer 5.png';
import layer10FranjaGuitar from '../../assets/screens/test/test_0010_Layer 2.png';
import layer11FranjaDrum from '../../assets/screens/test/test_0011_Layer 1.png';
import layer12Suciedad from '../../assets/screens/test/test_0012_suciedad.png';
import layer13Fondo from '../../assets/screens/test/test_0013_Layer 0.png';
import BackButton from '../common/BackButton';

/**
 * TestControllerView
 * 
 * Pantalla 1: Selección de Instrumento a Probar (GUITAR, DRUM, BASS)
 * - Calaveras laterales con animación lenta de respiración e impacto de entrada.
 * - Título 'TEST CONTROLLER' con subrayado gestual.
 * - Franjas rojas con animación stop-motion (Line Boil) que se activan
 *   estrictamente de forma individual al pasar el cursor o navegar por teclado.
 * - Viñeta perimetral de encuadre.
 */
export function TestControllerView({ onSelectInstrument, onBack }) {
  // 0: GUITAR, 1: DRUM, 2: BASS
  const [selectedIndex, setSelectedIndex] = useState(0);
  const [hoveredIndex, setHoveredIndex] = useState(null);
  const [isKeyboardNav, setIsKeyboardNav] = useState(false);
  const [isTransitioning, setIsTransitioning] = useState(false);

  const activeIndex = hoveredIndex !== null ? hoveredIndex : (isKeyboardNav ? selectedIndex : null);

  const testOptions = [
    {
      id: 0,
      key: 'guitar',
      label: 'GUITAR',
      textImg: layer4TextGuitar,
      franjaImg: layer10FranjaGuitar,
      origin: '48.8% 36.7%'
    },
    {
      id: 1,
      key: 'drum',
      label: 'DRUM',
      textImg: layer8TextDrum,
      franjaImg: layer11FranjaDrum,
      origin: '49.5% 45.6%'
    },
    {
      id: 2,
      key: 'bass',
      label: 'BASS',
      textImg: layer7TextBass,
      franjaImg: layer9FranjaBass,
      origin: '50.1% 54.6%'
    }
  ];

  const handleExecute = (index) => {
    if (isTransitioning) return;
    setIsTransitioning(true);
    const opt = testOptions[index];
    setTimeout(() => {
      if (onSelectInstrument) {
        onSelectInstrument(opt.key);
      }
    }, 240);
  };

  // Navegación por teclado
  useEffect(() => {
    const handleKeyDown = (e) => {
      if (isTransitioning) return;

      if (e.key === 'ArrowUp' || e.key === 'w' || e.key === 'W') {
        e.preventDefault();
        setIsKeyboardNav(true);
        setHoveredIndex(null);
        setSelectedIndex((prev) => (prev > 0 ? prev - 1 : testOptions.length - 1));
      } else if (e.key === 'ArrowDown' || e.key === 's' || e.key === 'S') {
        e.preventDefault();
        setIsKeyboardNav(true);
        setHoveredIndex(null);
        setSelectedIndex((prev) => (prev < testOptions.length - 1 ? prev + 1 : 0));
      } else if (e.key === 'Enter' || e.key === ' ') {
        e.preventDefault();
        const target = activeIndex !== null ? activeIndex : selectedIndex;
        handleExecute(target);
      } else if (e.key === 'Escape' || e.key === 'Backspace') {
        e.preventDefault();
        if (onBack) onBack();
      }
    };

    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [selectedIndex, activeIndex, isTransitioning, onBack]);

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
        justifyContent: 'center',
        filter: isTransitioning ? 'blur(10px) brightness(0.4)' : 'none',
        opacity: isTransitioning ? 0 : 1,
        transition: 'filter 0.24s cubic-bezier(0.4, 0, 0.2, 1), opacity 0.24s cubic-bezier(0.4, 0, 0.2, 1)'
      }}
    >
      <style>{`
        /* Stop-Motion / Line Boil de la franja roja activa */
        @keyframes cartoonBoil {
          0% {
            transform: translate3d(0, 0, 0) scale(1, 1) rotate(0deg);
          }
          16.6% {
            transform: translate3d(2px, -1.2px, 0) scale(1.02, 0.985) rotate(0.5deg);
          }
          33.3% {
            transform: translate3d(-1.8px, 1.4px, 0) scale(0.985, 1.02) rotate(-0.4deg);
          }
          50% {
            transform: translate3d(1.8px, 1px, 0) scale(1.015, 0.99) rotate(0.3deg);
          }
          66.6% {
            transform: translate3d(-2px, -1.2px, 0) scale(0.99, 1.015) rotate(-0.6deg);
          }
          83.3% {
            transform: translate3d(1.2px, -1.5px, 0) scale(1.02, 0.985) rotate(0.4deg);
          }
          100% {
            transform: translate3d(0, 0, 0) scale(1, 1) rotate(0deg);
          }
        }

        /* Balanceo atmosférico de calavera izquierda */
        @keyframes skullLeftSway {
          0%, 100% {
            transform: translate3d(0, 0, 0) rotate(0deg);
          }
          28% {
            transform: translate3d(8px, -4px, 0) rotate(0.8deg);
          }
          72% {
            transform: translate3d(-6px, 3px, 0) rotate(-0.6deg);
          }
        }

        /* Balanceo atmosférico de calavera derecha */
        @keyframes skullRightSway {
          0%, 100% {
            transform: translate3d(0, 0, 0) rotate(0deg);
          }
          32% {
            transform: translate3d(-8px, -5px, 0) rotate(-0.8deg);
          }
          68% {
            transform: translate3d(6px, 2px, 0) rotate(0.6deg);
          }
        }
      `}</style>

      {/* Contenedor sincronizado 16:9 */}
      <div
        style={{
          position: 'relative',
          width: '100%',
          height: '100%',
          overflow: 'hidden'
        }}
      >
        {/* Capa 13: Fondo Pergamino */}
        <img
          src={layer13Fondo}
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

        {/* Capa 12: Textura de Suciedad y Desgaste */}
        <img
          src={layer12Suciedad}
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

        {/* Capa 5: Calavera Izquierda (Hero Impact en 3 fotogramas) */}
        <div
          className="gh-hero-impact"
          style={{
            position: 'absolute',
            inset: 0,
            width: '100%',
            height: '100%',
            zIndex: 3,
            pointerEvents: 'none',
            transformOrigin: '12% 50%'
          }}
        >
          <img
            src={layer5SkullLeft}
            alt="Calavera Izquierda"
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

        {/* Capa 6: Calavera Derecha (Hero Impact en 3 fotogramas) */}
        <div
          className="gh-hero-impact"
          style={{
            position: 'absolute',
            inset: 0,
            width: '100%',
            height: '100%',
            zIndex: 4,
            pointerEvents: 'none',
            transformOrigin: '88% 50%'
          }}
        >
          <img
            src={layer6SkullRight}
            alt="Calavera Derecha"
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

        {/* Capas 9, 10, 11: Franja roja de selección (SOLO la opción seleccionada) */}
        {testOptions.map((opt) => {
          const isSelected = activeIndex === opt.id;
          if (!isSelected) return null;
          return (
            <div
              key={`franja-${opt.id}`}
              style={{
                position: 'absolute',
                inset: 0,
                width: '100%',
                height: '100%',
                zIndex: 6,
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
                  transformOrigin: opt.origin,
                  animation: 'cartoonBoil 0.38s steps(1) infinite',
                  filter: 'drop-shadow(0 0 10px rgba(185, 28, 28, 0.8)) drop-shadow(0 0 2px rgba(220, 38, 38, 0.9))'
                }}
              />
            </div>
          );
        })}

        {/* Capa 3: Subrayado gestual debajo del título */}
        <img
          src={layer3Underline}
          alt="Underline TEST CONTROLLER"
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

        {/* Capa 2: Título TEST CONTROLLER */}
        <img
          src={layer2Title}
          alt="TEST CONTROLLER"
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

        {/* Capas 4, 7, 8: Textos de opciones (GUITAR, DRUM, BASS) */}
        {testOptions.map((opt) => {
          const isSelected = activeIndex === opt.id;
          return (
            <img
              key={`text-${opt.id}`}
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
                zIndex: 12,
                pointerEvents: 'none',
                filter: isSelected
                  ? 'brightness(1.22) drop-shadow(0 0 4px rgba(255, 255, 255, 0.6))'
                  : 'brightness(0.95)',
                transform: isSelected ? 'scale(1.02)' : 'scale(1)',
                transformOrigin: opt.origin,
                transition: 'transform 0.16s ease, filter 0.16s ease'
              }}
            />
          );
        })}

        {/* Capa 0: Overlay Textura Superior */}
        <img
          src={layer0Texture}
          alt="Overlay Textura"
          style={{
            position: 'absolute',
            inset: 0,
            width: '100%',
            height: '100%',
            objectFit: 'cover',
            objectPosition: 'center',
            zIndex: 14,
            pointerEvents: 'none'
          }}
        />

        {/* Hitbox unificado para hover continuo sin parpadeos */}
        <div
          onMouseLeave={() => setHoveredIndex(null)}
          style={{
            position: 'absolute',
            top: '30%',
            left: '38%',
            width: '24%',
            height: '32%',
            zIndex: 25,
            display: 'flex',
            flexDirection: 'column',
            pointerEvents: 'auto'
          }}
        >
          {testOptions.map((opt) => (
            <div
              key={`hitbox-${opt.id}`}
              onClick={() => handleExecute(opt.id)}
              onMouseEnter={() => {
                setIsKeyboardNav(false);
                setHoveredIndex(opt.id);
                setSelectedIndex(opt.id);
              }}
              style={{
                flex: 1,
                cursor: 'pointer'
              }}
            />
          ))}
        </div>

        {/* Botón Volver al Menú Principal */}
        <BackButton onClick={onBack} title="Volver al Menú" />

        {/* ============================================================ */}
        {/* VIÑETA DE ENCUADRE                                           */}
        {/* ============================================================ */}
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

export default TestControllerView;

