import React, { useRef, useMemo } from 'react';
import { useFrame } from '@react-three/fiber';
import * as THREE from 'three';

export function JellyMesh({ mousePos, glitchIntensity = 0.002 }) {
  const meshRef = useRef();

  // Create plane geometry with enough segments for smooth wave deformation
  const geom = useMemo(() => new THREE.PlaneGeometry(16, 10, 48, 32), []);

  useFrame(({ clock }) => {
    const t = clock.getElapsedTime();
    if (!meshRef.current) return;

    const posAttr = meshRef.current.geometry.attributes.position;
    const count = posAttr.count;

    const mx = mousePos.current.x * 6;
    const my = mousePos.current.y * 4;

    for (let i = 0; i < count; i++) {
      const x = posAttr.getX(i);
      const y = posAttr.getY(i);

      // Distance from cursor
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
