import { SHAPES } from './shapes';
import { FONTS } from './fonts';
import { SHADOWS } from './shadows';
import { COLOR_PALETTE } from './colors';

/**
 * Predefined color themes
 */
export const THEMES = {
  'cyber-stage': {
    id: 'cyber-stage',
    name: 'Encore Stage',
    subtitle: 'Ámbar Cálido & Carbón',
    accentColor: '#ff9f1c',
    accentGlow: 'rgba(255, 159, 28, 0.15)',
    accentDim: 'rgba(255, 159, 28, 0.08)',
    previewColors: ['#ff9f1c', '#d97706', '#181c24'],
    colors: {
      bgMain: COLOR_PALETTE.deep,
      bgSurface: COLOR_PALETTE.surface,
      bgCard: COLOR_PALETTE.card,
      bgCardHover: COLOR_PALETTE.cardHover,
      bgElevated: COLOR_PALETTE.elevated,
      bgInput: COLOR_PALETTE.input,
      borderSubtle: COLOR_PALETTE.borderSubtle,
      borderStrong: COLOR_PALETTE.borderStrong,
      borderAccent: '#ff9f1c',
      accentPrimary: '#ff9f1c',
      accentHover: '#ffb040',
      accentGlow: 'rgba(255, 159, 28, 0.12)',
      accentDim: 'rgba(255, 159, 28, 0.08)',
      textPrimary: COLOR_PALETTE.textPrimary,
      textSecondary: COLOR_PALETTE.textSecondary,
      textMuted: COLOR_PALETTE.textMuted,
      textInverse: COLOR_PALETTE.textInverse
    }
  },
  'neon-arcade': {
    id: 'neon-arcade',
    name: 'Studio Slate',
    subtitle: 'Cian Neutro & Pizarra',
    accentColor: '#38bdf8',
    accentGlow: 'rgba(56, 189, 248, 0.15)',
    accentDim: 'rgba(56, 189, 248, 0.08)',
    previewColors: ['#38bdf8', '#0284c7', '#181c24'],
    colors: {
      bgMain: COLOR_PALETTE.deep,
      bgSurface: COLOR_PALETTE.surface,
      bgCard: COLOR_PALETTE.card,
      bgCardHover: COLOR_PALETTE.cardHover,
      bgElevated: COLOR_PALETTE.elevated,
      bgInput: COLOR_PALETTE.input,
      borderSubtle: COLOR_PALETTE.borderSubtle,
      borderStrong: COLOR_PALETTE.borderStrong,
      borderAccent: '#38bdf8',
      accentPrimary: '#38bdf8',
      accentHover: '#7dd3fc',
      accentGlow: 'rgba(56, 189, 248, 0.12)',
      accentDim: 'rgba(56, 189, 248, 0.08)',
      textPrimary: COLOR_PALETTE.textPrimary,
      textSecondary: COLOR_PALETTE.textSecondary,
      textMuted: COLOR_PALETTE.textMuted,
      textInverse: COLOR_PALETTE.textInverse
    }
  },
  'rock-metal': {
    id: 'rock-metal',
    name: 'Rock & Metal',
    subtitle: 'Rojo Carmesí & Acero',
    accentColor: '#e11d48',
    accentGlow: 'rgba(225, 29, 72, 0.15)',
    accentDim: 'rgba(225, 29, 72, 0.08)',
    previewColors: ['#e11d48', '#be123c', '#181c24'],
    colors: {
      bgMain: COLOR_PALETTE.deep,
      bgSurface: COLOR_PALETTE.surface,
      bgCard: COLOR_PALETTE.card,
      bgCardHover: COLOR_PALETTE.cardHover,
      bgElevated: COLOR_PALETTE.elevated,
      bgInput: COLOR_PALETTE.input,
      borderSubtle: COLOR_PALETTE.borderSubtle,
      borderStrong: COLOR_PALETTE.borderStrong,
      borderAccent: '#e11d48',
      accentPrimary: '#e11d48',
      accentHover: '#f43f5e',
      accentGlow: 'rgba(225, 29, 72, 0.12)',
      accentDim: 'rgba(225, 29, 72, 0.08)',
      textPrimary: '#f4f5f8',
      textSecondary: '#a1a4b5',
      textMuted: '#5e6175',
      textInverse: '#ffffff'
    }
  },
  'toxic-green': {
    id: 'toxic-green',
    name: 'Emerald Stage',
    subtitle: 'Verde Esmeralda & Carbón',
    accentColor: '#10b981',
    accentGlow: 'rgba(16, 185, 129, 0.15)',
    accentDim: 'rgba(16, 185, 129, 0.08)',
    previewColors: ['#10b981', '#059669', '#181c24'],
    colors: {
      bgMain: COLOR_PALETTE.deep,
      bgSurface: COLOR_PALETTE.surface,
      bgCard: COLOR_PALETTE.card,
      bgCardHover: COLOR_PALETTE.cardHover,
      bgElevated: COLOR_PALETTE.elevated,
      bgInput: COLOR_PALETTE.input,
      borderSubtle: COLOR_PALETTE.borderSubtle,
      borderStrong: COLOR_PALETTE.borderStrong,
      borderAccent: '#10b981',
      accentPrimary: '#10b981',
      accentHover: '#34d399',
      accentGlow: 'rgba(16, 185, 129, 0.12)',
      accentDim: 'rgba(16, 185, 129, 0.08)',
      textPrimary: '#f0faf3',
      textSecondary: '#94bfa2',
      textMuted: '#53755e',
      textInverse: COLOR_PALETTE.textInverse
    }
  }
};

