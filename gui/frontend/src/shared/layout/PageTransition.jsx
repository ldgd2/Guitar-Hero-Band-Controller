import React from 'react';

/**
 * Puntos focales de cámara por pantalla para el zoom cinemático:
 * La cámara enfoca directamente hacia el área donde se encuentra el héroe/ilustración
 * de cada interfaz respectiva.
 */
const VIEW_FOCAL_ORIGINS = {
  splash: '50% 50%',
  menu: '72% 50%',
  selectinstrument: '68% 48%',
  selectboard: '72% 50%',
  selectconnectivity: '74% 48%',
  selectcompath: '75% 50%',
  compiling: '74% 50%',
  test: '70% 50%',
  testinput: '76% 56%',
  opciones: '72% 50%',
};

/**
 * PageTransition
 * 
 * Transición cinematográfica estilo Guitar Hero:
 * - Zoom rápido hacia la ilustración/héroe de la pantalla con movimiento errático
 * - Resplandor de concierto (glow) centrado en el héroe sincronizado con el impacto
 * - Retorno seco y bloqueo 1:1 nítido
 */
export function PageTransition({ children, viewKey, className = "gh-camera-impact", style = {} }) {
  const focalOrigin = VIEW_FOCAL_ORIGINS[viewKey] || '72% 50%';

  return (
    <div
      key={viewKey}
      className={className}
      style={{
        flex: 1,
        display: 'flex',
        flexDirection: 'column',
        minHeight: 0,
        width: '100%',
        transformOrigin: focalOrigin,
        position: 'relative',
        overflow: 'hidden',
        '--focal-origin': focalOrigin,
        ...style
      }}
    >
      {/* Resplandor de concierto sincronizado con el zoom del héroe */}
      <div className="gh-dazzle-glow" aria-hidden="true" />
      {children}
    </div>
  );
}

export default PageTransition;
