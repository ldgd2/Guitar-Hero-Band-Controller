import React, { useState, useEffect } from 'react';
import layer0 from '../../assets/screens/splash/splash_0000_Layer 2.png';
import layer1 from '../../assets/screens/splash/splash_0001_logo.png';
import layer2 from '../../assets/screens/splash/splash_0002_Layer 1.png';
import layerSkeleton from '../../assets/screens/splash/splash_0004_skeleton_image.png';
import layer4 from '../../assets/screens/splash/splash_0004_PRESS HERE_TEXT.png';
import layer5 from '../../assets/screens/splash/splash_0005_pngwing.com _2_.png';
import layer6 from '../../assets/screens/splash/splash_0006_pngwing.com _2_.png';
import layer7 from '../../assets/screens/splash/splash_0007_pngwing.com _3_.png';
import layer8 from '../../assets/screens/splash/splash_0008_pngwing.com _1_.png';
import layer9 from '../../assets/screens/splash/splash_0009_Graffiti-PNG-Image-with-Transparent-Background.png';
import layer10 from '../../assets/screens/splash/splash_0010_Layer 0.png';

/**
 * SplashView
 *
 * Vista Splash ensamblada capa por capa desde el recurso 0 hasta el 10:
 * - Menor índice = Más adelante (Foreground / Mayor z-index)
 * - Mayor índice = Más atrás (Background / Menor z-index)
 * - Viñeta reforzada en bordes y esquinas para un aspecto desgastado y envolvente.
 */
