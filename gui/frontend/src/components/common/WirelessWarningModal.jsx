import React, { useState, useEffect } from 'react';
import layerWarningTitle from '../../assets/ui/warning/selectcom-path_0000_WARNING.png';
import layerWarningText from '../../assets/ui/warning/selectcom-path_0001_To use the controller in wireless mode_.png';
import layerFranjaWarning from '../../assets/ui/warning/selectcom-path_0002_FranjaWarning.png';
import layerContinueText from '../../assets/ui/warning/selectcom-path_0003_ContinueWarning.png';
import layerContinueFranja from '../../assets/ui/warning/selectcom-path_0004_franjaContinueWarning.png';
import layerModalCard from '../../assets/ui/warning/selectcom-path_0005_Layer 9.png';
import BackButton from './BackButton';

/**
 * WirelessWarningModal
 * 
 * Ventana modal de advertencia previa al flujo Wireless:
 * Explica al usuario que para el modo inalámbrico se requiere seleccionar el
 * puerto COM para la interfaz del instrumento y un Raspberry Pi Pico o YD-RP2040
 * como receptor dongle USB.
 */
export function WirelessWarningModal({ isOpen, onContinue, onClose }) {
  const [continueHovered, setContinueHovered] = useState(false);

  useEffect(() => {
    if (!isOpen) return;

    const handleKeyDown = (e) => {
      if (e.key === 'Enter' || e.key === ' ') {
        e.preventDefault();
        if (onContinue) onContinue();
      } else if (e.key === 'Escape' || e.key === 'Backspace') {
        e.preventDefault();
        if (onClose) onClose();
      }
    };

    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [isOpen, onContinue, onClose]);

  if (!isOpen) return null;

  return (
    <div
      style={{
        position: 'absolute',
        inset: 0,
        zIndex: 60,
        display: 'flex',
        alignItems: 'center',
        justifyContent: 'center',
        backgroundColor: 'rgba(4, 6, 9, 0.86)',
        backdropFilter: 'blur(3px)',
        userSelect: 'none',
        animation: 'ghPageReveal 0.22s cubic-bezier(0.16, 1, 0.3, 1) forwards'
      }}
    >
      <style>{`
        @keyframes warningBoil {
          0% { transform: scale(1) rotate(0deg); }
          25% { transform: scale(1.008, 0.992) rotate(-0.3deg); }
          50% { transform: scale(0.994, 1.006) rotate(0.25deg); }
          75% { transform: scale(1.004, 1.002) rotate(-0.2deg); }
          100% { transform: scale(1) rotate(0deg); }
        }
      `}</style>

      {/* Contenedor sincrónico 16:9 alineado a la resolución de diseño */}
      <div
        style={{
          position: 'relative',
          width: '100%',
          height: '100%',
          overflow: 'hidden'
        }}
      >
        {/* Capa 5: Fondo / Marco Grunge de la Tarjeta (Layer 9) */}
        <img
          src={layerModalCard}
          alt="Marco Modal"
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

        {/* Capa 2: Franja / Silueta Superior (FranjaWarning) */}
        <img
          src={layerFranjaWarning}
          alt="Franja Warning"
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

        {/* Capa 0: Título WARNING */}
        <img
          src={layerWarningTitle}
          alt="WARNING"
          style={{
            position: 'absolute',
            inset: 0,
            width: '100%',
            height: '100%',
            objectFit: 'cover',
            objectPosition: 'center',
            zIndex: 3,
            pointerEvents: 'none',
            filter: 'drop-shadow(0 0 14px rgba(220, 38, 38, 0.75)) drop-shadow(0 0 2px rgba(255, 30, 60, 0.9))'
          }}
        />

        {/* Capa 1: Texto Explicativo Wireless */}
        <img
          src={layerWarningText}
          alt="To use the controller in wireless mode..."
          style={{
            position: 'absolute',
            inset: 0,
            width: '100%',
            height: '100%',
            objectFit: 'cover',
            objectPosition: 'center',
            zIndex: 4,
            pointerEvents: 'none',
            filter: 'drop-shadow(0 2px 6px rgba(0, 0, 0, 0.9))'
          }}
        />

        {/* Capa 4: Franja Roja del Botón Continue */}
        <div
          style={{
            position: 'absolute',
            inset: 0,
            width: '100%',
            height: '100%',
            zIndex: 5,
            pointerEvents: 'none',
            transformOrigin: '51% 83%',
            animation: continueHovered ? 'warningBoil 0.38s steps(1) infinite' : 'none'
          }}
        >
          <img
            src={layerContinueFranja}
            alt="Franja Continue"
            style={{
              position: 'absolute',
              inset: 0,
              width: '100%',
              height: '100%',
              objectFit: 'cover',
              objectPosition: 'center',
              pointerEvents: 'none',
              opacity: continueHovered ? 1 : 0.88,
              filter: continueHovered
                ? 'drop-shadow(0 0 14px rgba(220, 38, 38, 0.95)) drop-shadow(0 0 4px rgba(255, 40, 70, 1))'
                : 'drop-shadow(0 0 8px rgba(185, 28, 28, 0.8))',
              transition: 'opacity 0.15s ease, filter 0.15s ease'
            }}
          />
        </div>

        {/* Capa 3: Texto del Botón CONTINUE */}
        <img
          src={layerContinueText}
          alt="CONTINUE"
          style={{
            position: 'absolute',
            inset: 0,
            width: '100%',
            height: '100%',
            objectFit: 'cover',
            objectPosition: 'center',
            zIndex: 6,
            pointerEvents: 'none',
            transformOrigin: '51% 82.3%',
            transform: continueHovered ? 'scale(1.03)' : 'scale(1)',
            filter: continueHovered
              ? 'brightness(1.28) drop-shadow(0 0 8px rgba(255, 255, 255, 0.85))'
              : 'brightness(1)',
            transition: 'transform 0.15s ease, filter 0.15s ease'
          }}
        />

        {/* Hitbox Interactiva para el Botón CONTINUE */}
        <div
          onClick={onContinue}
          onMouseEnter={() => setContinueHovered(true)}
          onMouseLeave={() => setContinueHovered(false)}
          style={{
            position: 'absolute',
            top: '71%',
            left: '36%',
            width: '29%',
            height: '13%',
            cursor: 'pointer',
            zIndex: 10,
            pointerEvents: 'auto'
          }}
          title="Continuar a selección de COM y Dongle"
        />

        {/* Botón Volver / Cancelar en la esquina superior izquierda */}
        <BackButton onClick={onClose} title="Cancelar y volver" />
      </div>
    </div>
  );
}

export default WirelessWarningModal;
