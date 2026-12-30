import React from 'react';
import { STATIONS } from '../camera/useHandheldCamera';

export function StageNavigator3D({
  currentView,
  onSelectView,
  handheldMode,
  setHandheldMode,
  triggerKick
}) {
  const stationList = Object.values(STATIONS);

  return (
    <div
      className="gh-stage-navigator"
      style={{
        display: 'flex',
        alignItems: 'center',
        justifyContent: 'space-between',
        width: '100%',
        marginBottom: '16px',
        zIndex: 40,
        position: 'relative'
      }}
    >
      {/* 3D Fretboard Station Selector */}
      <div
        style={{
          display: 'flex',
          gap: '8px',
          background: 'rgba(10, 14, 22, 0.85)',
          padding: '6px 10px',
          borderRadius: '6px',
          border: '1px solid #2d384c',
          boxShadow: '0 8px 24px rgba(0,0,0,0.8), inset 0 1px 0 rgba(255,255,255,0.1)'
        }}
      >
        {stationList.map((st) => {
          const isActive = currentView === st.id;
          return (
            <button
              key={st.id}
              onClick={() => {
                if (triggerKick) triggerKick(0.8);
                onSelectView(st.id);
              }}
              style={{
                background: isActive
                  ? `linear-gradient(180deg, ${st.fretColor} 0%, rgba(15, 20, 30, 0.95) 100%)`
                  : 'rgba(18, 24, 36, 0.7)',
                border: isActive ? `2px solid ${st.fretColor}` : '1px solid #2d3a4f',
                borderRadius: '4px',
                padding: '6px 14px',
                cursor: 'pointer',
                display: 'flex',
                alignItems: 'center',
                gap: '8px',
                color: '#ffffff',
                fontFamily: 'Rajdhani',
                fontSize: '13px',
                fontWeight: '800',
                letterSpacing: '1px',
                transform: isActive ? 'translateY(-2px)' : 'none',
                boxShadow: isActive
                  ? '0 2px 8px rgba(0,0,0,0.35)'
                  : 'none',
                transition: 'all 0.2s cubic-bezier(0.2, 0.8, 0.2, 1)'
              }}
            >
              {/* Guitar Hero Fret Button Circle */}
              <span
                style={{
                  width: '12px',
                  height: '12px',
                  borderRadius: '50%',
                  background: st.fretColor,
                  border: '1px solid #ffffff'
                }}
              />
              <span>{st.label}</span>
            </button>
          );
        })}
      </div>

      {/* Handheld Camera Controls Bar */}
      <div
        style={{
          display: 'flex',
          alignItems: 'center',
          gap: '10px',
          background: 'rgba(10, 14, 22, 0.85)',
          padding: '6px 14px',
          borderRadius: '6px',
          border: '1px solid #2d384c',
          boxShadow: '0 8px 24px rgba(0,0,0,0.8)'
        }}
      >
        <div style={{ display: 'flex', alignItems: 'center', gap: '6px' }}>
          <span
            style={{
              width: '8px',
              height: '8px',
              borderRadius: '50%',
              background: handheldMode ? '#2ed573' : '#ff4757'
            }}
          />
          <span style={{ fontSize: '12px', fontWeight: '800', letterSpacing: '1px', color: '#cbd5e1' }}>
            CÁMARA EN MANO
          </span>
        </div>

        <button
          onClick={() => setHandheldMode(!handheldMode)}
          style={{
            background: handheldMode ? '#db5418' : '#1e293b',
            color: '#ffffff',
            border: '1px solid #ff7a18',
            borderRadius: '3px',
            padding: '4px 10px',
            fontSize: '11px',
            fontWeight: '900',
            letterSpacing: '1px',
            cursor: 'pointer',
            transition: 'all 0.15s ease'
          }}
        >
          {handheldMode ? 'ACTIVADA (3D VIVO)' : 'ESTÁTICA'}
        </button>

        <button
          onClick={() => { if (triggerKick) triggerKick(1.4); }}
          title="Simular sacudida o impacto de rock"
          style={{
            background: 'transparent',
            color: '#ffaa40',
            border: '1px dashed #ffaa40',
            borderRadius: '3px',
            padding: '4px 8px',
            fontSize: '11px',
            fontWeight: '800',
            letterSpacing: '0.5px',
            cursor: 'pointer'
          }}
        >
          SACUDIR
        </button>
      </div>
    </div>
  );
}
