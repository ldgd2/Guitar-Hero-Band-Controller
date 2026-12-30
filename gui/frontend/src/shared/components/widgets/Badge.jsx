import React from 'react';
import { theme } from '../../theme';
import { useTheme } from '../../theme/ThemeContext';

/**
 * Status Dot with optional pulsing glow animation
 */
export function StatusDot({
  status = 'active', // 'active' | 'warning' | 'danger' | 'idle' | 'success' | 'neutral'
  pulse = false,
  size = 8,
  style = {}
}) {
  const colorMap = {
    active: 'var(--color-green, #2ecc71)',
    success: 'var(--color-green, #2ecc71)',
    warning: 'var(--accent-primary, #ff9f1c)',
    danger: 'var(--color-red, #e74c3c)',
    idle: 'var(--text-muted, #5a6476)',
    neutral: 'var(--text-muted, #5a6476)'
  };

  const color = colorMap[status] || colorMap.idle;

  return (
    <span
      style={{
        width: `${size}px`,
        height: `${size}px`,
        borderRadius: '50%',
        background: color,
        boxShadow: 'none',
        animation: 'none',
        display: 'inline-block',
        flexShrink: 0,
        ...style
      }}
    />
  );
}

/**
 * Modern Badge tag component
 * Fully unified: inherits shapes, variants, fonts, and sizes directly from theme.badges.
 */
export function Badge({
  children,
  variant = 'primary', // 'primary' | 'success' | 'warning' | 'danger' | 'purple' | 'outline' | 'ghost'
  size = 'md', // 'sm' | 'md'
  icon = null,
  pulse = false,
  style = {},
  className = ''
}) {
  const { theme: activeTheme } = useTheme();
  const themeRef = activeTheme || theme;
  const badgeConfig = themeRef.badges;

  const sizeStyles = badgeConfig.sizes[size] || badgeConfig.sizes.md;
  const variantStyles = badgeConfig.variants[variant] || badgeConfig.variants.primary;

  return (
    <span
      style={{
        display: 'inline-flex',
        alignItems: 'center',
        gap: '5px',
        borderRadius: badgeConfig.borderRadius,
        fontFamily: badgeConfig.fontFamily,
        fontWeight: badgeConfig.fontWeight,
        letterSpacing: badgeConfig.letterSpacing,
        textTransform: badgeConfig.textTransform,
        boxSizing: 'border-box',
        ...sizeStyles,
        ...variantStyles,
        ...style
      }}
      className={className}
    >
      {pulse && <StatusDot status={variant} pulse size={6} />}
      {icon && <span style={{ display: 'flex', alignItems: 'center' }}>{icon}</span>}
      <span>{children}</span>
    </span>
  );
}
