import React from 'react';
import { CardBase } from './CardBase';
import { theme } from '../../theme';
import { useTheme } from '../../theme/ThemeContext';

export function DeckCard({
  title,
  badge = '',
  indexNumber = '1/4',
  children,
  style = {},
  ...props
}) {
  const { theme: activeTheme } = useTheme();
  const themeRef = activeTheme || theme;

  return (
    <CardBase
      style={{
        display: 'flex',
        flexDirection: 'column',
        overflow: 'hidden',
        ...style
      }}
      {...props}
    >
      {/* Brushed Metal Header Banner */}
      <div
        style={{
          height: '34px',
          background: themeRef.gradients.deckHeader.background,
          borderBottom: themeRef.gradients.deckHeader.borderBottom,
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'space-between',
          padding: '0 14px',
          fontSize: '12px',
          fontFamily: themeRef.cards.titleFont,
          fontWeight: '700',
          letterSpacing: '1px',
          color: 'var(--text-primary, #ffffff)'
        }}
      >
        <span>{title}</span>
        {badge && <span style={{ color: 'var(--accent-primary, #ff9f1c)' }}>{badge}</span>}
      </div>

      {/* Card Content Body */}
      <div
        style={{
          padding: '14px',
          flex: 1,
          display: 'flex',
          flexDirection: 'column',
          gap: '12px'
        }}
      >
        {children}
      </div>

      {/* Bottom Segment Indicator Bar */}
      <div
        style={{
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'space-between',
          padding: '6px 14px',
          background: 'var(--bg-main, #0c0e12)',
          borderTop: '1px solid var(--border-subtle, #1e2430)'
        }}
      >
        <div style={{ height: '2px', flex: 1, background: 'var(--bg-elevated, #242a36)', marginRight: '10px' }}>
          <div style={{ width: '40%', height: '100%', background: 'var(--accent-primary, #ff9f1c)' }} />
        </div>
        <span style={{ fontSize: '11px', fontFamily: themeRef.fonts.monoFont, fontWeight: '700', color: 'var(--text-muted, #5a6476)' }}>
          {indexNumber}
        </span>
      </div>
    </CardBase>
  );
}
