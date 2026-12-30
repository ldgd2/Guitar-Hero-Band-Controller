import { useEffect, useRef, useCallback } from 'react';
import { animate, stagger, set } from 'animejs';

/**
 * Hook for anime.js v4 page transition animations
 */
export function usePageTransition(containerRef, deps = []) {
  useEffect(() => {
    if (!containerRef.current) return;
    
    animate(containerRef.current, {
      opacity: [0, 1],
      translateY: [20, 0],
      duration: 500,
      ease: 'outCubic'
    });
  }, deps);
}

/**
 * Staggered reveal for child elements
 */
export function useStaggerReveal(containerRef, selector = '.stagger-item', deps = []) {
  useEffect(() => {
    if (!containerRef.current) return;
    
    const targets = containerRef.current.querySelectorAll(selector);
    if (!targets.length) return;

    set(targets, { opacity: 0, translateY: 24, scale: 0.97 });

    animate(targets, {
      opacity: [0, 1],
      translateY: [24, 0],
      scale: [0.97, 1],
      delay: stagger(80, { start: 100 }),
      duration: 500,
      ease: 'outCubic'
    });
  }, deps);
}

/**
 * Slide transition between wizard steps
 */
export function useStepTransition(containerRef, step, direction = 'forward') {
  useEffect(() => {
    if (!containerRef.current) return;
    
    const xFrom = direction === 'forward' ? 60 : -60;
    
    set(containerRef.current, { opacity: 0, translateX: xFrom });

    animate(containerRef.current, {
      opacity: [0, 1],
      translateX: [xFrom, 0],
      duration: 400,
      ease: 'outCubic'
    });
  }, [step]);
}

/**
 * Card hover magnetic effect
 */
export function useCardHover() {
  const handleMouseEnter = useCallback((e) => {
    animate(e.currentTarget, {
      translateY: -4,
      scale: 1.02,
      duration: 250,
      ease: 'outCubic'
    });
  }, []);

  const handleMouseLeave = useCallback((e) => {
    animate(e.currentTarget, {
      translateY: 0,
      scale: 1,
      duration: 300,
      ease: 'outCubic'
    });
  }, []);

  return { onMouseEnter: handleMouseEnter, onMouseLeave: handleMouseLeave };
}

/**
 * Fade out and remove
 */
export function animateOut(element) {
  return animate(element, {
    opacity: 0,
    translateY: -10,
    duration: 300,
    ease: 'inCubic'
  });
}

/**
 * Shake for errors
 */
export function animateShake(element) {
  return animate(element, {
    translateX: [-8, 8, -6, 6, -3, 3, 0],
    duration: 500,
    ease: 'inOutSine'
  });
}
