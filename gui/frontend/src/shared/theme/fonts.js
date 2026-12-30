/**
 * Typography & Fonts Token Module
 * Centralizes all typography scales, font families, letter-spacing, and line-heights.
 */

export const FONTS = {
  // Families
  families: {
    display: "'Teko', sans-serif",
    heading: "'Teko', sans-serif",
    label: "'Rajdhani', sans-serif",
    body: "'Inter', sans-serif",
    mono: "'Consolas', 'Monaco', 'Courier New', monospace"
  },

  // Component-specific typography assignments
  buttonFont: "var(--font-btn, var(--font-label, 'Rajdhani', sans-serif))",
  cardTitleFont: "var(--font-card-title, var(--font-label, 'Rajdhani', sans-serif))",
  inputFont: "var(--font-body, 'Inter', sans-serif)",
  monoFont: "var(--font-mono, 'Consolas', monospace)",
  headingFont: "var(--font-heading, 'Teko', sans-serif)",

  // Font Weights
  weights: {
    regular: 400,
    medium: 500,
    semibold: 600,
    bold: 700,
    extrabold: 800
  },

  // Font Sizes
  sizes: {
    xs: '10px',
    sm: '11px',
    md: '13px',
    base: '14px',
    lg: '16px',
    xl: '20px',
    xxl: '28px',
    display: '36px'
  },

  // Letter Spacing
  tracking: {
    tight: '-0.5px',
    normal: '0px',
    wide: '0.8px',
    wider: '1.2px',
    widest: '2px'
  }
};
