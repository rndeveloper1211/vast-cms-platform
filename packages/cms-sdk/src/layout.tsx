import React, {createContext, useContext, type ReactNode} from 'react';
import {useWindowDimensions} from 'react-native';
import {useSafeAreaInsets} from 'react-native-safe-area-context';

export const maxContentWidth = 880;

function useWindowLayout() {
  const {width: windowWidth, height, fontScale} = useWindowDimensions();
  const insets = useSafeAreaInsets();
  const width = Math.max(0, windowWidth - insets.left - insets.right);
  return {
    width,
    height,
    compact: width < 380 || fontScale >= 1.35,
    short: height < 600,
    wide: width >= 720 && fontScale < 1.35,
    gutter: Math.round(Math.min(32, Math.max(12, width * 0.045))),
    gap: width >= 720 ? 18 : 12,
  };
}

const LayoutContext = createContext<ReturnType<typeof useWindowLayout> | null>(null);

export function LayoutProvider({children}: {children: ReactNode}) {
  const layout = useWindowLayout();
  return <LayoutContext.Provider value={layout}>{children}</LayoutContext.Provider>;
}

export function useLayout() {
  const layout = useContext(LayoutContext);
  if (!layout) {
    throw new Error('useLayout requires LayoutProvider.');
  }
  return layout;
}
