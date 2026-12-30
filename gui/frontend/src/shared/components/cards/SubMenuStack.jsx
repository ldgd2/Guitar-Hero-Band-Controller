import React, { useEffect, useRef } from 'react';
import { animate } from 'animejs';
import { IconPlay } from '../icons/UiIcons';

export function SubMenuStack({
  parentTitle = 'INSTRUMENTO',
  items = [],
  activeItem = null,
  onSelectItem,
  onKick,
  style = {}
}) {
  const containerRef = useRef();
  const prevActiveRef = useRef(activeItem);

  // Stagger entry when items change (e.g. switching Drums -> Guitar -> Bass)
  useEffect(() => {
    if (containerRef.current) {
      const slabs = containerRef.current.querySelectorAll('.gh-3d-subslab');
      if (slabs.length > 0) {
        animate(slabs, {
          translateZ: [-80, 0],
          translateX: [-40, 0],
          rotateY: [-15, 0],
          opacity: [0, 1],
          delay: (el, i) => i * 70,
          duration: 480,
          ease: 'cubicBezier(0.16, 0.98, 0.24, 1.05)'
        });
      }
    }
  }, [items]);

  // Dynamic 3D Pop-Out when selecting a sub-option
  useEffect(() => {
    if (containerRef.current && activeItem !== prevActiveRef.current) {
      prevActiveRef.current = activeItem;
      const activeEl = containerRef.current.querySelector('.gh-3d-subslab.active-pop');
      if (activeEl) {
        // Dramatic pop out of the screen with punchy spring bounce
        animate(activeEl, {
          translateZ: [30, 95, 80],
          scale: [0.98, 1.12, 1.08],
          rotateX: [-2, -6, -4],
          duration: 450,
          ease: 'outElastic(1.2, 0.6)'
        });
      }
    }
  }, [activeItem]);

  const handleSelect = (itemId) => {
    if (onKick) onKick(0.7); // Camera kick when selecting sub-option
    if (onSelectItem) onSelectItem(itemId);
  };

  return (
    <div
      ref={containerRef}
      style={{
        display: 'flex',
        flexDirection: 'column',
        gap: '12px',
        width: '320px',
        transformStyle: 'preserve-3d',
        perspective: '900px',
        ...style
      }}
    >
      {/* Header Badge */}
      <div
        style={{
          fontFamily: 'Rajdhani',
          fontSize: '12px',
          fontWeight: '800',
          letterSpacing: '2px',
          color: '#ff9f43',
          marginBottom: '2px',
          display: 'flex',
          alignItems: 'center',
          gap: '8px'
        }}
      >
        <span style={{ display: 'inline-block', width: '8px', height: '8px', background: '#ff7a18', transform: 'rotate(45deg)' }} />
        SUB-OPCIONES · {parentTitle}
      </div>

      {items.map((item, idx) => {
        const isActive = activeItem === item.id;
        return (
          <div
            key={item.id}
            onClick={() => handleSelect(item.id)}
            className={`gh-3d-subslab ${isActive ? 'active-pop' : ''}`}
            style={{
              position: 'relative',
              height: '56px',
              padding: '0 20px',
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'space-between',
              cursor: 'pointer',
              borderRadius: 'var(--radius-card, 4px)',
              transformStyle: 'preserve-3d',
              transition: 'transform 0.35s cubic-bezier(0.18, 0.9, 0.2, 1), box-shadow 0.35s ease, opacity 0.35s ease, background 0.35s ease, border-color 0.35s ease',
              // Dynamic 3D depth: active thrusts toward screen, inactive recedes deeper
              transform: isActive
                ? 'translateZ(80px) scale(1.08) rotateX(-4deg) rotateY(3deg)'
                : 'translateZ(-15px) scale(0.96) rotateX(0deg) rotateY(0deg)',
              background: isActive
                ? 'linear-gradient(135deg, #2b1307 0%, #db5418 50%, #8f2603 100%)'
                : 'linear-gradient(180deg, #18202d 0%, #0d121b 100%)',
              border: isActive ? '2px solid var(--accent-primary, #ffaa40)' : '1px solid var(--border-strong, #2a3547)',
              borderTop: isActive ? '2px solid #ffffff' : '1px solid #3d4f6d',
              boxShadow: isActive
                ? '0 8px 24px rgba(0, 0, 0, 0.65), inset 0 1px 0 rgba(255, 255, 255, 0.3)'
                : '0 4px 12px rgba(0, 0, 0, 0.5)',
              opacity: isActive ? 1 : 0.65,
              zIndex: isActive ? 20 : 10 - idx
            }}
          >
            {/* Pop-Out Edge Highlight */}
            {isActive && (
              <div
                style={{
                  position: 'absolute',
                  top: '-2px',
                  left: '-2px',
                  right: '-2px',
                  bottom: '-2px',
                  borderRadius: '5px',
                  border: '1px solid rgba(255, 255, 255, 0.4)',
                  pointerEvents: 'none'
                }}
              />
            )}

            <div style={{ display: 'flex', flexDirection: 'column' }}>
              <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
                <span
                  style={{
                    fontFamily: 'Rajdhani',
                    fontSize: '16px',
                    fontWeight: '800',
                    letterSpacing: '1.4px',
                    color: isActive ? '#ffffff' : '#cbd5e1',
                    textShadow: isActive ? '0 0 10px rgba(255, 255, 255, 0.8)' : 'none'
                  }}
                >
                  {item.label}
                </span>
              </div>

              {item.subLabel && (
                <span
                  style={{
                    fontSize: '11px',
                    fontWeight: '600',
                    letterSpacing: '0.8px',
                    color: isActive ? '#fed7aa' : '#64748b',
                    marginTop: '2px'
                  }}
                >
                  {item.subLabel}
                </span>
              )}
            </div>

            {/* Guitar Hero Arrow / Fret Icon */}
            <div
              style={{
                display: 'flex',
                alignItems: 'center',
                gap: '6px'
              }}
            >
              <IconPlay
                size={14}
                color={isActive ? '#ffffff' : '#64748b'}
                style={{
                  transform: isActive ? 'scale(1.2)' : 'scale(1)',
                  transition: 'transform 0.2s ease',
                  opacity: isActive ? 1 : 0.4
                }}
              />
            </div>
          </div>
        );
      })}
    </div>
  );
}
