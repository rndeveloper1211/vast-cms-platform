import React from 'react';
import {StyleSheet, View} from 'react-native';
import Svg, {Path, Rect} from 'react-native-svg';
import {usePalette} from '../../theme/context';

/** Decorative skyline/wave artwork used at the bottom of the auth form. */
export function LoginBottomArtwork() {
  const p = usePalette();
  return (
    <View pointerEvents="none" style={styles.container} accessibilityElementsHidden>
      <Svg width="100%" height="100%" viewBox="0 0 800 400" preserveAspectRatio="none">
        <Path d="M48 260V112h8V92h8V78h12v14h8v20h8v148H48ZM106 260V102h36v158h-36ZM150 260V82q18-37 36 0v178h-36ZM196 260V128h38v132h-38ZM242 260V95h33v165h-33ZM538 265V158q14-20 28 0v107h-28ZM576 265V105h10V88h22v17h10v160h-42ZM635 265V48h10V22h17v26h10v217h-37ZM682 265V85h32v180h-32ZM722 265V68l16-30 16 30v197h-32Z" fill={p.primary} opacity=".18" />
        <Path d="M280 49l58-12 70 2v226h-70V37l-58 12Z" fill={p.primary} opacity=".22" />
        <Path d="M338 37l70 2v226h-70V37Z" fill={p.primary} opacity=".12" />
        <Path d="M352 54h16v24h-16zM380 54h16v24h-16zM352 88h16v24h-16zM380 88h16v24h-16zM352 122h16v24h-16zM380 122h16v24h-16zM352 156h16v24h-16zM380 156h16v24h-16zM352 190h16v24h-16zM380 190h16v24h-16zM352 224h16v24h-16zM380 224h16v24h-16z" fill={p.primary} opacity=".28" />
        <Path d="M408 78l44-6v203h-44V78ZM452 72l53 20 19 30v153h-72V72Z" fill={p.primary} opacity=".16" />
        <Path d="M0 238c170-53 350 47 550 44 110-2 190-30 250-57v95H0v-82Z" fill={p.accent} opacity=".8" />
        <Path d="M0 282c180-72 380 43 585 23 90-9 160-45 215-81v38c-65 33-140 66-235 70-195 8-390-87-565-18v-32Z" fill={p.warning} />
        <Path d="M0 310c175-67 370 28 565 20 95-4 170-37 235-70v115q0 25-25 25H25q-25 0-25-25v-65Z" fill={p.primary} />
        <Rect x="0" y="375" width="800" height="25" fill={p.primary} />
      </Svg>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {width: '100%', height: 190, marginTop: 0},
});
