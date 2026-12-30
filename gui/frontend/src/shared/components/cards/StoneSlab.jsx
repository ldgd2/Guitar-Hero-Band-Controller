import React from 'react';
import { CardBase } from './CardBase';
import { IconPlay } from '../icons/UiIcons';

export function StoneSlab({
  label,
  subLabel = '',
  isActive = false,
  onClick,
  showArrow = true,
  style = {},
  ...props
}) {
  return (
    <CardBase
      onClick={onClick}
      className={isActive ? 'slab-active-rust' : ''}
      style={{
        height: '52px',
        display: 'flex',
        alignItems: 'center',
        justifyContent: 'space-between',
        padding: '0 20px',
        cursor: 'pointer',
        transition: 'all 0.15s cubic-bezier(0.2, 0.8, 0.2, 1)',
        fontSize: '16px',
        fontWeight: '800',
        letterSpacing: '1.2px',
        color: isActive ? '#ffffff' : '#94a3b8',
        ...style
      }}
      {...props}
    >
      <div>
        <span>{label}</span>
        {subLabel && (
          <span style={{ fontSize: '11px', color: isActive ? '#ffba88' : '#64748b', marginLeft: '8px' }}>
            {subLabel}
          </span>
        )}
      </div>
      {showArrow && (
        <IconPlay size={10} color="#ffffff" style={{ opacity: isActive ? 1 : 0.4 }} />
      )}
    </CardBase>
  );
}
