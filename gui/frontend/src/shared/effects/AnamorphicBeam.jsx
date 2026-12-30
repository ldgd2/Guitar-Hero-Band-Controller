import React from 'react';

export function AnamorphicBeam({ height = 3, opacity = 1 }) {
  return (
    <div
      className="ghl-flare"
      style={{
        height: `${height}px`,
        opacity
      }}
    />
  );
}
