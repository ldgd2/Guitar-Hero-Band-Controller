import React, { createContext, useContext, useState, useEffect, useMemo } from 'react';
import { theme as masterTheme } from './theme';
import { THEMES, compileThemeVariables } from './themes';
import { SHAPES, SHAPE_PRESETS } from './shapes';
import { FONTS } from './fonts';
import { FIGURES } from './figures';
import { SHADOWS } from './shadows';
import { COLOR_PALETTE } from './colors';

const ThemeContext = createContext({
  themeId: 'cyber-stage',
  theme: masterTheme,
  setThemeId: () => {},
  availableThemes: [],
  shapePreset: 'modern',
  setShapePreset: () => {},
  availableShapePresets: [],
  shapes: SHAPES,
  figures: FIGURES,
  fonts: FONTS,
  shadows: SHADOWS,
  colors: COLOR_PALETTE
});

export function ThemeProvider({ children }) {
  // Theme Color State
  const [themeId, setThemeIdState] = useState(() => {
    try {
      const saved = localStorage.getItem('gh_theme_id');
      if (saved && THEMES[saved]) return saved;
    } catch {
      // Ignore
    }
    return 'cyber-stage';
  });

  // Shape / Figure Preset State (Control total de esquinas, bordes y formas de botones y tarjetas)
  const [shapePreset, setShapePresetState] = useState(() => {
    try {
      const saved = localStorage.getItem('gh_shape_preset');
      if (saved && SHAPE_PRESETS[saved]) return saved;
    } catch {
      // Ignore
    }
    return 'modern';
  });

  const currentThemePreset = THEMES[themeId] || THEMES['cyber-stage'];

  const currentShapes = useMemo(() => {
    const preset = SHAPE_PRESETS[shapePreset];
    const vals = preset?.values || preset?.shapes || {};
    return { ...SHAPES, ...vals };
  }, [shapePreset]);

  // Master theme object with live active preset values
  const activeTheme = useMemo(() => {
    return {
      ...masterTheme,
      activeThemePreset: currentThemePreset,
      shapes: currentShapes,
      shapePreset
    };
  }, [currentThemePreset, currentShapes, shapePreset]);

  const setThemeId = (newId) => {
    if (THEMES[newId]) {
      setThemeIdState(newId);
      try {
        localStorage.setItem('gh_theme_id', newId);
      } catch {
        // Ignore
      }
    }
  };

  const setShapePreset = (newPresetId) => {
    if (SHAPE_PRESETS[newPresetId]) {
      setShapePresetState(newPresetId);
      try {
        localStorage.setItem('gh_shape_preset', newPresetId);
      } catch {
        // Ignore
      }
    }
  };

  // Compile and inject all CSS variables to root element whenever theme or shapes change
  useEffect(() => {
    const root = document.documentElement;
    root.setAttribute('data-theme', themeId);
    root.setAttribute('data-shape-preset', shapePreset);

    const compiledVars = compileThemeVariables(currentThemePreset, currentShapes, FONTS.families);
    Object.entries(compiledVars).forEach(([prop, val]) => {
      root.style.setProperty(prop, val);
    });
  }, [themeId, shapePreset, currentThemePreset, currentShapes]);

  return (
    <ThemeContext.Provider
      value={{
        themeId,
        theme: activeTheme,
        setThemeId,
        availableThemes: Object.values(THEMES),
        shapePreset,
        setShapePreset,
        availableShapePresets: Object.values(SHAPE_PRESETS),
        shapes: currentShapes,
        figures: FIGURES,
        fonts: FONTS,
        shadows: SHADOWS,
        colors: COLOR_PALETTE
      }}
    >
      {children}
    </ThemeContext.Provider>
  );
}

export function useTheme() {
  return useContext(ThemeContext);
}
