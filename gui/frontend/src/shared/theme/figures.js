/**
 * Figures & Hardware Geometries Module
 * Defines visual elements, indicators, fret gems, hardware bolts, and tick geometry.
 */

export const FIGURES = {
  // Fret Buttons & Gems (Guitar Hero visual identity)
  fretGem: {
    width: '12px',
    height: '12px',
    borderRadius: '50%',
    border: '1px solid #ffffff',
    display: 'inline-block',
    flexShrink: 0
  },

  // Rack Mount Bolts / Screws (Hardware Chassis)
  screwBolt: {
    width: '10px',
    height: '10px',
    borderRadius: '50%',
    background: '#475569',
    boxShadow: 'inset 0 1px 2px #000000, 0 1px 1px rgba(255, 255, 255, 0.2)',
    flexShrink: 0
  },

  // Status Dots & Lamps
  statusDot: {
    sizes: {
      sm: '6px',
      md: '8px',
      lg: '10px'
    },
    borderRadius: '50%'
  },

  // LED Audio / Signal Meter Ticks
  ledTick: {
    width: '8px',
    height: '12px',
    borderRadius: 'var(--radius-meter, 1px)',
    backgroundInactive: '#202633'
  },

  // Toggle Switches (Shape of Track & Knob)
  toggle: {
    track: {
      width: '42px',
      height: '22px',
      borderRadius: 'var(--radius-pill, 9999px)'
    },
    knob: {
      width: '16px',
      height: '16px',
      borderRadius: '50%',
      top: '2px',
      leftInactive: '3px',
      leftActive: '22px'
    }
  },

  // Strike Bar across Guitar Highway
  strikeLine: {
    height: '3px',
    width: '100%',
    background: 'linear-gradient(90deg, transparent, var(--accent-primary, #ffaa40), #ffffff, var(--accent-primary, #ffaa40), transparent)'
  }
};
