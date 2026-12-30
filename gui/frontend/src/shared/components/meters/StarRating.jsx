import React from 'react';
import { IconStar } from '../icons/UiIcons';

export function StarRating({
  score = 101642,
  stars = 5,
  maxStars = 5,
  streak = 201,
  style = {}
}) {
  return (
    <div
      style={{
        display: 'flex',
        alignItems: 'center',
        gap: '12px',
        background: 'linear-gradient(180deg, #1f2533 0%, #11151e 100%)',
        border: '1px solid #3d4a63',
        borderRadius: '6px',
        padding: '6px 14px',
        boxShadow: '0 6px 16px rgba(0,0,0,0.7)',
        ...style
      }}
    >
      <div>
        <div style={{ fontSize: '10px', fontWeight: '800', color: '#ffaa40', letterSpacing: '1px' }}>
          RACHA: {streak}
        </div>
        <div style={{ fontFamily: "'Teko', sans-serif", fontSize: '24px', letterSpacing: '2px', color: '#ffffff', lineHeight: 1 }}>
          {score.toLocaleString()}
        </div>
      </div>

      {/* Stars */}
      <div style={{ display: 'flex', gap: '4px', alignItems: 'center' }}>
        {Array.from({ length: maxStars }).map((_, i) => (
          <IconStar
            key={i}
            size={16}
            fill={i < stars ? '#ffaa40' : 'none'}
            color={i < stars ? '#ffaa40' : '#334155'}
          />
        ))}
      </div>
    </div>
  );
}
