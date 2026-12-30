import React, { useRef, useMemo, useEffect } from 'react';
import { Canvas, useFrame } from '@react-three/fiber';
import { EffectComposer, Bloom, ChromaticAberration, Noise } from '@react-three/postprocessing';
import * as THREE from 'three';

// Jelly Grid Plane with real vertex wave deformation
function JellyGridMesh({ mousePos, glitchIntensity }) {
  const meshRef = useRef();

  // Create plane geometry with enough segments for smooth wave deformation
  const geom = useMemo(() => new THREE.PlaneGeometry(16, 10, 48, 32), []);

  useFrame(({ clock }) => {
    const t = clock.getElapsedTime();
    if (!meshRef.current) return;

    const posAttr = meshRef.current.geometry.attributes.position;
    const count = posAttr.count;

    // Jelly ripple formula
    const mx = (mousePos.current.x * 6);
    const my = (mousePos.current.y * 4);

    for (let i = 0; i < count; i++) {
      const x = posAttr.getX(i);
      const y = posAttr.getY(i);

      // Distance from mouse
      const dx = x - mx;
      const dy = y - my;
      const dist = Math.sqrt(dx * dx + dy * dy);

      // Wave ripple + mouse repellent jelly displacement
      const wave = Math.sin(dist * 2.2 - t * 3.5) * 0.12;
      const mouseDamp = Math.exp(-dist * 0.4) * (0.35 + glitchIntensity * 10);
      const z = wave + mouseDamp;

      posAttr.setZ(i, z);
    }
    posAttr.needsUpdate = true;
    meshRef.current.geometry.computeVertexNormals();
  });

  return (
    <mesh ref={meshRef} geometry={geom} position={[0, -0.2, -3]} rotation={[-0.2, 0, 0]}>
      <meshStandardMaterial
        color="#0c111a"
        emissive="#152132"
        emissiveIntensity={0.6}
        roughness={0.4}
        metalness={0.8}
        wireframe={true}
        wireframeLinewidth={1.5}
      />
    </mesh>
  );
}

// 3D Floating Guitar Hero Emblem / Shard with high specular glow
function FloatingArtifact({ glitchIntensity }) {
  const groupRef = useRef();

  useFrame(({ clock }) => {
    const t = clock.getElapsedTime();
    if (groupRef.current) {
      groupRef.current.rotation.x = Math.sin(t * 0.5) * 0.2;
      groupRef.current.rotation.y = t * 0.4;
      groupRef.current.position.y = 0.2 + Math.sin(t * 1.2) * 0.15;
    }
  });

  return (
    <group ref={groupRef} position={[3.2, 0.5, -1.8]}>
      {/* Outer crystalline shard */}
      <mesh>
        <octahedronGeometry args={[1.3, 0]} />
        <meshStandardMaterial
          color="#c74e18"
          emissive="#ff5511"
          emissiveIntensity={1.4 + glitchIntensity * 20}
          roughness={0.2}
          metalness={0.85}
        />
      </mesh>
      {/* Inner glowing core */}
      <mesh scale={0.6}>
        <dodecahedronGeometry args={[0.8, 0]} />
        <meshStandardMaterial
          color="#ffaa40"
          emissive="#ffd000"
          emissiveIntensity={3.0}
          wireframe={true}
        />
      </mesh>
      <pointLight color="#ff6611" intensity={5} distance={10} />
    </group>
  );
}

export function SceneWebGL({ glitchIntensity = 0.002 }) {
  const mousePos = useRef({ x: 0, y: 0 });

  useEffect(() => {
    const handleMouseMove = (e) => {
      // Normalized device coordinates (-1 to 1)
      mousePos.current.x = (e.clientX / window.innerWidth) * 2 - 1;
      mousePos.current.y = -(e.clientY / window.innerHeight) * 2 + 1;
    };
    window.addEventListener('mousemove', handleMouseMove);
    return () => window.removeEventListener('mousemove', handleMouseMove);
  }, []);

  return (
    <div style={{ position: 'fixed', top: 0, left: 0, width: '100vw', height: '100vh', pointerEvents: 'none', zIndex: 0 }}>
      <Canvas
        camera={{ position: [0, 0, 4.5], fov: 50 }}
        gl={{ powerPreference: 'high-performance', antialias: false, depth: true, stencil: false }}
      >
        <ambientLight intensity={0.5} />
        <directionalLight position={[5, 5, 4]} intensity={1.5} color="#ffffff" />
        <pointLight position={[-4, 2, 2]} color="#00e5ff" intensity={3} distance={8} />

        <JellyGridMesh mousePos={mousePos} glitchIntensity={glitchIntensity} />
        <FloatingArtifact glitchIntensity={glitchIntensity} />

        {/* Real GPU Postprocessing: Bloom, Chromatic Aberration & Lens Film Noise */}
        <EffectComposer multisampling={0}>
          <Bloom
            luminanceThreshold={0.25}
            luminanceSmoothing={0.85}
            height={300}
            intensity={1.5}
          />
          <ChromaticAberration
            offset={new THREE.Vector2(glitchIntensity, glitchIntensity)}
            radialModulation={true}
            modulationOffset={0.25}
          />
          <Noise opacity={0.02} />
        </EffectComposer>
      </Canvas>
    </div>
  );
}
