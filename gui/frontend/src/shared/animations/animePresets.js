import { animate, stagger, set } from 'animejs';

/**
 * Reusable anime.js v4 animation presets
 */
export const animePresets = {
  /** Elastic click feedback */
  elasticClick(target) {
    if (!target) return;
    animate(target, {
      scale: [1, 0.95, 1.02, 1],
      duration: 300,
      ease: 'outCubic'
    });
  },

  /** Bounce in */
  bounceIn(target) {
    if (!target) return;
    return animate(target, {
      scale: [0.8, 1.05, 1],
      opacity: [0, 1],
      duration: 400,
      ease: 'outCubic'
    }).then;
  },

  /** Slide in from direction */
  slideIn(target, direction = 'right', duration = 400) {
    if (!target) return;
    const from = direction === 'right' ? 40 : direction === 'left' ? -40 : direction === 'up' ? -30 : 30;
    const prop = direction === 'right' || direction === 'left' ? 'translateX' : 'translateY';
    return animate(target, {
      [prop]: [from, 0],
      opacity: [0, 1],
      duration,
      ease: 'outCubic'
    });
  },

  /** Fade out */
  fadeOut(target, duration = 250) {
    if (!target) return;
    return animate(target, {
      opacity: 0,
      translateY: -8,
      duration,
      ease: 'inCubic'
    });
  },

  /** Pulse glow */
  pulseGlow(target) {
    if (!target) return;
    return animate(target, {
      boxShadow: [
        '0 0 0 0 rgba(255,159,28,0)',
        '0 0 16px 4px rgba(255,159,28,0.3)',
        '0 0 0 0 rgba(255,159,28,0)'
      ],
      duration: 1500,
      ease: 'inOutSine'
    });
  },

  /** Shake for errors */
  shake(target) {
    if (!target) return;
    return animate(target, {
      translateX: [-6, 6, -4, 4, -2, 2, 0],
      duration: 400,
      ease: 'inOutSine'
    });
  },

  /** Stagger children */
  staggerIn(targets, delayVal = 60) {
    if (!targets) return;
    set(targets, { opacity: 0, translateY: 16 });
    return animate(targets, {
      opacity: [0, 1],
      translateY: [16, 0],
      delay: stagger(delayVal, { start: 50 }),
      duration: 400,
      ease: 'outCubic'
    });
  }
};
