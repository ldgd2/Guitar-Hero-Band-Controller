import { COLOR_PALETTE, GRADIENTS } from './colors';
import { SHAPES, SHAPE_PRESETS } from './shapes';
import { FIGURES } from './figures';
import { FONTS } from './fonts';
import { SHADOWS } from './shadows';

/**
 * MASTER THEME CENTRALIZER
 * Every visual artifact, component, and view inherits its design tokens,
 * variants, and shapes directly from this contract.
 */
export const theme = {
  colors: COLOR_PALETTE,
  gradients: GRADIENTS,
  shapes: SHAPES,
  shapePresets: SHAPE_PRESETS,
  figures: FIGURES,
  fonts: FONTS,
  shadows: SHADOWS,

  // Component: Buttons
  buttons: {
    fontFamily: FONTS.buttonFont,
    borderRadius: SHAPES.buttonRadius,
    borderWidth: SHAPES.buttonBorderWidth,
    fontWeight: FONTS.weights.bold,
    letterSpacing: FONTS.tracking.wide,
    textTransform: 'uppercase',

    sizes: {
      sm: { height: SHAPES.buttonHeight.sm, padding: SHAPES.buttonPadding.sm, fontSize: FONTS.sizes.sm },
      md: { height: SHAPES.buttonHeight.md, padding: SHAPES.buttonPadding.md, fontSize: FONTS.sizes.md },
      lg: { height: SHAPES.buttonHeight.lg, padding: SHAPES.buttonPadding.lg, fontSize: FONTS.sizes.base }
    },

    // Standard Flat/Elevated Variants
    variants: {
      primary: {
        background: 'var(--accent-primary, #ff9f1c)',
        color: 'var(--text-inverse, #080a0f)',
        border: 'none',
        boxShadow: SHADOWS.button
      },
      glow: {
        background: 'var(--accent-primary, #ff9f1c)',
        color: 'var(--text-inverse, #080a0f)',
        border: 'none',
        boxShadow: SHADOWS.button,
        fontWeight: FONTS.weights.extrabold
      },
      secondary: {
        background: 'var(--bg-elevated, #242a36)',
        color: 'var(--text-primary, #f0f2f5)',
        border: '1px solid var(--border-subtle, #1e2430)',
        boxShadow: SHADOWS.none
      },
      outline: {
        background: 'transparent',
        color: 'var(--accent-primary, #ff9f1c)',
        border: '1px solid var(--accent-primary, #ff9f1c)',
        boxShadow: SHADOWS.none
      },
      ghost: {
        background: 'transparent',
        color: 'var(--text-secondary, #9aa3b2)',
        border: '1px solid transparent',
        boxShadow: SHADOWS.none
      },
      success: {
        background: 'var(--color-green, #2ecc71)',
        color: 'var(--text-inverse, #080a0f)',
        border: 'none',
        boxShadow: SHADOWS.button
      },
      danger: {
        background: 'var(--color-red, #e74c3c)',
        color: '#ffffff',
        border: 'none',
        boxShadow: SHADOWS.button
      }
    },

    // 3D Beveled Rock / Studio Variants
    variants3D: {
      rust: {
        background: GRADIENTS.button3D.rust.background,
        border: GRADIENTS.button3D.rust.border,
        borderTop: GRADIENTS.button3D.rust.borderTop,
        boxShadow: SHADOWS.button,
        color: GRADIENTS.button3D.rust.color
      },
      emerald: {
        background: GRADIENTS.button3D.emerald.background,
        border: GRADIENTS.button3D.emerald.border,
        borderTop: GRADIENTS.button3D.emerald.borderTop,
        boxShadow: SHADOWS.button,
        color: GRADIENTS.button3D.emerald.color
      },
      slate: {
        background: GRADIENTS.button3D.slate.background,
        border: GRADIENTS.button3D.slate.border,
        borderTop: GRADIENTS.button3D.slate.borderTop,
        boxShadow: SHADOWS.button,
        color: GRADIENTS.button3D.slate.color
      }
    }
  },

  // Component: Cards
  cards: {
    borderRadius: SHAPES.cardRadius,
    borderWidth: SHAPES.cardBorderWidth,
    titleFont: FONTS.cardTitleFont,
    bodyFont: FONTS.inputFont,

    variants: {
      default: {
        background: 'var(--bg-card, #181c24)',
        border: 'var(--border-width-card, 1px) solid var(--border-subtle, #1e2430)',
        boxShadow: SHADOWS.card
      },
      elevated: {
        background: 'var(--bg-elevated, #242a36)',
        border: 'var(--border-width-card, 1px) solid var(--border-strong, #2a3342)',
        boxShadow: SHADOWS.cardElevated
      },
      glass: {
        background: 'var(--bg-card, rgba(24, 28, 36, 0.8))',
        backdropFilter: 'blur(12px)',
        WebkitBackdropFilter: 'blur(12px)',
        border: 'var(--border-width-card, 1px) solid var(--border-subtle, #1e2430)',
        boxShadow: SHADOWS.card
      },
      highlight: {
        background: 'var(--bg-card, #181c24)',
        border: 'var(--border-width-card, 1px) solid var(--accent-primary, #ff9f1c)',
        boxShadow: SHADOWS.card
      }
    }
  },

  // Component: Inputs
  inputs: {
    fontFamily: FONTS.inputFont,
    borderRadius: SHAPES.inputRadius,
    height: SHAPES.inputHeight,
    padding: SHAPES.inputPadding,
    background: 'var(--bg-input, #0e1117)',
    borderDefault: '1px solid var(--border-subtle, #1e2430)',
    borderFocus: '1px solid var(--accent-primary, #ff9f1c)',
    borderError: '1px solid var(--color-red, #e74c3c)',
    color: 'var(--text-primary, #f0f2f5)',
    toggle: {
      track: FIGURES.toggle.track,
      knob: FIGURES.toggle.knob
    }
  },

  // Component: Badges
  badges: {
    fontFamily: FONTS.buttonFont,
    borderRadius: SHAPES.badgeRadius,
    fontWeight: FONTS.weights.bold,
    letterSpacing: FONTS.tracking.wide,
    textTransform: 'uppercase',

    sizes: {
      sm: { padding: SHAPES.badgePadding.sm, fontSize: FONTS.sizes.xs },
      md: { padding: SHAPES.badgePadding.md, fontSize: FONTS.sizes.sm }
    },

    variants: {
      primary: {
        background: 'var(--accent-dim, rgba(255, 159, 28, 0.12))',
        color: 'var(--accent-primary, #ff9f1c)',
        border: '1px solid var(--accent-primary, #ff9f1c)'
      },
      success: {
        background: 'rgba(46, 204, 113, 0.15)',
        color: 'var(--color-green, #2ecc71)',
        border: '1px solid var(--color-green, #2ecc71)'
      },
      warning: {
        background: 'rgba(241, 196, 15, 0.15)',
        color: 'var(--color-yellow, #f1c40f)',
        border: '1px solid var(--color-yellow, #f1c40f)'
      },
      danger: {
        background: 'rgba(231, 76, 60, 0.15)',
        color: 'var(--color-red, #e74c3c)',
        border: '1px solid var(--color-red, #e74c3c)'
      },
      purple: {
        background: 'rgba(155, 89, 182, 0.15)',
        color: '#9b59b6',
        border: '1px solid #9b59b6'
      },
      outline: {
        background: 'transparent',
        color: 'var(--text-secondary, #9aa3b2)',
        border: '1px solid var(--border-subtle, #1e2430)'
      },
      ghost: {
        background: 'var(--bg-elevated, #242a36)',
        color: 'var(--text-secondary, #9aa3b2)',
        border: '1px solid transparent'
      }
    }
  },

  // Component: Meters
  meters: {
    bar: {
      borderRadius: SHAPES.meterRadius,
      background: 'var(--bg-elevated, #242a36)'
    },
    ledTick: FIGURES.ledTick
  }
};
