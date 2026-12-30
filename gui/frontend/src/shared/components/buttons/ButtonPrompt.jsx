import React from 'react';
import { ButtonBase } from './ButtonBase';

export function ButtonPrompt({
  glyph = 'A',
  label = 'SELECCIONAR',
  color = 'green', // 'green' | 'red' | 'blue' | 'yellow'
  onClick,
  ...props
}) {
  const glyphColors = {
    green: { bg: '#2ed573', shadow: '0 0 8px #2ed573' },
    red: { bg: '#ff4757', shadow: '0 0 8px #ff4757' },
    blue: { bg: '#1e90ff', shadow: '0 0 8px #1e90ff' },
    yellow: { bg: '#ffa502', shadow: '0 0 8px #ffa502' }
  };

  const currentGlyph = glyphColors[color] || glyphColors.green;

  return (
    <ButtonBase
      onClick={onClick}
      style={{
        display: 'inline-flex',
        alignItems: 'center',
        gap: '8px',
        background: 'transparent',
        color: '#cbd5e1',
        fontSize: '13px',
        fontWeight: '700',
        letterSpacing: '1px',
        padding: '4px 8px'
      }}
      {...props}
    >
      <span
        style={{
          width: '22px',
          height: '22px',
          borderRadius: '50%',
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'center',
          fontSize: '11px',
          fontWeight: '900',
          color: '#000000',
          backgroundColor: currentGlyph.bg,
          boxShadow: currentGlyph.shadow
        }}
      >
        {glyph}
      </span>
      <span>{label}</span>
    </ButtonBase>
  );
}
