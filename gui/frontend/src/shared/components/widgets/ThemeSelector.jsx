import React, { useState, useRef, useEffect } from 'react';
import { useTheme } from '../../theme/ThemeContext';
import { IconSun, IconChevronDown, IconCheck } from '../icons/UiIcons';

export function ThemeSelector({ compact = false }) {
  const { themeId, theme, setThemeId, availableThemes } = useTheme();
  const [open, setOpen] = useState(false);
  const containerRef = useRef(null);

  useEffect(() => {
    const handleOutside = (e) => {
      if (containerRef.current && !containerRef.current.contains(e.target)) {
        setOpen(false);
      }
    };
    if (open) {
      window.addEventListener('mousedown', handleOutside);
      return () => window.removeEventListener('mousedown', handleOutside);
    }
  }, [open]);

  return (
    <div ref={containerRef} style={{ position: 'relative' }}>
      <button
        onClick={() => setOpen(!open)}
        title="Cambiar Tema Visual"
        style={{
          background: 'var(--bg-surface, #12151b)',
          border: '1px solid var(--border-subtle, #1e2430)',
          borderRadius: 'var(--radius-btn, 6px)',
          padding: compact ? '4px 8px' : '6px 12px',
          display: 'flex',
          alignItems: 'center',
          gap: '8px',
          cursor: 'pointer',
          color: 'var(--text-primary, #f0f2f5)',
          fontFamily: "var(--font-label, 'Rajdhani', sans-serif)",
          fontSize: '12px',
          fontWeight: 700,
          transition: 'all 0.15s ease'
        }}
        onMouseEnter={(e) => {
          e.currentTarget.style.borderColor = theme.accentColor;
        }}
        onMouseLeave={(e) => {
          if (!open) e.currentTarget.style.borderColor = 'var(--border-subtle, #1f2635)';
        }}
      >
        <span
          style={{
            width: '10px',
            height: '10px',
            borderRadius: '50%',
            background: theme.accentColor,
            border: '1px solid rgba(255,255,255,0.2)'
          }}
        />
        {!compact && (
          <span style={{ letterSpacing: '0.5px' }}>
            {theme.name}
          </span>
        )}
        <IconChevronDown size={10} color="var(--text-secondary, #808b9e)" />
      </button>

      {open && (
        <div
          style={{
            position: 'absolute',
            top: 'calc(100% + 6px)',
            right: 0,
            background: 'var(--bg-card, #151924)',
            border: '1px solid var(--border-strong, #2c364c)',
            borderRadius: '8px',
            padding: '8px',
            minWidth: '220px',
            boxShadow: '0 12px 30px rgba(0,0,0,0.7)',
            zIndex: 1000,
            display: 'flex',
            flexDirection: 'column',
            gap: '4px',
            animation: 'fadeIn 0.15s ease'
          }}
        >
          <div style={{ fontFamily: "'Rajdhani', sans-serif", fontSize: '10px', fontWeight: 800, color: 'var(--text-muted, #5a6476)', letterSpacing: '1px', textTransform: 'uppercase', padding: '4px 8px' }}>
            ESTILO VISUAL & TEMAS
          </div>

          {availableThemes.map((t) => {
            const isSelected = t.id === themeId;
            return (
              <button
                key={t.id}
                onClick={() => {
                  setThemeId(t.id);
                  setOpen(false);
                }}
                style={{
                  background: isSelected ? 'var(--accent-dim, rgba(255,159,28,0.12))' : 'transparent',
                  border: isSelected ? `1px solid ${t.accentColor}` : '1px solid transparent',
                  borderRadius: 'var(--radius-btn, 4px)',
                  padding: '8px 10px',
                  display: 'flex',
                  alignItems: 'center',
                  gap: '10px',
                  cursor: 'pointer',
                  textAlign: 'left',
                  transition: 'all 0.12s ease'
                }}
                onMouseEnter={(e) => {
                  if (!isSelected) e.currentTarget.style.background = 'var(--bg-card-hover, #1b212f)';
                }}
                onMouseLeave={(e) => {
                  if (!isSelected) e.currentTarget.style.background = 'transparent';
                }}
              >
                {/* 3 Color preview dots */}
                <div style={{ display: 'flex', gap: '3px', alignItems: 'center' }}>
                  {t.previewColors.map((c, i) => (
                    <span
                      key={i}
                      style={{
                        width: i === 0 ? '12px' : '8px',
                        height: i === 0 ? '12px' : '8px',
                        borderRadius: '50%',
                        background: c
                      }}
                    />
                  ))}
                </div>

                <div style={{ flex: 1 }}>
                  <div style={{ fontFamily: "'Rajdhani', sans-serif", fontSize: '12px', fontWeight: 700, color: isSelected ? t.accentColor : 'var(--text-primary, #ffffff)' }}>
                    {t.name}
                  </div>
                  <div style={{ fontSize: '10px', color: 'var(--text-muted, #8a93a3)' }}>
                    {t.subtitle}
                  </div>
                </div>

                {isSelected && (
                  <IconCheck size={12} color={t.accentColor} />
                )}
              </button>
            );
          })}
        </div>
      )}
    </div>
  );
}
