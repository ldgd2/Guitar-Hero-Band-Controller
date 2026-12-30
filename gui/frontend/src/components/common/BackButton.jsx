import React, { useState } from 'react';
import backIcon from '../../assets/icons/back.png';

/**
 * BackButton Component
 *
 * Botón "Volver / Atrás" con la flecha dibujada estilo graffiti (back.png).
 * Al posar el ratón encima (hover), ejecuta un retroceso reactivo sutil y estilizado
 * hacia la izquierda sin sacudidas bruscas.
 */
export function BackButton({ onClick, style = {}, className = '', title = 'Volver' }) {
  const [isHovered, setIsHovered] = useState(false);
  const [isPressed, setIsPressed] = useState(false);

  return (
    <>
      <style>{`
        /* Retroceso sutil y orgánico de la flecha al posar el cursor */
        @keyframes backArrowHover {
          0%, 100% {
            transform: translate3d(-4px, 0, 0) rotate(0deg) scale(1.03);
          }
          50% {
            transform: translate3d(-7px, -1px, 0) rotate(-1deg) scale(1.05);
          }
        }
      `}</style>
      <div
        className={`gh-ui-reveal ${className}`}
        onClick={onClick}
        onMouseEnter={() => setIsHovered(true)}
        onMouseLeave={() => {
          setIsHovered(false);
          setIsPressed(false);
        }}
        onMouseDown={() => setIsPressed(true)}
        onMouseUp={() => setIsPressed(false)}
        title={title}
        style={{
          position: 'absolute',
          top: '28px',
          left: '32px',
          zIndex: 40,
          cursor: 'pointer',
          padding: '8px',
          userSelect: 'none',
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'center',
          ...style
        }}
      >
        <img
          src={backIcon}
          alt="Volver"
          style={{
            width: '95px',
            height: 'auto',
            display: 'block',
            pointerEvents: 'none',
            animation: isHovered && !isPressed ? 'backArrowHover 0.9s ease-in-out infinite' : 'none',
            transform: isPressed
              ? 'scale(0.92) translate3d(-8px, 0, 0)'
              : isHovered
              ? 'scale(1.03) translate3d(-4px, 0, 0)'
              : 'scale(1) translate3d(0, 0, 0)',
            filter: isHovered
              ? 'drop-shadow(0 0 10px rgba(220, 38, 38, 0.8)) drop-shadow(0 0 3px rgba(255, 255, 255, 0.75))'
              : 'drop-shadow(0 0 3px rgba(255, 255, 255, 0.35)) drop-shadow(0 2px 6px rgba(0, 0, 0, 0.6))',
            opacity: isHovered ? 1 : 0.82,
            transition: 'transform 0.2s cubic-bezier(0.2, 0.8, 0.2, 1), filter 0.2s ease, opacity 0.2s ease',
            willChange: 'transform, filter'
          }}
        />
      </div>
    </>
  );
}

export default BackButton;
