import React from 'react';
import { theme } from '../../theme';
import { useTheme } from '../../theme/ThemeContext';

/**
 * Modern, theme-aware Button component
 * Fully unified: inherits shapes, variants, fonts, and shadows directly from theme.
 */
export function Button({
  children,
  variant = 'primary', // 'primary' | 'secondary' | 'outline' | 'ghost' | 'danger' | 'success' | 'glow'
  size = 'md', // 'sm' | 'md' | 'lg'
  icon = null,
  iconRight = null,
  loading = false,
  disabled = false,
  fullWidth = false,
  onClick,
  style = {},
  className = '',
  ...props
}) {
  const { theme: activeTheme } = useTheme();
  const themeRef = activeTheme || theme;
  const btnConfig = themeRef.buttons;

  const sizeStyles = btnConfig.sizes[size] || btnConfig.sizes.md;
  const variantStyles = btnConfig.variants[variant] || btnConfig.variants.primary;

  const isBtnDisabled = disabled || loading;

  return (
    <button
      onClick={!isBtnDisabled ? onClick : undefined}
      disabled={isBtnDisabled}
      style={{
        display: 'inline-flex',
        alignItems: 'center',
        justifyContent: 'center',
        gap: '8px',
        borderRadius: btnConfig.borderRadius,
        fontFamily: btnConfig.fontFamily,
        fontWeight: btnConfig.fontWeight,
        letterSpacing: btnConfig.letterSpacing,
        textTransform: btnConfig.textTransform,
        cursor: isBtnDisabled ? 'not-allowed' : 'pointer',
        opacity: disabled ? 0.45 : 1,
        transition: 'all 0.15s cubic-bezier(0.16, 1, 0.3, 1)',
        width: fullWidth ? '100%' : 'auto',
        outline: 'none',
        userSelect: 'none',
        position: 'relative',
        boxSizing: 'border-box',
        ...sizeStyles,
        ...variantStyles,
        ...style
      }}
      className={`btn-hover-fx ${className}`}
      onMouseEnter={(e) => {
        if (!isBtnDisabled) {
          e.currentTarget.style.transform = 'translateY(-1px)';
          if (variant === 'secondary' || variant === 'ghost') {
            e.currentTarget.style.borderColor = 'var(--accent-primary, #ff9f1c)';
            e.currentTarget.style.color = 'var(--text-primary, #ffffff)';
          }
        }
      }}
      onMouseLeave={(e) => {
        if (!isBtnDisabled) {
          e.currentTarget.style.transform = 'translateY(0)';
          if (variant === 'secondary') {
            e.currentTarget.style.borderColor = 'var(--border-subtle, #1e2430)';
            e.currentTarget.style.color = 'var(--text-primary, #f0f2f5)';
          } else if (variant === 'ghost') {
            e.currentTarget.style.borderColor = 'transparent';
            e.currentTarget.style.color = 'var(--text-secondary, #9aa3b2)';
          }
        }
      }}
      onMouseDown={(e) => {
        if (!isBtnDisabled) e.currentTarget.style.transform = 'translateY(1px)';
      }}
      onMouseUp={(e) => {
        if (!isBtnDisabled) e.currentTarget.style.transform = 'translateY(-1px)';
      }}
      {...props}
    >
      {loading ? (
        <span
          style={{
            width: '14px',
            height: '14px',
            border: '2px solid rgba(0,0,0,0.25)',
            borderTopColor: variant === 'secondary' || variant === 'ghost' ? 'var(--accent-primary, #ff9f1c)' : 'var(--text-inverse, #080a0f)',
            borderRadius: '50%',
            animation: 'spinSlow 0.8s linear infinite',
            display: 'inline-block'
          }}
        />
      ) : (
        icon && <span style={{ display: 'flex', alignItems: 'center' }}>{icon}</span>
      )}

      <span>{children}</span>

      {!loading && iconRight && (
        <span style={{ display: 'flex', alignItems: 'center' }}>{iconRight}</span>
      )}
    </button>
  );
}
