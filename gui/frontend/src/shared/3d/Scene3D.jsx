import React, { useRef, useMemo } from 'react';
import { Canvas, useFrame } from '@react-three/fiber';
import { EffectComposer } from '@react-three/postprocessing';
import * as THREE from 'three';
import { BloomGlowEffect } from '../effects/BloomGlowEffect';

// Stage Concert Dust Motes / Sparkles floating in volumetric light
function StageAtmosphere() {
  const pointsRef = useRef();
  const particleCount = 100;

  const [positions, phases] = useMemo(() => {
    const pos = new Float32Array(particleCount * 3);
    const ph = new Float32Array(particleCount);
    for (let i = 0; i < particleCount; i++) {
      pos[i * 3] = (Math.random() - 0.5) * 16;
      pos[i * 3 + 1] = (Math.random() - 0.5) * 10;
      pos[i * 3 + 2] = (Math.random() - 0.5) * 6;
      ph[i] = Math.random() * Math.PI * 2;
    }
    return [pos, ph];
  }, []);

  useFrame(({ clock }) => {
    const t = clock.getElapsedTime();
    if (!pointsRef.current) return;
    const pos = pointsRef.current.geometry.attributes.position.array;

    for (let i = 0; i < particleCount; i++) {
      // Gentle drift upward like concert embers
      pos[i * 3 + 1] += 0.004;
      if (pos[i * 3 + 1] > 5) pos[i * 3 + 1] = -5;

      // Subtle horizontal sway
      pos[i * 3] += Math.sin(t * 0.4 + phases[i]) * 0.002;
    }
    pointsRef.current.geometry.attributes.position.needsUpdate = true;
  });

  return (
    <points ref={pointsRef}>
      <bufferGeometry>
        <bufferAttribute
          attach="attributes-position"
          args={[positions, 3]}
        />
      </bufferGeometry>
      <pointsMaterial
        size={0.07}
        color="#ffaa30"
        transparent
        opacity={0.65}
        blending={THREE.AdditiveBlending}
      />
    </points>
  );
}

// Sweeping Stage Spotlights
function StageSpotlights() {
  const light1 = useRef();
  const light2 = useRef();

  useFrame(({ clock }) => {
    const t = clock.getElapsedTime();
    if (light1.current) {
      light1.current.position.x = Math.sin(t * 0.5) * 3 + 2;
      light1.current.position.y = Math.cos(t * 0.3) * 1.5 + 3;
    }
    if (light2.current) {
      light2.current.position.x = -Math.cos(t * 0.4) * 3 - 2;
      light2.current.position.y = Math.sin(t * 0.35) * 1.5 + 2.5;
    }
  });

  return (
    <>
      {/* Warm Golden-Orange Rock Concert Spotlight */}
      <pointLight ref={light1} position={[3, 3, 2]} color="#ff7a18" intensity={4.5} distance={12} />
      {/* Vibrant Stage Backlight */}
      <pointLight ref={light2} position={[-3, 2, 1]} color="#c026d3" intensity={2.5} distance={10} />
    </>
  );
}

export function Scene3D() {
  return (
    <div style={{ position: 'fixed', top: 0, left: 0, width: '100vw', height: '100vh', pointerEvents: 'none', zIndex: 3 }}>
      <Canvas
        camera={{ position: [0, 0, 5], fov: 45 }}
        gl={{ powerPreference: 'high-performance', antialias: true, depth: false, stencil: false }}
      >
        <ambientLight intensity={0.35} />
        <StageSpotlights />
        <StageAtmosphere />

        <EffectComposer multisampling={0}>
          <BloomGlowEffect intensity={1.1} luminanceThreshold={0.25} />
        </EffectComposer>
      </Canvas>
    </div>
  );
}
