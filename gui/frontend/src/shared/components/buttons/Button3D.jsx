import React from 'react';
import { ButtonBase } from './ButtonBase';
import { theme } from '../../theme';
import { useTheme } from '../../theme/ThemeContext';

/**
 * Button3D component
 * Inherits all dimensions, 3D gradients, borders, font, and shapes from the centralized theme.
 */
export function Button3D({
  children,
  variant = 'rust', // 'rust' | 'emerald' | 'slate'
  style = {},
  ...props
}) {
  const { theme: activeTheme } = useTheme();
  const themeRef = activeTheme || theme;
  const btnConfig = themeRef.buttons;
  const variantStyle = btnConfig.variants3D[variant] || btnConfig.variants3D.rust;

  return (
    <ButtonBase
      style={{
        padding: '10px 24px',
        color: variantStyle.color,
        fontFamily: btnConfig.fontFamily,
        fontSize: '15px',
        fontWeight: btnConfig.fontWeight,
        letterSpacing: btnConfig.letterSpacing,
        borderRadius: btnConfig.borderRadius,
        transition: 'filter 0.15s ease, transform 0.1s ease',
        background: variantStyle.background,
        border: variantStyle.border,
        borderTop: variantStyle.borderTop,
        boxShadow: variantStyle.boxShadow,
        ...style
      }}
      {...props}
    >
      {children}
    </ButtonBase>
  );
}
