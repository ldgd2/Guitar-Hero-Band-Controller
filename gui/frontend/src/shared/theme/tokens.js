/**
 * Guitar Hero Band Controller - Design System Tokens
 * Centralized source of truth for colors, typography, shapes, figures, and shadows.
 * Modifying values here immediately cascades to all components and views.
 */

export const THEME_SHAPES = {
  // Border Radii (Formas & Figuras de componentes)
  buttonRadius: '6px',
  cardRadius: '8px',
  inputRadius: '6px',
  badgeRadius: '4px',
  panelRadius: '10px',
  meterRadius: '3px',
  pillRadius: '9999px',
  circleRadius: '50%',

  // Borders & Strokes
  borderWidth: '1px',
  buttonBorderWidth: '1px',
  cardBorderWidth: '1px',
  focusRingWidth: '2px',

  // Proportions & Densities
  buttonPaddingSm: '5px 12px',
  buttonPaddingMd: '9px 16px',
  buttonPaddingLg: '12px 22px',
  cardPadding: '16px',
  inputHeight: '38px'
};

export const SHAPE_PRESETS = {
  modern: {
    id: 'modern',
    name: 'Moderno (Estándar)',
    description: 'Bordes equilibrados y proporciones limpias',
    shapes: {
      buttonRadius: '6px',
      cardRadius: '8px',
      inputRadius: '6px',
      badgeRadius: '4px',
      panelRadius: '10px',
      meterRadius: '3px',
      pillRadius: '9999px'
    }
  },
  industrial: {
    id: 'industrial',
    name: 'Industrial (Técnico / Recto)',
    description: 'Esquinas rectas y estilo de equipo de estudio',
    shapes: {
      buttonRadius: '2px',
      cardRadius: '3px',
      inputRadius: '2px',
      badgeRadius: '2px',
      panelRadius: '4px',
      meterRadius: '1px',
      pillRadius: '2px'
    }
  },
  rounded: {
    id: 'rounded',
    name: 'Curvo (Suave)',
    description: 'Esquinas pronunciadas y formas orgánicas',
    shapes: {
      buttonRadius: '12px',
      cardRadius: '16px',
      inputRadius: '10px',
      badgeRadius: '8px',
      panelRadius: '18px',
      meterRadius: '6px',
      pillRadius: '9999px'
    }
  },
  pill: {
    id: 'pill',
    name: 'Cápsula (Pill Shape)',
    description: 'Botones y etiquetas completamente redondeados',
    shapes: {
      buttonRadius: '9999px',
      cardRadius: '12px',
      inputRadius: '9999px',
      badgeRadius: '9999px',
      panelRadius: '16px',
      meterRadius: '9999px',
      pillRadius: '9999px'
    }
  }
};

export const THEME_TYPOGRAPHY = {
  // Font Families
  displayFont: "'Teko', sans-serif",
  headingFont: "'Teko', sans-serif",
  hudFont: "'Rajdhani', sans-serif",
  labelFont: "'Rajdhani', sans-serif",
  bodyFont: "'Inter', sans-serif",
  monoFont: "'Consolas', 'Monaco', 'Courier New', monospace",

  // Weights
  weights: {
    regular: 400,
    medium: 500,
    semibold: 600,
    bold: 700,
    extrabold: 800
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

export const THEME_SHADOWS = {
  none: 'none',
  card: '0 2px 8px rgba(0, 0, 0, 0.25)',
  cardElevated: '0 8px 24px rgba(0, 0, 0, 0.5)',
  cardHover: '0 6px 18px rgba(0, 0, 0, 0.4)',
  button: '0 2px 6px rgba(0, 0, 0, 0.25)',
  buttonHover: '0 4px 12px rgba(0, 0, 0, 0.35)',
  modal: '0 20px 50px rgba(0, 0, 0, 0.85)',
  dropdown: '0 10px 30px rgba(0, 0, 0, 0.7)',
  insetSubtle: 'inset 0 1px 2px rgba(0, 0, 0, 0.4)'
};

export const THEME_TOKENS = {
  shapes: THEME_SHAPES,
  shapePresets: SHAPE_PRESETS,
  typography: THEME_TYPOGRAPHY,
  shadows: THEME_SHADOWS
};
