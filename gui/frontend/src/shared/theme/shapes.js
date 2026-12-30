/**
 * Shapes & Geometry Token Module
 * Centralizes all dimensions, border radii, border widths, and geometric shape presets.
 * Changing any property here immediately updates the form factor of all components.
 */

export const SHAPES = {
  // Border Radii (Esquinas y curvatura)
  buttonRadius: 'var(--radius-btn, 6px)',
  cardRadius: 'var(--radius-card, 8px)',
  inputRadius: 'var(--radius-input, 6px)',
  badgeRadius: 'var(--radius-badge, 4px)',
  panelRadius: 'var(--radius-panel, 10px)',
  meterRadius: 'var(--radius-meter, 3px)',
  pillRadius: 'var(--radius-pill, 9999px)',
  circleRadius: '50%',

  // Borders & Strokes
  borderWidth: 'var(--border-width, 1px)',
  buttonBorderWidth: 'var(--border-width-btn, 1px)',
  cardBorderWidth: 'var(--border-width-card, 1px)',
  focusRingWidth: '2px',

  // Heights & Paddings
  buttonHeight: {
    sm: '28px',
    md: '36px',
    lg: '46px'
  },
  buttonPadding: {
    sm: '5px 12px',
    md: '9px 16px',
    lg: '12px 22px'
  },
  inputHeight: '38px',
  inputPadding: '0 12px',
  cardPadding: {
    sm: '12px',
    md: '16px',
    lg: '24px'
  },
  badgePadding: {
    sm: '2px 6px',
    md: '3px 8px'
  }
};

/**
 * Shape presets allowing global switching of component geometry.
 */
export const SHAPE_PRESETS = {
  modern: {
    id: 'modern',
    name: 'Moderno (Estándar)',
    description: 'Bordes equilibrados de 6px a 8px con proporción limpia',
    values: {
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
    description: 'Esquinas rectas de 2px estilo rack de consola de estudio',
    values: {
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
    description: 'Esquinas redondeadas y orgánicas de 12px a 16px',
    values: {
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
    description: 'Botones, etiquetas y campos con bordes completamente circulares',
    values: {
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
