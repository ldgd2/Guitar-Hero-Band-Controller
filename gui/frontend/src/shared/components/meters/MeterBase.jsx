import React from 'react';

export function MeterBase({
  label = '',
  peak = null,
  children,
  style = {},
  ...props
}) {
  return (
    <div
      style={{
        display: 'flex',
        alignItems: 'center',
        justifyContent: 'space-between',
        ...style
      }}
      {...props}
    >
      {label && (
        <span style={{ fontSize: '12px', fontWeight: '600', color: '#cbd5e1' }}>
          {label}
        </span>
      )}

      <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
        {children}
        {peak !== null && (
          <span style={{ fontSize: '11px', color: '#94a3b8', width: '28px', textAlign: 'right' }}>
            {peak}
          </span>
        )}
      </div>
    </div>
  );
}
