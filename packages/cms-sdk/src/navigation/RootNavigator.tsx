import React, {useEffect, useState} from 'react';

import {
  StatusBar,
} from 'react-native';

import {
  DarkTheme,
  DefaultTheme,
  NavigationContainer,
} from '@react-navigation/native';

import {useCms} from '../debug/state';
import {usePalette} from '../theme/context';
import {useAuth} from '../hooks/useAuth';

import {AuthNavigator} from './AuthNavigator';
import VastCmsLogoAnimation from '../features/ce/components/VastCmsLogoAnimation';
import { VastConnectLogoAnimation } from '../features/ce/components/VastConnectLogoAnimation';

export function RootNavigator({
  brand,
  Main,
}: {
  Main: React.ComponentType<{brand: string}>;
  brand: string;
}) {
  const p = usePalette();

  const {session, restoreSession} = useAuth();

  const theme = useCms(state => state.theme);

  const [initializing, setInitializing] = useState(true);

  const dark =
    theme === 'midnightDark' ||
    theme === 'goldBlack';

  const base = dark ? DarkTheme : DefaultTheme;

  const navigationTheme = {
    ...base,

    colors: {
      ...base.colors,
      primary: p.accent,
      background: p.background,
      card: p.surface,
      text: p.text,
      border: p.border,
      notification: p.accent,
    },
  };

  useEffect(() => {
    let active = true;

    async function initialize() {
      try {
        await restoreSession();
      } finally {
        if (active) {
          setInitializing(false);
        }
      }
    }

    void initialize();

    return () => {
      active = false;
    };
  }, [restoreSession]);

  const [splashFinished, setSplashFinished] = useState(false);

  const Splash = brand === 'Vast CMS' ? VastCmsLogoAnimation : VastConnectLogoAnimation;
  if (initializing || !splashFinished) {
    return (
      <Splash
        visible
        size={100}
        speed={3}
        repeat={false}
        onFinish={() => setSplashFinished(true)}
      />
    );
  }

  return (
    <NavigationContainer theme={navigationTheme}>
      <StatusBar
        {...({backgroundColor: p.background} as any)}
        barStyle={dark ? 'light-content' : 'dark-content'}
      />

      {session ? (
        <Main
          key={session.role}
          brand={brand}
        />
      ) : (
        <AuthNavigator brand={brand} />
      )}
    </NavigationContainer>
  );
}
