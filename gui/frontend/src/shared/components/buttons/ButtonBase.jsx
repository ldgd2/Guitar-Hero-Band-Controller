import React, { useRef } from 'react';
import { animePresets } from '../../animations/animePresets';

export function ButtonBase({
  children,
  onClick,
  disabled = false,
  className = '',
  style = {},
  ...props
}) {
  const btnRef = useRef();

  const handleClick = (e) => {
    if (disabled) return;
    animePresets.elasticClick(btnRef.current);
    if (onClick) onClick(e);
  };

  return (
    <button
      ref={btnRef}
      disabled={disabled}
      onClick={handleClick}
      className={`ghl-btn-base ${className}`}
      style={{
        cursor: disabled ? 'not-allowed' : 'pointer',
        border: 'none',
        outline: 'none',
        fontFamily: "var(--font-btn, var(--font-label, 'Rajdhani', sans-serif))",
        borderRadius: 'var(--radius-btn, 6px)',
        ...style
      }}
      {...props}
    >
      {children}
    </button>
  );
}
