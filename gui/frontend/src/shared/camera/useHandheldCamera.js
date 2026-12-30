import { useRef, useEffect, useState, useCallback } from 'react';
import { animate } from 'animejs';

export const STATIONS = {
  firmware: {
    id: 'firmware',
    label: 'INSTRUMENTO',
    fretColor: '#2ed573',
    pos: { x: 0, y: 0, z: 0 },
    rot: { x: 0, y: 0, z: 0 }
  },
  calibration: {
    id: 'calibration',
    label: 'CALIBRACIÓN',
    fretColor: '#ff4757',
    pos: { x: 960, y: 0, z: -20 },
    rot: { x: 1.5, y: -8, z: 0 }
  },
  visualizer: {
    id: 'visualizer',
    label: 'PROBAR CONTROL',
    fretColor: '#ffa502',
    pos: { x: 0, y: 650, z: 40 },
    rot: { x: 16, y: 0, z: 0 }
  },
  toolchain: {
    id: 'toolchain',
    label: 'COMPONENTES',
    fretColor: '#1e90ff',
    pos: { x: -960, y: 0, z: -20 },
    rot: { x: 1.5, y: 8, z: 0 }
  },
  settings: {
    id: 'settings',
    label: 'OPCIONES',
    fretColor: '#ff7f50',
    pos: { x: 750, y: 520, z: 30 },
    rot: { x: 8, y: -6, z: 0 }
  }
};

export function useHandheldCamera(activeView = 'firmware') {
  const [cameraTransform, setCameraTransform] = useState('');
  const [isTravelling, setIsTravelling] = useState(false);

  // Animated camera coordinate targets
  const animTarget = useRef({ ...STATIONS[activeView]?.pos, ...STATIONS[activeView]?.rot });
  const animHandle = useRef(null);

  // Physical 3D camera travel when switching options
  useEffect(() => {
    const target = STATIONS[activeView] || STATIONS.firmware;

    if (animHandle.current && animHandle.current.pause) {
      animHandle.current.pause();
    }

    setIsTravelling(true);

    // Camera travels in 3D across space to the target station
    animHandle.current = animate(animTarget.current, {
      x: target.pos.x,
      y: target.pos.y,
      z: target.pos.z,
      rotX: target.rot.x,
      rotY: target.rot.y,
      rotZ: target.rot.z,
      duration: 620,
      ease: 'cubicBezier(0.22, 0.95, 0.28, 1.0)',
      onComplete: () => {
        setIsTravelling(false);
      }
    });
  }, [activeView]);

  // Stable 60FPS loop: pure camera position in 3D world, no mouse tracking
  useEffect(() => {
    let rafId;

    const updateCamera = () => {
      const curX = animTarget.current.x;
      const curY = animTarget.current.y;
      const curZ = animTarget.current.z;

      const curRotX = animTarget.current.rotX;
      const curRotY = animTarget.current.rotY;
      const curRotZ = animTarget.current.rotZ;

      // Inverse transform for camera travel in 3D scene
      const transform = `
        translateZ(${-curZ}px)
        rotateX(${-curRotX}deg)
        rotateY(${-curRotY}deg)
        rotateZ(${-curRotZ}deg)
        translateX(${-curX}px)
        translateY(${-curY}px)
      `.replace(/\s+/g, ' ').trim();

      setCameraTransform(transform);
      rafId = requestAnimationFrame(updateCamera);
    };

    rafId = requestAnimationFrame(updateCamera);
    return () => cancelAnimationFrame(rafId);
  }, []);

  const triggerKick = useCallback((intensity = 0.5) => {
    if (animHandle.current && animHandle.current.pause) animHandle.current.pause();
    const curZ = animTarget.current.z;
    animate(animTarget.current, {
      z: [curZ - 10 * intensity, curZ],
      duration: 220,
      ease: 'outQuad'
    });
  }, []);

  return {
    cameraTransform,
    isTravelling,
    triggerKick,
    stations: STATIONS,
    currentStation: STATIONS[activeView] || STATIONS.firmware
  };
}
