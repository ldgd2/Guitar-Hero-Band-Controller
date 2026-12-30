import React from 'react';

export function TwoColumnStage({ left, right, style = {}, ...props }) {
  return (
    <div
      className="stage-container"
      style={{
        display: 'flex',
        flex: 1,
        gap: '32px',
        minHeight: 0,
        position: 'relative',
        ...style
      }}
      {...props}
    >
      {left}
      <section style={{ flex: 1, display: 'flex', flexDirection: 'column', minHeight: 0, position: 'relative' }}>
        {right}
      </section>
    </div>
  );
}
