import React from 'react';
import { CardBase } from './CardBase';
import { IconCheck } from '../icons/UiIcons';

/**
 * Interactive SelectableCard with animated hover, active glow, checkmark badge, and icon
 */
export function SelectableCard({
  selected = false,
  onClick,
  title,
  subtitle = null,
  description = null,
  icon = null,
  badge = null,
  disabled = false,
  children = null,
  style = {},
  className = '',
  ...props
}) {
  return (
    <CardBase
      onClick={!disabled ? onClick : undefined}
      style={{
        cursor: disabled ? 'not-allowed' : 'pointer',
        opacity: disabled ? 0.45 : 1,
        borderColor: selected ? 'var(--accent-primary, #ff9f1c)' : 'var(--border-subtle, #1e222b)',
        background: selected ? 'var(--bg-card-hover, #171b22)' : 'var(--bg-card, #12151b)',
        boxShadow: selected
          ? '0 2px 8px rgba(0,0,0,0.25)'
          : 'none',
        transition: 'all 0.18s cubic-bezier(0.16, 1, 0.3, 1)',
        overflow: 'hidden',
        position: 'relative',
        ...style
      }}
      className={`selectable-card-fx ${className}`}
      onMouseEnter={(e) => {
        if (!disabled && !selected) {
          e.currentTarget.style.borderColor = 'var(--border-strong, #2e3442)';
          e.currentTarget.style.background = 'var(--bg-card-hover, #151921)';
          e.currentTarget.style.transform = 'translateY(-2px)';
        }
      }}
      onMouseLeave={(e) => {
        if (!disabled && !selected) {
          e.currentTarget.style.borderColor = 'var(--border-subtle, #1e222b)';
          e.currentTarget.style.background = 'var(--bg-card, #12151b)';
          e.currentTarget.style.transform = 'translateY(0)';
        }
      }}
      {...props}
    >
      {/* Top row: Icon + Titles + Checkmark/Badge */}
      <div style={{ display: 'flex', alignItems: 'flex-start', justifyContent: 'space-between', gap: '12px' }}>
        <div style={{ display: 'flex', alignItems: 'center', gap: '12px', flex: 1 }}>
          {icon && (
            <div
              style={{
                width: '38px',
                height: '38px',
                borderRadius: 'var(--radius-card, 8px)',
                background: selected ? 'var(--accent-dim, rgba(255,159,28,0.15))' : 'var(--bg-elevated, #1e232e)',
                border: `1px solid ${selected ? 'var(--accent-primary, #ff9f1c)' : 'var(--border-subtle, #1e222b)'}`,
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'center',
                color: selected ? 'var(--accent-primary, #ff9f1c)' : 'var(--text-secondary, #9aa1ad)',
                transition: 'all 0.18s ease',
                flexShrink: 0
              }}
            >
              {icon}
            </div>
          )}

          <div style={{ display: 'flex', flexDirection: 'column' }}>
            <span
              style={{
                fontFamily: "var(--font-card-title, var(--font-label, 'Rajdhani', sans-serif))",
                fontSize: '14px',
                fontWeight: 800,
                color: selected ? 'var(--accent-primary, #ff9f1c)' : 'var(--text-primary, #f0f2f5)',
                letterSpacing: '0.6px',
                textTransform: 'uppercase'
              }}
            >
              {title}
            </span>
            {subtitle && (
              <span style={{ fontSize: '11px', color: 'var(--text-secondary, #9aa1ad)', marginTop: '1px', fontFamily: "var(--font-body, 'Inter', sans-serif)" }}>
                {subtitle}
              </span>
            )}
          </div>
        </div>

        {/* Selected Checkmark or Badge */}
        <div style={{ display: 'flex', alignItems: 'center', gap: '8px', flexShrink: 0 }}>
          {badge && (
            <span
              style={{
                fontSize: '10px',
                fontFamily: "var(--font-label, 'Rajdhani', sans-serif)",
                fontWeight: 700,
                padding: '2px 6px',
                borderRadius: 'var(--radius-badge, 4px)',
                background: 'var(--bg-elevated, #1e232e)',
                color: 'var(--text-secondary, #9aa1ad)',
                border: '1px solid var(--border-subtle, #1e222b)',
                letterSpacing: '0.5px'
              }}
            >
              {badge}
            </span>
          )}

          <div
            style={{
              width: '20px',
              height: '20px',
              borderRadius: '50%',
              border: `2px solid ${selected ? 'var(--accent-primary, #ff9f1c)' : 'var(--border-strong, #2e3442)'}`,
              background: selected ? 'var(--accent-primary, #ff9f1c)' : 'transparent',
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center',
              transition: 'all 0.15s ease'
            }}
          >
            {selected && <IconCheck size={12} color="#080a0f" strokeWidth={3} />}
          </div>
        </div>
      </div>

      {description && (
        <div
          style={{
            marginTop: '10px',
            fontSize: '12px',
            lineHeight: 1.5,
            color: 'var(--text-secondary, #9aa1ad)'
          }}
        >
          {description}
        </div>
      )}

      {children && <div style={{ marginTop: '12px' }}>{children}</div>}
    </CardBase>
  );
}

/**
 * StatCard for summary stats & gauges
 */
export function StatCard({
  label,
  value,
  subvalue = null,
  icon = null,
  trend = null,
  color = 'var(--accent-primary, #ff9f1c)',
  style = {},
  ...props
}) {
  return (
    <CardBase
      padding="14px 18px"
      style={{
        display: 'flex',
        flexDirection: 'column',
        justifyContent: 'space-between',
        ...style
      }}
      {...props}
    >
      <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', gap: '8px' }}>
        <span
          style={{
            fontFamily: "var(--font-label, 'Rajdhani', sans-serif)",
            fontSize: '11px',
            fontWeight: 700,
            color: 'var(--text-secondary, #9aa1ad)',
            letterSpacing: '1px',
            textTransform: 'uppercase'
          }}
        >
          {label}
        </span>
        {icon && <span style={{ color }}>{icon}</span>}
      </div>

      <div style={{ marginTop: '8px', display: 'flex', alignItems: 'baseline', gap: '8px' }}>
        <span
          style={{
            fontFamily: "var(--font-display, var(--font-heading, 'Teko', sans-serif))",
            fontSize: '32px',
            fontWeight: 700,
            lineHeight: 1,
            color
          }}
        >
          {value}
        </span>
        {subvalue && (
          <span style={{ fontSize: '11px', color: 'var(--text-muted, #535a68)' }}>
            {subvalue}
          </span>
        )}
      </div>

      {trend && (
        <div style={{ marginTop: '4px', fontSize: '11px', color: 'var(--color-green, #2ecc71)' }}>
          {trend}
        </div>
      )}
    </CardBase>
  );
}
