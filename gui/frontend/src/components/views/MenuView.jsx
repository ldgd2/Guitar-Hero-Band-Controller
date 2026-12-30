import React, { useState, useEffect } from 'react';
import layer0 from '../../assets/screens/menu/menu_0000_Layer 3.png';
import layer1TextTest from '../../assets/screens/menu/menu_0001_Test_text.png';
import layer2TextInstall from '../../assets/screens/menu/menu_0002_Install_text.png';
import layer3TextSettings from '../../assets/screens/menu/menu_0003_SETTINGS_text.png';
import layer4Logo from '../../assets/screens/menu/menu_0004_logo.png';
import layer5FranjaTest from '../../assets/screens/menu/menu_0005_Layer 2.png';
import layer6FranjaSettings from '../../assets/screens/menu/menu_0006_Layer 1.png';
import layer7FranjaInstall from '../../assets/screens/menu/menu_0007_franja_4.167x.png';
import layer8Skull from '../../assets/screens/menu/menu_0008_skull.png';
import layer9Suciedad from '../../assets/screens/menu/menu_0009_suciedad.png';
import layer10Fondo from '../../assets/screens/menu/menu_0010_Layer 0.png';

/**
 * MenuView
 * 
 * Vista de Menú Principal con:
 * - Selección guiada mediante franjas de pincel rojo (Install, Settings, Test).
 * - Efecto "Line Boil / Stop-motion" (caricatura cuadro a cuadro) en la franja activa.
 * - Animación atmosférica lenta y fluida en la calavera (Skull).
 * - Viñeta cinematográfica en bordes y esquinas.
 */
