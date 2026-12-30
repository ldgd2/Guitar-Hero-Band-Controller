import React, { useRef } from 'react';
import { useFrame } from '@react-three/fiber';

export function ArtifactMesh({ glitchIntensity = 0.002 }) {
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
      {/* Inner glowing wireframe core */}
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
