import React from 'react';

/**
 * Animated cyber ProgressBar with stripes, glow, and status labels
 */
export function ProgressBar({
  progress = 0, // 0 - 100
  height = '8px',
  striped = false,
  animated = false,
  color = 'var(--accent-primary, #ff9f1c)',
  trackColor = 'var(--bg-main, #0a0c0f)',
  label = null,
  showPercent = false,
  status = null, // 'idle' | 'running' | 'success' | 'error'
  style = {},
  className = ''
}) {
  const clamped = Math.min(100, Math.max(0, Number(progress) || 0));

  const getBarColor = () => {
    if (status === 'error') return 'var(--color-red, #e74c3c)';
    if (status === 'success' || clamped >= 100) return 'var(--color-green, #2ecc71)';
    return color;
  };

  const activeColor = getBarColor();

  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: '6px', width: '100%', ...style }} className={className}>
      {(label || showPercent) && (
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
          {label && (
            <span
              style={{
                fontFamily: "var(--font-label, 'Rajdhani', sans-serif)",
                fontSize: '12px',
                fontWeight: 700,
                color: 'var(--text-secondary, #9aa3b2)',
                letterSpacing: '0.8px',
                textTransform: 'uppercase'
              }}
            >
              {label}
            </span>
          )}
          {showPercent && (
            <span
              style={{
                fontFamily: "var(--font-label, 'Rajdhani', sans-serif)",
                fontSize: '12px',
                fontWeight: 800,
                color: activeColor,
                letterSpacing: '0.5px'
              }}
            >
              {Math.round(clamped)}%
            </span>
          )}
        </div>
      )}

      {/* Progress Track */}
      <div
        style={{
          width: '100%',
          height,
          background: trackColor,
          borderRadius: 'var(--radius-meter, 3px)',
          overflow: 'hidden',
          border: '1px solid var(--border-subtle, #1e2430)',
          position: 'relative',
          boxSizing: 'border-box'
        }}
      >
        {/* Progress Fill */}
        <div
          style={{
            width: `${clamped}%`,
            height: '100%',
            background: activeColor,
            boxShadow: 'none',
            transition: 'width 0.25s cubic-bezier(0.16, 1, 0.3, 1), background-color 0.25s ease',
            backgroundImage: striped
              ? 'linear-gradient(45deg, rgba(255, 255, 255, 0.15) 25%, transparent 25%, transparent 50%, rgba(255, 255, 255, 0.15) 50%, rgba(255, 255, 255, 0.15) 75%, transparent 75%, transparent)'
              : 'none',
            backgroundSize: '16px 16px',
            animation: animated ? 'scanline 1s linear infinite' : 'none'
          }}
        />
      </div>
    </div>
  );
}

/**
 * Animated Spinner
 */
export function Spinner({ size = 20, color = 'var(--accent-primary, #ff9f1c)', style = {} }) {
  return (
    <div
      style={{
        width: `${size}px`,
        height: `${size}px`,
        border: `2px solid rgba(255, 255, 255, 0.1)`,
        borderTopColor: color,
        borderRadius: '50%',
        animation: 'spinSlow 0.7s linear infinite',
        display: 'inline-block',
        boxSizing: 'border-box',
        ...style
      }}
    />
  );
}

/**
 * Animated Pulse Loader
 */
export function PulseLoader({ count = 3, color = 'var(--accent-primary, #ff9f1c)', size = 6, style = {} }) {
  return (
    <div style={{ display: 'inline-flex', alignItems: 'center', gap: '4px', ...style }}>
      {Array.from({ length: count }).map((_, i) => (
        <span
          key={i}
          style={{
            width: `${size}px`,
            height: `${size}px`,
            borderRadius: '50%',
            background: color,
            display: 'inline-block',
            animation: `fadeIn 0.8s infinite alternate ease-in-out ${i * 0.2}s`
          }}
        />
      ))}
    </div>
  );
}