export function MenuView({ onSelectInstall, onSelectSettings, onSelectTest, onBack }) {
  // 0: Install, 1: Settings, 2: Test
  const [selectedIndex, setSelectedIndex] = useState(0);
  const [hoveredIndex, setHoveredIndex] = useState(null);
  const [isKeyboardNav, setIsKeyboardNav] = useState(false);
  const [isTransitioning, setIsTransitioning] = useState(false);

  // La franja roja se muestra únicamente en la opción que tiene el cursor encima o seleccionada por teclado
  const activeIndex = hoveredIndex !== null ? hoveredIndex : (isKeyboardNav ? selectedIndex : null);

  const menuOptions = [
    {
      id: 0,
      key: 'install',
      label: 'INSTALL',
      action: onSelectInstall,
      textImg: layer2TextInstall,
      franjaImg: layer7FranjaInstall,
      origin: '36.2% 54.8%',
      // Coordenadas aproximadas en 1920x1080: bbox x: 489..902, y: 546..638
      area: { top: '51%', left: '25%', width: '22%', height: '8.5%' }
    },
    {
      id: 1,
      key: 'settings',
      label: 'SETTINGS',
      action: onSelectSettings,
      textImg: layer3TextSettings,
      franjaImg: layer6FranjaSettings,
      origin: '36.2% 63.2%',
      // bbox x: 489..902, y: 637..729
      area: { top: '59.5%', left: '25%', width: '22%', height: '8.5%' }
    },
    {
      id: 2,
      key: 'test',
      label: 'TEST',
      action: onSelectTest,
      textImg: layer1TextTest,
      franjaImg: layer5FranjaTest,
      origin: '36.2% 71.8%',
      // bbox x: 488..901, y: 729..821
      area: { top: '68%', left: '25%', width: '22%', height: '8.5%' }
    }
  ];

  const handleExecuteOption = (index) => {
    if (isTransitioning) return;
    setSelectedIndex(index);
    setIsTransitioning(true);

    const opt = menuOptions[index];
    setTimeout(() => {
      if (opt && opt.action) {
        opt.action();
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
        setSelectedIndex((prev) => (prev > 0 ? prev - 1 : menuOptions.length - 1));
      } else if (e.key === 'ArrowDown' || e.key === 's' || e.key === 'S') {
        e.preventDefault();
        setIsKeyboardNav(true);
        setHoveredIndex(null);
        setSelectedIndex((prev) => (prev < menuOptions.length - 1 ? prev + 1 : 0));
      } else if (e.key === 'Enter' || e.key === ' ') {
        e.preventDefault();
        const target = activeIndex !== null ? activeIndex : selectedIndex;
        handleExecuteOption(target);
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
        filter: isTransitioning ? 'blur(14px) brightness(0.35)' : 'none',
        opacity: isTransitioning ? 0 : 1,
        transform: isTransitioning ? 'scale(1.03)' : 'scale(1)',
        transition: 'filter 0.24s cubic-bezier(0.4, 0, 0.2, 1), opacity 0.24s cubic-bezier(0.4, 0, 0.2, 1), transform 0.24s cubic-bezier(0.4, 0, 0.2, 1)'
      }}
    >
      <style>{`
        /* Efecto Stop-Motion / Line Boil (Caricatura dibujada a mano, vibración cuadro a cuadro) */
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
            transform: translate3d(1.4px, -1.8px, 0) scale(1.024, 0.98) rotate(0.5deg);
          }
          100% {
            transform: translate3d(0, 0, 0) scale(1, 1) rotate(0deg);
          }
        }

        /* Animación lenta y atmosférica para la calavera (Skull) */
        @keyframes skullSlowSway {
          0% {
            transform: translate3d(0, 0, 0) rotate(0deg);
          }
          20% {
            transform: translate3d(-10px, -4px, 0) rotate(-1.2deg);
          }
          38% {
            transform: translate3d(-16px, 2px, 0) rotate(-1.8deg);
          }
          58% {
            transform: translate3d(8px, 6px, 0) rotate(1deg);
          }
          75% {
            transform: translate3d(14px, -3px, 0) rotate(1.6deg);
          }
          88% {
            transform: translate3d(4px, -1px, 0) rotate(0.5deg);
          }
          100% {
            transform: translate3d(0, 0, 0) rotate(0deg);
          }
        }

        @keyframes skullSlowBreathe {
          0% {
            transform: scale(1) rotate(0deg);
          }
          32% {
            transform: scale(1.012) rotate(0.4deg);
          }
          68% {
            transform: scale(0.992) rotate(-0.3deg);
          }
          100% {
            transform: scale(1) rotate(0deg);
          }
        }
      `}</style>

      {/* Stage 16:9 lo provee App.jsx (letterbox global); aqui solo se
          rellena el stage para que todas las capas % queden alineadas. */}
      <div
        style={{
          position: 'relative',
          width: '100%',
          height: '100%',
          overflow: 'hidden'
        }}
      >
        {/* Capa 10: Fondo Pergamino */}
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

        {/* Capa 9: Suciedad y textura de desgaste */}
        <img
          src={layer9Suciedad}
          alt="Textura Suciedad"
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

        {/* Capa 8: Skull (Calavera) con impacto errático en 3 fotogramas y balanceo atmosférico lento */}
        <div
          className="gh-hero-impact"
          style={{
            position: 'absolute',
            inset: 0,
            width: '100%',
            height: '100%',
            zIndex: 3,
            pointerEvents: 'none',
            transformOrigin: '72% 55%'
          }}
        >
          <div
            style={{
              position: 'absolute',
              inset: 0,
              width: '100%',
              height: '100%',
              pointerEvents: 'none',
              transformOrigin: '72% 55%',
              animation: 'skullSlowSway 65s cubic-bezier(0.45, 0.05, 0.55, 0.95) infinite',
              willChange: 'transform'
            }}
          >
            <img
              src={layer8Skull}
              alt="Calavera"
              style={{
                position: 'absolute',
                inset: 0,
                width: '100%',
                height: '100%',
                objectFit: 'cover',
                objectPosition: 'center',
                pointerEvents: 'none',
                transformOrigin: '72% 55%',
                animation: 'skullSlowBreathe 42s ease-in-out infinite',
                willChange: 'transform'
              }}
            />
          </div>
        </div>

        {/* Capas 5, 6, 7: Franja roja de selección (SOLO se muestra la opción apuntada) */}
        {menuOptions.map((opt) => {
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

        {/* Capa 4: Logotipo Guitar Hero Band Controller */}
        <img
          src={layer4Logo}
          alt="Guitar Hero Logo"
          className="gh-ui-reveal"
          style={{
            position: 'absolute',
            inset: 0,
            width: '100%',
            height: '100%',
            objectFit: 'cover',
            objectPosition: 'center',
            zIndex: 10,
            pointerEvents: 'none'
          }}
        />

        {/* Capas 1, 2, 3: Textos interactivos (INSTALL, SETTINGS, TEST) */}
        {menuOptions.map((opt) => {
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

        {/* Zonas interactivas unificadas: Columna continua que detecta hover y clic sin parpadeos */}
        <div
          onMouseLeave={() => setHoveredIndex(null)}
          style={{
            position: 'absolute',
            top: '49.5%',
            left: '23%',
            width: '28%',
            height: '27%',
            zIndex: 25,
            display: 'flex',
            flexDirection: 'column',
            pointerEvents: 'auto'
          }}
        >
          {menuOptions.map((opt) => (
            <div
              key={`hitbox-${opt.id}`}
              onClick={() => handleExecuteOption(opt.id)}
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

        {/* ============================================================ */}
        {/* VIÑETA (Encuadre nítido en bordes y esquinas)                 */}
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

export default MenuView;

