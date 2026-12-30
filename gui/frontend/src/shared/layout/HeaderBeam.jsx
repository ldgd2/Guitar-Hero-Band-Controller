import React from 'react';

export function HeaderBeam({ currentView = 'firmware', onSelectView, port = '' }) {
  const tabs = [
    { id: 'firmware', label: 'TALLER' },
    { id: 'calibration', label: 'CALIBRACIÓN' },
    { id: 'visualizer', label: 'PROBAR CONTROL' }
  ];

  return (
    <header
      style={{
        display: 'flex',
        alignItems: 'center',
        justifyContent: 'space-between',
        padding: '10px 0 14px 0',
        zIndex: 25,
        borderBottom: '1px solid #1c2028'
      }}
    >
      {/* Left: ENCORE Logo */}
      <div style={{ display: 'flex', alignItems: 'center', gap: '14px' }}>
        <div
          onClick={() => onSelectView && onSelectView('firmware')}
          style={{
            display: 'flex',
            alignItems: 'center',
            gap: '10px',
            cursor: 'pointer'
          }}
        >
          <div
            style={{
              width: '28px',
              height: '28px',
              borderRadius: '3px',
              background: '#c8962c',
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center',
              fontWeight: '900',
              fontSize: '14px',
              color: '#0a0c10'
            }}
          >
            E
          </div>

          <span
            style={{
              fontFamily: "'Teko', sans-serif",
              fontSize: '28px',
              fontWeight: '700',
              color: '#e0e2e6',
              letterSpacing: '2px',
              lineHeight: 1
            }}
          >
            ENCORE
          </span>
        </div>

        <span style={{ color: '#2d3440', fontSize: '16px' }}>|</span>

        <span
          style={{
            fontFamily: "'Rajdhani', sans-serif",
            fontSize: '11px',
            fontWeight: '700',
            color: '#5a6474',
            letterSpacing: '2px',
            textTransform: 'uppercase'
          }}
        >
          TALLER DE CONTROLES
        </span>
      </div>

      {/* Center: Navigation Tabs */}
      <nav style={{ display: 'flex', gap: '32px', alignItems: 'center' }}>
        {tabs.map((tab) => {
          const isActive = currentView === tab.id;
          return (
            <button
              key={tab.id}
              onClick={() => onSelectView && onSelectView(tab.id)}
              style={{
                background: 'transparent',
                border: 'none',
                fontFamily: "'Rajdhani', sans-serif",
                fontSize: '12px',
                fontWeight: '700',
                letterSpacing: '1.5px',
                color: isActive ? '#c8962c' : '#5a6474',
                cursor: 'pointer',
                padding: '6px 0',
                position: 'relative',
                transition: 'color 0.15s ease'
              }}
            >
              {tab.label}
              {isActive && (
                <div
                  style={{
                    position: 'absolute',
                    bottom: 0,
                    left: 0,
                    width: '100%',
                    height: '2px',
                    background: '#c8962c'
                  }}
                />
              )}
            </button>
          );
        })}
      </nav>

      {/* Right: Hardware Connection Status */}
      <div style={{ display: 'flex', alignItems: 'center', gap: '10px' }}>
        <div
          style={{
            display: 'flex',
            alignItems: 'center',
            gap: '8px',
            padding: '5px 14px',
            borderRadius: '3px',
            border: '1px solid #1c2028',
            background: '#0e1016'
          }}
        >
          <span
            style={{
              width: '6px',
              height: '6px',
              borderRadius: '50%',
              background: port ? '#3b9b5a' : '#4a5060'
            }}
          />
          <span
            style={{
              fontFamily: "'Rajdhani', sans-serif",
              fontSize: '11px',
              fontWeight: '700',
              letterSpacing: '1px',
              color: port ? '#8aaa90' : '#4a5060'
            }}
          >
            {port ? port : 'SIN CONEXION'}
          </span>
        </div>
      </div>
    </header>
  );
}