export function SplashView({ onStart }) {
  const [isHovered, setIsHovered] = useState(false);
  const [isTransitioning, setIsTransitioning] = useState(false);

  // Lista ordenada de capas desde el 0 hasta el último (10)
  const splashLayers = [
    { id: 0, file: layer0, label: 'splash_0000_Layer 2' },
    { id: 1, file: layer1, label: 'splash_0001_logo' },
    { id: 2, file: layer2, label: 'splash_0002_Layer 1' },
    { id: 3, file: layerSkeleton, label: 'splash_0004_skeleton_image', isSkeleton: true },
    { id: 4, file: layer4, label: 'splash_0004_PRESS HERE_TEXT', isPrompt: true },
    { id: 5, file: layer5, label: 'splash_0005_grunge_texture_b' },
    { id: 6, file: layer6, label: 'splash_0006_grunge_texture_a' },
    { id: 7, file: layer7, label: 'splash_0007_graffiti_bottom_left' },
    { id: 8, file: layer8, label: 'splash_0008_graffiti_wings_center' },
    { id: 9, file: layer9, label: 'splash_0009_graffiti_top_right' },
    { id: 10, file: layer10, label: 'splash_0010_Layer 0 (Fondo Base)' }
  ];

  const handleAction = () => {
    if (isTransitioning) return;
    setIsTransitioning(true);
    setTimeout(() => {
      if (onStart) onStart();
    }, 280);
  };

  useEffect(() => {
    const handleKeyDown = (e) => {
      if (e.key === 'Enter' || e.key === ' ' || e.key === 'Escape') {
        handleAction();
      }
    };
    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [isTransitioning]);

  return (
    <div
      onClick={handleAction}
      style={{
        position: 'relative',
        width: '100%',
        height: '100%',
        background: '#0a0c0f',
        overflow: 'hidden',
        userSelect: 'none',
        cursor: 'pointer',
        display: 'flex',
        alignItems: 'center',
        justifyContent: 'center',
        filter: isTransitioning ? 'blur(14px) brightness(0.35)' : 'none',
        opacity: isTransitioning ? 0 : 1,
        transform: isTransitioning ? 'scale(1.03)' : 'scale(1)',
        transition: 'filter 0.28s cubic-bezier(0.4, 0, 0.2, 1), opacity 0.28s cubic-bezier(0.4, 0, 0.2, 1), transform 0.28s cubic-bezier(0.4, 0, 0.2, 1)'
      }}
    >
      <style>{`
        @keyframes ghPulseGlow {
          0%, 100% {
            opacity: 0.88;
            filter: drop-shadow(0 0 2px rgba(220, 38, 38, 0.4));
          }
          50% {
            opacity: 1;
            filter: drop-shadow(0 0 16px rgba(239, 68, 68, 0.85)) drop-shadow(0 0 6px rgba(185, 28, 28, 0.6)) brightness(1.15);
          }
        }

        /* 1. Balanceo fluido y continuo de un lado a otro (Groove macro) */
        @keyframes skeletonRockSway {
          0% {
            transform: translate3d(0, 0, 0) rotate(0deg);
          }
          16% {
            transform: translate3d(12px, -3.5px, 0) rotate(1.4deg);
          }
          32% {
            transform: translate3d(18px, -1px, 0) rotate(2deg);
          }
          46% {
            transform: translate3d(4px, 3px, 0) rotate(0.4deg);
          }
          62% {
            transform: translate3d(-14px, -5px, 0) rotate(-1.8deg);
          }
          76% {
            transform: translate3d(-20px, -2px, 0) rotate(-2.3deg);
          }
          88% {
            transform: translate3d(-5px, 2px, 0) rotate(-0.6deg);
          }
          100% {
            transform: translate3d(0, 0, 0) rotate(0deg);
          }
        }

        /* 2. Micro-movimientos erráticos y respiración con actitud rockera */
        @keyframes skeletonErraticTwitch {
          0% {
            transform: translate3d(0, 0, 0) rotate(0deg) scale(1);
          }
          7% {
            transform: translate3d(1.5px, -1.2px, 0) rotate(0.4deg) scale(1.005);
          }
          16% {
            transform: translate3d(-1.2px, 0.5px, 0) rotate(-0.3deg) scale(0.998);
          }
          28% {
            transform: translate3d(2.8px, -1.8px, 0) rotate(0.7deg) scale(1.007);
          }
          33% {
            transform: translate3d(0.5px, 1px, 0) rotate(0.1deg) scale(1);
          }
          47% {
            transform: translate3d(-2px, -1.5px, 0) rotate(-0.6deg) scale(1.004);
          }
          55% {
            transform: translate3d(-3.2px, 0.8px, 0) rotate(-0.8deg) scale(0.996);
          }
          67% {
            transform: translate3d(1.2px, -0.6px, 0) rotate(0.3deg) scale(1.003);
          }
          74% {
            transform: translate3d(3px, -2.2px, 0) rotate(0.8deg) scale(1.006);
          }
          85% {
            transform: translate3d(-1px, 1px, 0) rotate(-0.3deg) scale(0.998);
          }
          93% {
            transform: translate3d(1.4px, -0.8px, 0) rotate(0.4deg) scale(1.002);
          }
          100% {
            transform: translate3d(0, 0, 0) rotate(0deg) scale(1);
          }
        }
      `}</style>

      {/* Contenedor principal que mantiene las capas alineadas y sincronizadas */}
      <div
        style={{
          position: 'relative',
          width: '100%',
          height: '100%',
          overflow: 'hidden'
        }}
      >
        {/* Renderizado de capas en orden de 0 a 10 con z-index descendente */}
        {splashLayers.map((layer) => {
          // El menor es más adelante: id 0 -> zIndex 12, id 10 -> zIndex 2
          const zIndex = 12 - layer.id;

          if (layer.isPrompt) {
            return (
              <img
                key={layer.id}
                src={layer.file}
                alt={layer.label}
                className="gh-ui-reveal"
                onMouseEnter={() => setIsHovered(true)}
                onMouseLeave={() => setIsHovered(false)}
                style={{
                  position: 'absolute',
                  inset: 0,
                  width: '100%',
                  height: '100%',
                  objectFit: 'cover',
                  objectPosition: 'center',
                  zIndex,
                  pointerEvents: 'auto',
                  animation: !isHovered ? 'ghPulseGlow 2.4s ease-in-out infinite' : 'none',
                  filter: isHovered
                    ? 'drop-shadow(0 0 22px rgba(239, 68, 68, 0.95)) drop-shadow(0 0 8px rgba(220, 38, 38, 0.8)) brightness(1.25)'
                    : undefined,
                  transform: isHovered ? 'scale(1.015)' : 'scale(1)',
                  transformOrigin: '77% 81%',
                  transition: 'transform 0.2s ease, filter 0.2s ease'
                }}
              />
            );
          }

          if (layer.isSkeleton) {
            return (
              <div
                key={layer.id}
                className="gh-hero-impact"
                style={{
                  position: 'absolute',
                  inset: 0,
                  width: '100%',
                  height: '100%',
                  zIndex,
                  pointerEvents: 'none',
                  transformOrigin: '24% 88%'
                }}
              >
                <img
                  src={layer.file}
                  alt={layer.label}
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
            );
          }

          const isUi = layer.id === 1; // Logo
          return (
            <img
              key={layer.id}
              src={layer.file}
              alt={layer.label}
              className={isUi ? 'gh-ui-reveal' : 'gh-backdrop-reveal'}
              style={{
                position: 'absolute',
                inset: 0,
                width: '100%',
                height: '100%',
                objectFit: 'cover',
                objectPosition: 'center',
                zIndex,
                pointerEvents: 'none'
              }}
            />
          );
        })}

        {/* ============================================================ */}
        {/* VIÑETA EQUILIBRADA (Encuadre nítido en bordes y esquinas)    */}
        {/* ============================================================ */}
        {/* 1. Viñeta radial elíptica con transición progresiva hacia bordes */}
        <div
          style={{
            position: 'absolute',
            inset: 0,
            background: 'radial-gradient(ellipse 76% 70% at 50% 50%, rgba(0, 0, 0, 0) 36%, rgba(6, 8, 12, 0.38) 66%, rgba(3, 4, 7, 0.78) 88%, rgba(1, 2, 4, 0.94) 100%)',
            zIndex: 20,
            pointerEvents: 'none'
          }}
        />

        {/* 2. Sombra de borde perimetral para acentuar el marco */}
        <div
          style={{
            position: 'absolute',
            inset: 0,
            boxShadow: 'inset 0 0 70px rgba(0, 0, 0, 0.65), inset 0 0 130px rgba(0, 0, 0, 0.5)',
            zIndex: 21,
            pointerEvents: 'none'
          }}
        />
      </div>
    </div>
  );
}

export default SplashView;
