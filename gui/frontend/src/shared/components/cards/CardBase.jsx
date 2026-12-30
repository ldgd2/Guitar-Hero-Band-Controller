import React from 'react';
import { theme } from '../../theme';
import { useTheme } from '../../theme/ThemeContext';

/**
 * Core CardBase component
 * Fully unified: inherits shapes, variants, fonts, and shadows directly from theme.cards.
 */
export function CardBase({
  children,
  header = null,
  footer = null,
  title = null,
  subtitle = null,
  variant = 'default', // 'default' | 'elevated' | 'glass' | 'highlight'
  padding = '16px',
  className = '',
  style = {},
  onClick,
  ...props
}) {
  const { theme: activeTheme } = useTheme();
  const themeRef = activeTheme || theme;
  const cardConfig = themeRef.cards;
  const variantStyles = cardConfig.variants[variant] || cardConfig.variants.default;

  return (
    <div
      onClick={onClick}
      className={`ghl-card-base ${className}`}
      style={{
        borderRadius: cardConfig.borderRadius,
        padding,
        display: 'flex',
        flexDirection: 'column',
        position: 'relative',
        boxSizing: 'border-box',
        ...variantStyles,
        ...style
      }}
      {...props}
    >
      {(header || title) && (
        <div style={{ marginBottom: subtitle ? '4px' : '12px' }}>
          {header || (
            <div
              style={{
                fontFamily: cardConfig.titleFont,
                fontSize: '13px',
                fontWeight: 800,
                color: 'var(--text-primary, #ffffff)',
                letterSpacing: '0.8px',
                textTransform: 'uppercase'
              }}
            >
              {title}
            </div>
          )}
          {subtitle && (
            <div style={{ fontSize: '11px', color: 'var(--text-secondary, #9aa1ad)', marginTop: '2px', fontFamily: cardConfig.bodyFont }}>
              {subtitle}
            </div>
          )}
        </div>
      )}

      <div style={{ flex: 1 }}>{children}</div>

      {footer && (
        <div
          style={{
            marginTop: '14px',
            paddingTop: '10px',
            borderTop: '1px solid var(--border-subtle, #1e2430)'
          }}
        >
          {footer}
        </div>
      )}
    </div>
  );
}
