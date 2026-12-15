import React, {createContext, useContext, type ReactNode} from 'react';
import {defaultTheme, palettes, type ThemeId} from './colors';

const PaletteContext = createContext(palettes[defaultTheme]);

export function CmsThemeProvider({theme, children}: {theme: ThemeId; children: ReactNode}) {
  return <PaletteContext.Provider value={palettes[theme]}>{children}</PaletteContext.Provider>;
}

export function usePalette() {
  return useContext(PaletteContext);
}
