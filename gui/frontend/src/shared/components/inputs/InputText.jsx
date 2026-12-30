import React from 'react';
import { InputBase } from './InputBase';
import { theme } from '../../theme';
import { useTheme } from '../../theme/ThemeContext';

export function InputText({
  label = null,
  value = '',
  onChange,
  placeholder = '',
  type = 'text',
  disabled = false,
  error = null,
  helperText = null,
  icon = null,
  style = {},
  inputStyle = {},
  className = '',
  ...props
}) {
  const { theme: activeTheme } = useTheme();
  const themeRef = activeTheme || theme;
  const inputConfig = themeRef.inputs;

  return (
    <InputBase label={label} helperText={helperText} error={error} style={style} className={className}>
      <div
        style={{
          display: 'flex',
          alignItems: 'center',
          background: inputConfig.background,
          border: error ? inputConfig.borderError : inputConfig.borderDefault,
          borderRadius: inputConfig.borderRadius,
          padding: inputConfig.padding,
          height: inputConfig.height,
          transition: 'all 0.2s ease',
          boxSizing: 'border-box'
        }}
        onFocus={(e) => {
          e.currentTarget.style.borderColor = 'var(--accent-primary, #ff9f1c)';
        }}
        onBlur={(e) => {
          e.currentTarget.style.borderColor = error ? 'var(--color-red, #e74c3c)' : 'var(--border-subtle, #1e2430)';
        }}
      >
        {icon && (
          <div style={{ display: 'flex', alignItems: 'center', marginRight: '8px', color: 'var(--text-secondary, #9aa3b2)' }}>
            {icon}
          </div>
        )}

        <input
          type={type}
          value={value}
          onChange={onChange}
          placeholder={placeholder}
          disabled={disabled}
          style={{
            flex: 1,
            background: 'transparent',
            border: 'none',
            outline: 'none',
            color: inputConfig.color,
            fontFamily: inputConfig.fontFamily,
            fontSize: '13px',
            ...inputStyle
          }}
          {...props}
        />
      </div>
    </InputBase>
  );
}
