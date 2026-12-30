import React from 'react';
import { IconInfo, IconClose } from '../icons/UiIcons';

/**
 * Cyber-styled Alert / Callout component
 */
export function Alert({
  children,
  title = null,
  variant = 'info', // 'info' | 'warning' | 'danger' | 'success' | 'neutral'
  icon = null,
  onClose = null,
  style = {},
  className = ''
}) {
  const configs = {
    info: {
      color: 'var(--color-blue, #3498db)',
      bg: 'rgba(52, 152, 219, 0.08)',
      border: 'rgba(52, 152, 219, 0.35)'
    },
    warning: {
      color: 'var(--accent-primary, #ff9f1c)',
      bg: 'var(--accent-dim, rgba(255, 159, 28, 0.08))',
      border: 'var(--accent-primary, #ff9f1c)'
    },
    danger: {
      color: 'var(--color-red, #e74c3c)',
      bg: 'rgba(231, 76, 60, 0.08)',
      border: 'rgba(231, 76, 60, 0.4)'
    },
    success: {
      color: 'var(--color-green, #2ecc71)',
      bg: 'rgba(46, 204, 113, 0.08)',
      border: 'rgba(46, 204, 113, 0.35)'
    },
    neutral: {
      color: 'var(--text-secondary, #9aa1ad)',
      bg: 'var(--bg-elevated, #1e232e)',
      border: 'var(--border-subtle, #1e222b)'
    }
  }[variant] || {
    color: 'var(--accent-primary, #ff9f1c)',
    bg: 'rgba(255, 159, 28, 0.08)',
    border: 'var(--accent-primary, #ff9f1c)'
  };

  return (
    <div
      style={{
        display: 'flex',
        alignItems: 'flex-start',
        gap: '12px',
        padding: '12px 16px',
        background: configs.bg,
        border: `1px solid ${configs.border}`,
        borderLeft: `3px solid ${configs.color}`,
        borderRadius: '6px',
        position: 'relative',
        boxSizing: 'border-box',
        ...style
      }}
      className={className}
    >
      <div
        style={{
          color: configs.color,
          display: 'flex',
          alignItems: 'center',
          marginTop: title ? '1px' : '0',
          flexShrink: 0
        }}
      >
        {icon || <IconInfo size={16} color={configs.color} />}
      </div>

      <div style={{ flex: 1, minWidth: 0 }}>
        {title && (
          <div
            style={{
              fontFamily: "'Rajdhani', sans-serif",
              fontSize: '13px',
              fontWeight: 800,
              color: configs.color,
              letterSpacing: '0.8px',
              textTransform: 'uppercase',
              marginBottom: '3px'
            }}
          >
            {title}
          </div>
        )}
        <div
          style={{
            fontFamily: "'Inter', sans-serif",
            fontSize: '12px',
            lineHeight: 1.5,
            color: 'var(--text-primary, #f0f2f5)'
          }}
        >
          {children}
        </div>
      </div>

      {onClose && (
        <button
          onClick={onClose}
          style={{
            background: 'transparent',
            border: 'none',
            color: 'var(--text-secondary, #9aa1ad)',
            cursor: 'pointer',
            padding: '2px',
            display: 'flex',
            alignItems: 'center',
            opacity: 0.7,
            transition: 'opacity 0.15s ease'
          }}
          onMouseEnter={(e) => (e.currentTarget.style.opacity = '1')}
          onMouseLeave={(e) => (e.currentTarget.style.opacity = '0.7')}
        >
          <IconClose size={12} color="currentColor" />
        </button>
      )}
    </div>
  );
}
