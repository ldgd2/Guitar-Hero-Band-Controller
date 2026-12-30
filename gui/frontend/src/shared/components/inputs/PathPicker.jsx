import React from 'react';
import { InputBase } from './InputBase';
import { Button } from '../buttons/Button';
import { IconFolder } from '../icons/UiIcons';
import { theme } from '../../theme';
import { useTheme } from '../../theme/ThemeContext';

export function PathPicker({
  label = null,
  value = '',
  onChange,
  onBrowse,
  placeholder = 'Selecciona o escribe una ruta...',
  disabled = false,
  error = null,
  helperText = null,
  buttonLabel = 'Examinar...',
  style = {},
  className = ''
}) {
  const { theme: activeTheme } = useTheme();
  const themeRef = activeTheme || theme;
  const inputConfig = themeRef.inputs;

  return (
    <InputBase label={label} helperText={helperText} error={error} style={style} className={className}>
      <div style={{ display: 'flex', gap: '8px', width: '100%' }}>
        <input
          type="text"
          value={value}
          onChange={onChange}
          placeholder={placeholder}
          disabled={disabled}
          style={{
            flex: 1,
            height: inputConfig.height,
            padding: inputConfig.padding,
            background: inputConfig.background,
            border: error ? inputConfig.borderError : inputConfig.borderDefault,
            borderRadius: inputConfig.borderRadius,
            color: inputConfig.color,
            fontFamily: themeRef.fonts.monoFont,
            fontSize: '12px',
            outline: 'none',
            boxSizing: 'border-box',
            transition: 'all 0.2s ease'
          }}
          onFocus={(e) => {
            e.currentTarget.style.borderColor = 'var(--accent-primary, #ff9f1c)';
          }}
          onBlur={(e) => {
            e.currentTarget.style.borderColor = error ? 'var(--color-red, #e74c3c)' : 'var(--border-subtle, #1e2430)';
          }}
        />

        <Button
          variant="secondary"
          size="md"
          icon={<IconFolder size={14} />}
          onClick={onBrowse}
          disabled={disabled}
          style={{ height: inputConfig.height, whiteSpace: 'nowrap' }}
        >
          {buttonLabel}
        </Button>
      </div>
    </InputBase>
  );
}
