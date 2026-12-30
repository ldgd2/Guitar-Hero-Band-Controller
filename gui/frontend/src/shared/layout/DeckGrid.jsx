import React from 'react';

export function DeckGrid({ columns = 4, children, style = {}, ...props }) {
  return (
    <div
      className="deck-grid"
      style={{
        display: 'grid',
        gridTemplateColumns: `repeat(${columns}, 1fr)`,
        gap: '14px',
        flex: 1,
        ...style
      }}
      {...props}
    >
      {children}
    </div>
  );
}
