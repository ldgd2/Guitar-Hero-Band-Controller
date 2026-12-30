import React from 'react';
import { InputBase } from './InputBase';
import { theme } from '../../theme';
import { useTheme } from '../../theme/ThemeContext';

export function InputSelect({
  label,
  value,
  options = [],
  onChange,
  helperText,
  disabled = false,
  error = null,
  style = {},
  ...props
}) {
  const { theme: activeTheme } = useTheme();
  const themeRef = activeTheme || theme;
  const inputConfig = themeRef.inputs;

  return (
    <InputBase label={label} helperText={helperText} error={error} style={style}>
      <div style={{ position: 'relative', width: '100%' }}>
        <select
          value={value}
          onChange={(e) => onChange && onChange(e.target.value)}
          disabled={disabled}
          style={{
            width: '100%',
            height: inputConfig.height,
            padding: '0 32px 0 12px',
            background: inputConfig.background,
            border: error ? inputConfig.borderError : inputConfig.borderDefault,
            borderRadius: inputConfig.borderRadius,
            color: inputConfig.color,
            fontFamily: inputConfig.fontFamily,
            fontSize: '13px',
            outline: 'none',
            appearance: 'none',
            WebkitAppearance: 'none',
            cursor: disabled ? 'not-allowed' : 'pointer',
            transition: 'all 0.2s ease',
            boxSizing: 'border-box'
          }}
          onFocus={(e) => {
            e.currentTarget.style.borderColor = 'var(--accent-primary, #ff9f1c)';
          }}
          onBlur={(e) => {
            e.currentTarget.style.borderColor = error ? 'var(--color-red, #e74c3c)' : 'var(--border-subtle, #1e2430)';
          }}
          {...props}
        >
          {options.map((opt) => {
            const optVal = typeof opt === 'object' ? opt.value : opt;
            const optLabel = typeof opt === 'object' ? opt.label : opt;
            return (
              <option key={optVal} value={optVal} style={{ background: 'var(--bg-card, #181c24)', color: inputConfig.color }}>
                {optLabel}
              </option>
            );
          })}
        </select>

        {/* Custom Chevron Arrow */}
        <div
          style={{
            position: 'absolute',
            right: '12px',
            top: '50%',
            transform: 'translateY(-50%)',
            pointerEvents: 'none',
            color: 'var(--text-secondary, #9aa3b2)',
            display: 'flex',
            alignItems: 'center'
          }}
        >
          <svg width="12" height="12" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round">
            <polyline points="6 9 12 15 18 9" />
          </svg>
        </div>
      </div>
    </InputBase>
  );
}
