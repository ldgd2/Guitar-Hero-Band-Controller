import React from 'react';
import { InputBase } from './InputBase';
import { theme } from '../../theme';
import { useTheme } from '../../theme/ThemeContext';

export function InputToggle({
  label,
  checked,
  onChange,
  helperText,
  style = {},
  ...props
}) {
  const { theme: activeTheme } = useTheme();
  const themeRef = activeTheme || theme;
  const toggleConfig = themeRef.inputs.toggle;

  return (
    <InputBase helperText={helperText} style={style}>
      <div
        style={{
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'space-between',
          cursor: 'pointer'
        }}
        onClick={() => onChange && onChange(!checked)}
      >
        <span
          style={{
            fontSize: '14px',
            fontFamily: "var(--font-label, 'Rajdhani', sans-serif)",
            fontWeight: 700,
            color: 'var(--text-primary, #f0f2f5)',
            letterSpacing: '0.6px'
          }}
        >
          {label}
        </span>
        <div
          style={{
            width: toggleConfig.track.width,
            height: toggleConfig.track.height,
            borderRadius: toggleConfig.track.borderRadius,
            background: checked ? 'var(--accent-primary, #ff9f1c)' : 'var(--bg-elevated, #242a36)',
            border: `1px solid ${checked ? 'var(--accent-primary, #ff9f1c)' : 'var(--border-strong, #2a3342)'}`,
            position: 'relative',
            transition: 'all 0.2s ease',
            boxShadow: checked ? '0 1px 4px rgba(0, 0, 0, 0.3)' : 'none'
          }}
          {...props}
        >
          <div
            style={{
              width: toggleConfig.knob.width,
              height: toggleConfig.knob.height,
              borderRadius: toggleConfig.knob.borderRadius,
              background: checked ? 'var(--text-inverse, #080a0f)' : 'var(--text-secondary, #9aa3b2)',
              position: 'absolute',
              top: toggleConfig.knob.top,
              left: checked ? toggleConfig.knob.leftActive : toggleConfig.knob.leftInactive,
              transition: 'left 0.2s cubic-bezier(0.2, 0.8, 0.2, 1)',
              boxShadow: '0 2px 4px rgba(0,0,0,0.4)'
            }}
          />
        </div>
      </div>
    </InputBase>
  );
}
