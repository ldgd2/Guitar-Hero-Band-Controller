import React from 'react';
import { CardBase } from '../cards/CardBase';
import { StoneSlab } from '../cards/StoneSlab';
import { ButtonPrompt } from '../buttons/ButtonPrompt';

const GEMS = [
  { id: 0, color: '#2ed573', name: 'G' },
  { id: 1, color: '#ff4757', name: 'R' },
  { id: 2, color: '#ffd600', name: 'Y' },
  { id: 3, color: '#1e90ff', name: 'B' },
  { id: 4, color: '#ff7f50', name: 'O' }
];

export function HighwayLane({
  playerNumber = 1,
  instrumentName = 'GUITARRA',
  activeMenuItem = 'resume',
  menuItems = [
    { id: 'resume', label: 'REANUDAR' },
    { id: 'calibrate', label: 'CALIBRAR' },
    { id: 'options', label: 'OPCIONES' },
    { id: 'quit', label: 'SALIR' }
  ],
  onSelectMenu,
  activeGem = null,
  hitFlame = null,
  style = {}
}) {
  return (
    <div
      style={{
        display: 'flex',
        flexDirection: 'column',
        alignItems: 'center',
        flex: 1,
        position: 'relative',
        minWidth: '220px',
        maxWidth: '280px',
        ...style
      }}
    >
      {/* Floating Player Menu Card (Mockup 1) */}
      <CardBase
        style={{
          width: '100%',
          zIndex: 10,
          marginBottom: '-30px',
          boxShadow: '0 16px 36px rgba(0,0,0,0.85)',
          border: '1px solid #38455e'
        }}
      >
        {/* Brushed Silver Banner */}
        <div
          style={{
            height: '36px',
            background: 'linear-gradient(180deg, #4b586e 0%, #2b3342 100%)',
            borderBottom: '2px solid #ffaa40',
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'space-between',
            padding: '0 14px',
            fontSize: '13px',
            fontWeight: '800',
            letterSpacing: '1px',
            color: '#ffffff'
          }}
        >
          <span>JUGADOR {playerNumber}</span>
          <span style={{ fontSize: '11px', color: '#ffaa40' }}>{instrumentName}</span>
        </div>

        {/* Stone Slabs Stack */}
        <div style={{ display: 'flex', flexDirection: 'column', gap: '3px', padding: '6px' }}>
          {menuItems.map((item) => {
            const isActive = activeMenuItem === item.id;
            return (
              <StoneSlab
                key={item.id}
                label={item.label}
                isActive={isActive}
                showArrow={false}
                style={{ height: '38px', fontSize: '13px', padding: '0 14px' }}
                onClick={() => onSelectMenu && onSelectMenu(item.id)}
              />
            );
          })}
        </div>

        {/* Accept / Cancel Prompts below menu */}
        <div
          style={{
            display: 'flex',
            justifyContent: 'space-around',
            padding: '6px 10px',
            background: '#0a0d13',
            borderTop: '1px solid #1c2432'
          }}
        >
          <ButtonPrompt glyph="A" label="ACEPTAR" color="green" style={{ padding: '2px 4px', fontSize: '11px' }} />
          <ButtonPrompt glyph="B" label="CANCELAR" color="red" style={{ padding: '2px 4px', fontSize: '11px' }} />
        </div>
      </CardBase>

      {/* 3D Perspective Fretboard Highway Lane (Mockup 1) */}
      <div
        style={{
          width: '100%',
          height: '340px',
          perspective: '600px',
          display: 'flex',
          justifyContent: 'center',
          overflow: 'hidden'
        }}
      >
        <div
          style={{
            width: '94%',
            height: '100%',
            transform: 'rotateX(52deg)',
            transformOrigin: 'bottom center',
            background: 'linear-gradient(180deg, rgba(8,10,15,0.2) 0%, rgba(18,24,35,0.95) 70%, #0d121c 100%)',
            borderLeft: '2px solid #4a5a78',
            borderRight: '2px solid #4a5a78',
            boxShadow: 'inset 0 0 20px rgba(0,0,0,0.9)',
            display: 'flex',
            flexDirection: 'column',
            justifyContent: 'flex-end',
            position: 'relative'
          }}
        >
          {/* Fret strings */}
          <div style={{ position: 'absolute', top: 0, left: '20%', width: '1px', height: '100%', background: '#334155' }} />
          <div style={{ position: 'absolute', top: 0, left: '40%', width: '1px', height: '100%', background: '#334155' }} />
          <div style={{ position: 'absolute', top: 0, left: '60%', width: '1px', height: '100%', background: '#334155' }} />
          <div style={{ position: 'absolute', top: 0, left: '80%', width: '1px', height: '100%', background: '#334155' }} />

          {/* Fret wire horizontal lines */}
          <div style={{ position: 'absolute', top: '25%', left: 0, width: '100%', height: '1px', background: '#252f42' }} />
          <div style={{ position: 'absolute', top: '50%', left: 0, width: '100%', height: '1px', background: '#2e3a52' }} />
          <div style={{ position: 'absolute', top: '75%', left: 0, width: '100%', height: '2px', background: '#455677' }} />

          {/* Strike Line Bar */}
          <div
            style={{
              position: 'absolute',
              bottom: '42px',
              left: 0,
              width: '100%',
              height: '3px',
              background: 'linear-gradient(90deg, transparent, #ffaa40, #ffffff, #ffaa40, transparent)',
              opacity: 0.9
            }}
          />

          {/* 5 Receptors / Gems */}
          <div
            style={{
              display: 'flex',
              justifyContent: 'space-around',
              alignItems: 'center',
              padding: '0 10px 14px 10px',
              zIndex: 2
            }}
          >
            {GEMS.map((gem) => {
              const isHit = activeGem === gem.id;
              return (
                <div
                  key={gem.id}
                  style={{
                    position: 'relative',
                    width: '32px',
                    height: '24px',
                    borderRadius: '50%',
                    background: isHit
                      ? gem.color
                      : `radial-gradient(circle at 40% 30%, ${gem.color} 0%, #151c27 70%, #080a0f 100%)`,
                    border: `2px solid ${gem.color}`,
                    boxShadow: isHit
                      ? `0 0 20px ${gem.color}, 0 0 35px #ffffff`
                      : `0 0 8px ${gem.color}`,
                    transform: isHit ? 'scale(1.2)' : 'scale(1)',
                    transition: 'all 0.08s ease',
                    display: 'flex',
                    alignItems: 'center',
                    justifyContent: 'center'
                  }}
                >
                  {/* Strike Flame Shockwave */}
                  {isHit && (
                    <div
                      style={{
                        position: 'absolute',
                        top: '-18px',
                        left: '50%',
                        transform: 'translateX(-50%)',
                        width: '28px',
                        height: '28px',
                        borderRadius: '50%',
                        background: `radial-gradient(circle, ${gem.color} 0%, transparent 80%)`,
                        animation: 'flare-pulse 0.2s ease-out'
                      }}
                    />
                  )}
                  <span
                    style={{
                      fontSize: '10px',
                      fontWeight: '900',
                      color: isHit ? '#000000' : '#ffffff',
                      opacity: 0.9
                    }}
                  >
                    {gem.name}
                  </span>
                </div>
              );
            })}
          </div>
        </div>
      </div>
    </div>
  );
}
