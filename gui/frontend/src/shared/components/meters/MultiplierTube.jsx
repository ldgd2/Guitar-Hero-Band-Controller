import React from 'react';

export function MultiplierTube({ multiplier = 3 }) {
  return (
    <div
      style={{
        display: 'inline-flex',
        alignItems: 'center',
        gap: '6px',
        background: 'linear-gradient(180deg, #1b202c 0%, #0d1017 100%)',
        border: '1px solid #3d4a63',
        borderRadius: '6px',
        padding: '4px 10px',
        boxShadow: '0 4px 12px rgba(0,0,0,0.6)'
      }}
    >
      {/* Vacuum tube glass bulb */}
      <div
        style={{
          width: '24px',
          height: '36px',
          borderRadius: '12px 12px 4px 4px',
          background: 'radial-gradient(circle at 40% 30%, rgba(255,200,100,0.4) 0%, rgba(20,25,35,0.9) 80%)',
          border: '1px solid #ffaa40',
          boxShadow: '0 2px 6px rgba(0,0,0,0.3)',
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'center',
          color: '#ffffff',
          fontFamily: "'Teko', sans-serif",
          fontSize: '20px',
          fontWeight: '700'
        }}
      >
        x{multiplier}
      </div>

      <div style={{ display: 'flex', flexDirection: 'column' }}>
        <span style={{ fontSize: '9px', fontWeight: '800', color: '#ffaa40', letterSpacing: '1px' }}>
          MULTIPLICADOR
        </span>
        <span style={{ fontSize: '12px', fontWeight: '800', color: '#ffffff' }}>
          ACTIVO
        </span>
      </div>
    </div>
  );
}
