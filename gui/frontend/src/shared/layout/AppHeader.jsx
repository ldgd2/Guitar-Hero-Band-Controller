import React, { useRef, useEffect } from 'react';
import {
  IconBolt,
  IconSliders,
  IconWrench,
  IconGuitar,
  IconGear,
  IconClipboard,
  IconBook
} from '../components/icons/UiIcons';
import { ThemeSelector } from '../components/widgets/ThemeSelector';
import { animate } from 'animejs';

export function AppHeader({ currentView = 'taller', onSelectView, activePort = '', activeBoardName = '' }) {
  const navRef = useRef(null);
  const indicatorRef = useRef(null);

  const tabs = [
    { id: 'taller', label: 'Taller', Icon: IconWrench },
    { id: 'probador', label: 'Probador', Icon: IconGuitar },
    { id: 'calibracion', label: 'Calibración', Icon: IconSliders },
    { id: 'opciones', label: 'Opciones', Icon: IconGear },
    { id: 'ayuda', label: 'Ayuda', Icon: IconBook }
  ];

  const isConnected = Boolean(activePort);

  // Animate the active tab indicator
  useEffect(() => {
    if (!navRef.current || !indicatorRef.current) return;

    const activeBtn = navRef.current.querySelector(`[data-tab-id="${currentView}"]`);
    if (!activeBtn) return;

    const navRect = navRef.current.getBoundingClientRect();
    const btnRect = activeBtn.getBoundingClientRect();

    animate(indicatorRef.current, {
      left: btnRect.left - navRect.left,
      width: btnRect.width,
      duration: 350,
      ease: 'outCubic'
    });
  }, [currentView]);

  return (
    <header
      style={{
        display: 'flex',
        alignItems: 'center',
        justifyContent: 'space-between',
        padding: '0 28px',
        background: 'var(--bg-main, #0a0c0f)',
        borderBottom: '1px solid var(--border-subtle, #1c212b)',
        zIndex: 50,
        height: '52px',
        boxSizing: 'border-box',
        flexShrink: 0
      }}
    >
      {/* Left: Brand */}
      <div
        onClick={() => onSelectView && onSelectView('menu')}
        title="Menú principal"
        style={{
          display: 'flex',
          alignItems: 'center',
          gap: '10px',
          cursor: 'pointer',
          flexShrink: 0
        }}
      >
        <div
          style={{
            width: '28px',
            height: '28px',
            borderRadius: '6px',
            background: 'linear-gradient(135deg, var(--accent-primary, #ff9f1c), #ff6b00)',
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
            boxShadow: '0 2px 6px rgba(0,0,0,0.25)'
          }}
        >
          <IconBolt size={15} color="#0a0c0f" />
        </div>

        <span
          style={{
            fontFamily: "'Teko', sans-serif",
            fontSize: '26px',
            fontWeight: 700,
            color: 'var(--text-primary, #f0f2f5)',
            letterSpacing: '3px',
            lineHeight: 1
          }}
        >
          ENCORE
        </span>
      </div>

      {/* Center: Navigation */}
      <nav
        ref={navRef}
        style={{
          display: 'flex',
          gap: '4px',
          alignItems: 'center',
          position: 'relative',
          background: 'var(--bg-card, rgba(18,21,27,0.6))',
          borderRadius: '8px',
          padding: '3px',
          border: '1px solid var(--border-subtle, #1a1f29)'
        }}
      >
        {/* Animated indicator pill */}
        <div
          ref={indicatorRef}
          style={{
            position: 'absolute',
            top: '3px',
            bottom: '3px',
            borderRadius: '6px',
            background: 'var(--bg-elevated, #1e232e)',
            border: '1px solid var(--border-strong, #2a3040)',
            transition: 'none', // anime.js handles the animation
            pointerEvents: 'none',
            zIndex: 0
          }}
        />

        {tabs.map((tab) => {
          const isActive = currentView === tab.id;
          return (
            <button
              key={tab.id}
              data-tab-id={tab.id}
              onClick={() => onSelectView && onSelectView(tab.id)}
              style={{
                background: 'transparent',
                border: 'none',
                fontFamily: "'Rajdhani', sans-serif",
                fontSize: '12px',
                fontWeight: 700,
                letterSpacing: '0.5px',
                color: isActive ? 'var(--accent-primary, #ff9f1c)' : 'var(--text-secondary, #727c8d)',
                cursor: 'pointer',
                padding: '6px 14px',
                borderRadius: '6px',
                position: 'relative',
                zIndex: 1,
                transition: 'color 0.2s ease',
                whiteSpace: 'nowrap',
                display: 'inline-flex',
                alignItems: 'center',
                gap: '6px'
              }}
              onMouseEnter={(e) => {
                if (!isActive) e.currentTarget.style.color = 'var(--text-primary, #c0c6d2)';
              }}
              onMouseLeave={(e) => {
                if (!isActive) e.currentTarget.style.color = 'var(--text-secondary, #727c8d)';
              }}
            >
              {tab.Icon && <tab.Icon size={13} color={isActive ? 'var(--accent-primary, #ff9f1c)' : 'currentColor'} />}
              <span>{tab.label}</span>
            </button>
          );
        })}
      </nav>

      {/* Right: Status + Theme + Settings */}
      <div style={{ display: 'flex', alignItems: 'center', gap: '10px', flexShrink: 0 }}>
        <ThemeSelector compact />

        {/* Connection status */}
        <div
          style={{
            display: 'flex',
            alignItems: 'center',
            gap: '6px',
            padding: '4px 10px',
            borderRadius: 'var(--radius-btn, 6px)',
            background: isConnected ? 'rgba(46,204,113,0.08)' : 'var(--bg-card, #181c24)',
            border: `1px solid ${isConnected ? 'rgba(46,204,113,0.25)' : 'var(--border-subtle, #1e2430)'}`,
            transition: 'all 0.2s ease'
          }}
        >
          <span
            style={{
              width: '6px',
              height: '6px',
              borderRadius: '50%',
              background: isConnected ? 'var(--color-green, #2ecc71)' : 'var(--text-muted, #5a6476)'
            }}
          />
          <span
            style={{
              fontFamily: "'Rajdhani', sans-serif",
              fontSize: '11px',
              fontWeight: 700,
              letterSpacing: '0.5px',
              color: isConnected ? 'var(--color-green, #2ecc71)' : 'var(--text-muted, #5a6476)'
            }}
          >
            {isConnected ? activePort : 'Sin dispositivo'}
          </span>
        </div>

        {/* Version */}
        <span
          style={{
            fontFamily: "'Rajdhani', sans-serif",
            fontSize: '10px',
            fontWeight: 600,
            color: 'var(--text-muted, #3a4050)',
            letterSpacing: '0.5px'
          }}
        >
          v0.9.4
        </span>

        {/* Settings gear */}
        <button
          onClick={() => onSelectView && onSelectView('opciones')}
          style={{
            background: 'transparent',
            border: '1px solid var(--border-subtle, #1e2430)',
            borderRadius: '6px',
            padding: '6px',
            cursor: 'pointer',
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
            color: 'var(--text-secondary, #727c8d)',
            transition: 'all 0.2s ease'
          }}
          onMouseEnter={(e) => {
            e.currentTarget.style.color = 'var(--accent-primary, #ff9f1c)';
            e.currentTarget.style.borderColor = 'var(--accent-primary, #ff9f1c)';
          }}
          onMouseLeave={(e) => {
            e.currentTarget.style.color = 'var(--text-secondary, #727c8d)';
            e.currentTarget.style.borderColor = 'var(--border-subtle, #1e2430)';
          }}
          title="Ajustes"
        >
          <IconSliders size={13} />
        </button>
      </div>
    </header>
  );
}