/**
 * Compiles theme colors, shape tokens, typography, and elevation shadows
 * into standard CSS custom properties.
 */
export function compileThemeVariables(theme, customShapes = {}, customTypography = {}) {
  const t = theme || THEMES['cyber-stage'];
  const colors = t.colors;
  const shapes = { ...SHAPES, ...customShapes };
  const typography = { ...FONTS.families, ...customTypography };

  return {
    // Backgrounds
    '--bg-main': colors.bgMain,
    '--bg-surface': colors.bgSurface,
    '--bg-card': colors.bgCard,
    '--bg-card-hover': colors.bgCardHover,
    '--bg-elevated': colors.bgElevated,
    '--bg-input': colors.bgInput,

    // Borders
    '--border-subtle': colors.borderSubtle,
    '--border-strong': colors.borderStrong,
    '--border-accent': colors.borderAccent,
    '--border-width': shapes.borderWidth,
    '--border-width-btn': shapes.buttonBorderWidth,
    '--border-width-card': shapes.cardBorderWidth,

    // Accents
    '--accent-primary': colors.accentPrimary,
    '--accent-hover': colors.accentHover,
    '--accent-glow': colors.accentGlow,
    '--accent-dim': colors.accentDim,

    // Text
    '--text-primary': colors.textPrimary,
    '--text-secondary': colors.textSecondary,
    '--text-muted': colors.textMuted,
    '--text-inverse': colors.textInverse,

    // Shapes & Geometry (Figuras)
    '--radius-btn': shapes.buttonRadius,
    '--radius-card': shapes.cardRadius,
    '--radius-input': shapes.inputRadius,
    '--radius-badge': shapes.badgeRadius,
    '--radius-panel': shapes.panelRadius,
    '--radius-meter': shapes.meterRadius,
    '--radius-pill': shapes.pillRadius,
    '--radius-circle': shapes.circleRadius,

    // Typography (Fuentes)
    '--font-display': typography.display,
    '--font-heading': typography.heading,
    '--font-label': typography.label,
    '--font-body': typography.body,
    '--font-mono': typography.mono,
    '--font-btn': typography.label,
    '--font-card-title': typography.label,

    // Shadows & Elevation
    '--shadow-card': SHADOWS.card,
    '--shadow-elevated': SHADOWS.cardElevated,
    '--shadow-hover': SHADOWS.cardHover,
    '--shadow-modal': SHADOWS.modal,
    '--shadow-btn': SHADOWS.button,
    '--shadow-btn-hover': SHADOWS.buttonHover,

    // Semantic status colors
    '--color-green': '#2ecc71',
    '--color-red': '#e74c3c',
    '--color-yellow': '#f1c40f',
    '--color-blue': '#38bdf8',
    '--color-orange': '#ff9f1c'
  };
}
