import React, {useEffect} from 'react';
import {StatusBar} from 'react-native';
import {DarkTheme, DefaultTheme, NavigationContainer} from '@react-navigation/native';
import {checkAndroidCurrentVersion} from '../api/client';
import {useCms} from '../debug/state';
import {usePalette} from '../theme/context';
import {AuthNavigator} from './AuthNavigator';
import {MainNavigator} from './MainNavigator';

export function RootNavigator({brand}: {brand: string}) {
  const p = usePalette();
  const session = useCms(state => state.session);
  const theme = useCms(state => state.theme);
  const dark = theme === 'midnightDark' || theme === 'goldBlack';
  const base = dark ? DarkTheme : DefaultTheme;
  const navigationTheme = {
    ...base,
    colors: {...base.colors, primary: p.accent, background: p.background, card: p.surface, text: p.text, border: p.border, notification: p.accent},
  };

useEffect(() => {
  console.log('🚀 Version Check Started');

  void checkAndroidCurrentVersion(1)
    .then((result) => {
      console.log('✅ Version Check Completed',result);
    })
    .catch(error => {
      console.log('❌ Version Check Error:', error);
    });
}, []);

  return (
    <NavigationContainer theme={navigationTheme}>
      <StatusBar barStyle={dark ? 'light-content' : 'dark-content'} />
      {session ? <MainNavigator key={session.role} brand={brand} /> : <AuthNavigator brand={brand} />}
    </NavigationContainer>
  );
}
