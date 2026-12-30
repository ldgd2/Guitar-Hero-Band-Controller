import React from 'react';
import encoreStageBg from '../../assets/encore_stage_bg.jpg';

export function VignetteOverlay() {
  return (
    <>
      {/* Authentic Backstage Concert Stage Background with Perspective & Speaker Stacks */}
      <div
        style={{
          position: 'fixed',
          top: 0,
          left: 0,
          width: '100vw',
          height: '100vh',
          backgroundImage: `url(${encoreStageBg})`,
          backgroundSize: 'cover',
          backgroundPosition: 'center 45%',
          filter: 'brightness(0.62) contrast(1.1)',
          zIndex: 0,
          pointerEvents: 'none'
        }}
      />

      {/* Atmospheric Stage Glow & Depth Gradient */}
      <div
        style={{
          position: 'fixed',
          top: 0,
          left: 0,
          width: '100vw',
          height: '100vh',
          background: `
            radial-gradient(circle at 65% 25%, rgba(255, 120, 30, 0.22) 0%, transparent 55%),
            radial-gradient(circle at 25% 75%, rgba(0, 180, 255, 0.12) 0%, transparent 60%),
            linear-gradient(180deg, rgba(5, 7, 10, 0.6) 0%, rgba(2, 3, 5, 0.88) 100%)
          `,
          zIndex: 1,
          pointerEvents: 'none'
        }}
      />

      {/* Deep Perimetral Vignette Overlay */}
      <div
        style={{
          position: 'fixed',
          top: 0,
          left: 0,
          width: '100vw',
          height: '100vh',
          background: 'radial-gradient(circle at center, transparent 35%, rgba(1, 2, 4, 0.96) 100%)',
          zIndex: 2,
          pointerEvents: 'none'
        }}
      />
    </>
  );
}
