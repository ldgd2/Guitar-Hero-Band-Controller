import React from 'react';
import { Bloom } from '@react-three/postprocessing';

export function BloomGlowEffect({ intensity = 0.35, luminanceThreshold = 0.75 }) {
  return (
    <Bloom
      luminanceThreshold={luminanceThreshold}
      luminanceSmoothing={0.85}
      height={300}
      intensity={intensity}
    />
  );
}
