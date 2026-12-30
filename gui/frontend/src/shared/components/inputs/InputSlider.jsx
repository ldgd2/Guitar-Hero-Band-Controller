import React from 'react';
import { InputBase } from './InputBase';

export function InputSlider({
  label,
  value,
  min = 0,
  max = 100,
  step = 1,
  unit = '',
  onChange,
  helperText,
  style = {},
  ...props
}) {
  const displayValue = unit ? `${value} ${unit}` : `${value}`;

  return (
    <InputBase label={label} badge={displayValue} helperText={helperText} style={style}>
      <input
        type="range"
        min={min}
        max={max}
        step={step}
        value={value}
        onChange={(e) => onChange && onChange(Number(e.target.value))}
        style={{
          width: '100%',
          accentColor: '#ff7a33',
          cursor: 'pointer',
          height: '6px',
          background: '#19202e',
          borderRadius: '3px'
        }}
        {...props}
      />
    </InputBase>
  );
}
