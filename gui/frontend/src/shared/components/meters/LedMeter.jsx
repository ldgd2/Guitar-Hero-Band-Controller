import React from 'react';
import { MeterBase } from './MeterBase';

export function LedMeter({
  label = '',
  value = 0, // 0.0 to 1.0
  peak = null,
  tickCount = 10,
  width = 95,
  height = 11,
  style = {},
  ...props
}) {
  const activeTicks = Math.round(Math.min(Math.max(value, 0), 1) * tickCount);

  const ticks = Array.from({ length: tickCount }).map((_, i) => {
    let colorClass = '';
    if (i < activeTicks) {
      if (i < tickCount * 0.5) colorClass = 'on-green';
      else if (i < tickCount * 0.7) colorClass = 'on-yellow';
      else if (i < tickCount * 0.9) colorClass = 'on-orange';
      else colorClass = 'on-red';
    }
    return <div key={i} className={`led-tick ${colorClass}`} style={{ borderRadius: 'var(--radius-meter, 1px)' }} />;
  });

  return (
    <MeterBase label={label} peak={peak} style={style} {...props}>
      <div
        className="led-bar"
        style={{
          width: `${width}px`,
          height: `${height}px`,
          display: 'flex',
          gap: '3px'
        }}
      >
        {ticks}
      </div>
    </MeterBase>
  );
}
