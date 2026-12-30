/**
 * Shadows & Elevation Token Module
 * Standardizes non-neon, clean natural elevations across cards, buttons, and modals.
 */

export const SHADOWS = {
  none: 'none',
  button: 'var(--shadow-btn, 0 2px 6px rgba(0, 0, 0, 0.25))',
  buttonHover: 'var(--shadow-btn-hover, 0 4px 12px rgba(0, 0, 0, 0.35))',
  card: 'var(--shadow-card, 0 2px 8px rgba(0, 0, 0, 0.25))',
  cardElevated: 'var(--shadow-elevated, 0 8px 24px rgba(0, 0, 0, 0.5))',
  modal: 'var(--shadow-modal, 0 20px 50px rgba(0, 0, 0, 0.85))',
  subtle: '0 1px 3px rgba(0, 0, 0, 0.2)',
  insetBolt: 'inset 0 1px 2px #000000, 0 1px 1px rgba(255, 255, 255, 0.2)',
  insetBezel: 'inset 0 1px 0 rgba(255, 255, 255, 0.1)'
};
