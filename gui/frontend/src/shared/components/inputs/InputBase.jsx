import React from 'react';

export function InputBase({
  label = '',
  badge = '',
  helperText = '',
  error = '',
  children,
  style = {},
  ...props
}) {
  return (
    <div
      className="ghl-input-group"
      style={{
        display: 'flex',
        flexDirection: 'column',
        gap: '6px',
        width: '100%',
        ...style
      }}
      {...props}
    >
      {label && (
        <div
          style={{
            display: 'flex',
            justifyContent: 'space-between',
            alignItems: 'center',
            fontFamily: "'Rajdhani', sans-serif",
            fontSize: '12px',
            fontWeight: 700,
            color: 'var(--text-secondary, #9aa1ad)',
            letterSpacing: '0.8px',
            textTransform: 'uppercase'
          }}
        >
          <span>{label}</span>
          {badge && (
            <span
              style={{
                fontSize: '11px',
                color: 'var(--accent-primary, #ff9f1c)',
                fontWeight: 700
              }}
            >
              {badge}
            </span>
          )}
        </div>
      )}

      {children}

      {helperText && (
        <div style={{ fontSize: '11px', color: 'var(--text-muted, #535a68)', fontFamily: "'Inter', sans-serif" }}>
          {helperText}
        </div>
      )}

      {error && (
        <div style={{ fontSize: '11px', color: 'var(--color-red, #e74c3c)', fontWeight: 700, fontFamily: "'Inter', sans-serif" }}>
          {error}
        </div>
      )}
    </div>
  );
}
