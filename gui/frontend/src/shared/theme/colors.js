/**
 * Colors Token Module
 * Defines all base color palettes, dark surfaces, accents, gradients, and semantic status colors.
 */

export const COLOR_PALETTE = {
  // Dark surfaces & backgrounds
  deep: '#0c0e12',
  surface: '#12151b',
  card: '#181c24',
  cardHover: '#1e232e',
  elevated: '#242a36',
  input: '#0e1117',

  // Borders
  borderSubtle: '#1e2430',
  borderStrong: '#2a3342',

  // Text hierarchy
  textPrimary: '#f0f2f5',
  textSecondary: '#9aa3b2',
  textMuted: '#5a6476',
  textInverse: '#080a0f',

  // Semantic Status
  success: '#2ecc71',
  danger: '#e74c3c',
  warning: '#f1c40f',
  info: '#38bdf8',

  // Stage & Fret Accents
  amber: '#ff9f1c',
  amberHover: '#ffb040',
  amberGlow: 'rgba(255, 159, 28, 0.12)',
  amberDim: 'rgba(255, 159, 28, 0.08)',

  cyan: '#38bdf8',
  cyanHover: '#7dd3fc',
  cyanGlow: 'rgba(56, 189, 248, 0.12)',
  cyanDim: 'rgba(56, 189, 248, 0.08)',

  crimson: '#e11d48',
  crimsonHover: '#f43f5e',
  crimsonGlow: 'rgba(225, 29, 72, 0.12)',
  crimsonDim: 'rgba(225, 29, 72, 0.08)',

  emerald: '#10b981',
  emeraldHover: '#34d399',
  emeraldGlow: 'rgba(16, 185, 129, 0.12)',
  emeraldDim: 'rgba(16, 185, 129, 0.08)'
};

/**
 * Gradients for 3D buttons, chassis, and stage hardware.
 * Centralized here so components do not hardcode gradient strings.
 */
export const GRADIENTS = {
  button3D: {
    rust: {
      background: 'linear-gradient(180deg, #c74e18 0%, #9b350e 50%, #732205 100%)',
      border: '1px solid #ff7a33',
      borderTop: '1px solid #ffaa66',
      color: '#ffffff'
    },
    emerald: {
      background: 'linear-gradient(180deg, #10b981 0%, #059669 50%, #047857 100%)',
      border: '1px solid #34d399',
      borderTop: '1px solid #6ee7b7',
      color: '#ffffff'
    },
    slate: {
      background: 'linear-gradient(180deg, #334155 0%, #1e293b 100%)',
      border: '1px solid #475569',
      borderTop: '1px solid #64748b',
      color: '#ffffff'
    }
  },
  metalBeam: {
    background: 'linear-gradient(180deg, #333a48 0%, #1c212b 45%, #12151b 100%)',
    border: '1px solid #3b4556',
    borderBottom: '2px solid #56647e'
  },
  mixerChassis: {
    background: 'linear-gradient(180deg, #161b24 0%, #0d1117 60%, #080a0f 100%)',
    border: '2px solid #2d384c'
  },
  deckHeader: {
    background: 'linear-gradient(180deg, #303746 0%, #1e2430 100%)',
    borderBottom: '1px solid #455066'
  },
  subslabActive: {
    background: 'linear-gradient(135deg, #2b1307 0%, #db5418 50%, #8f2603 100%)',
    border: '2px solid #ffaa40',
    borderTop: '2px solid #ffffff'
  },
  subslabInactive: {
    background: 'linear-gradient(180deg, #18202d 0%, #0d121b 100%)',
    border: '1px solid #2a3547',
    borderTop: '1px solid #3d4f6d'
  }
};
