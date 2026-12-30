import React from 'react';
import { ChromaticAberration } from '@react-three/postprocessing';
import * as THREE from 'three';

export function ChromaticAberrationEffect({ intensity = 0.002, radial = true }) {
  const offset = new THREE.Vector2(intensity, intensity);
  return (
    <ChromaticAberration
      offset={offset}
      radialModulation={radial}
      modulationOffset={0.25}
    />
  );
}
