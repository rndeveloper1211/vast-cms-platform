import {Dimensions, StatusBar, StyleSheet} from 'react-native';

export const BASE_WIDTH = 414;
export const BASE_HEIGHT = 736;

export const SCREEN_WIDTH = Dimensions.get('window').width;
export const SCREEN_HEIGHT = Dimensions.get('window').height;

const clampScale = (size: number, ratio: number, minFactor: number) => {
  const magnitude = Math.abs(size);
  const scaledMagnitude = Math.min(
    magnitude * (2 - minFactor),
    Math.max(magnitude * minFactor, magnitude * ratio),
  );
  return Math.round(Math.sign(size) * scaledMagnitude);
};

export const wScale = (size: number, minFactor = 0.8) =>
  clampScale(size, SCREEN_WIDTH / BASE_WIDTH, minFactor);

export const hScale = (size: number, minFactor = 0.8) =>
  clampScale(size, SCREEN_HEIGHT / BASE_HEIGHT, minFactor);

export const wpScale = (percent: number) => SCREEN_WIDTH * percent / 100;
export const hpScale = (percent: number) => SCREEN_HEIGHT * percent / 100;

export const STATUS_BAR_HEIGHT = StatusBar.currentHeight ?? 0;
export const APP_BAR_HEIGHT = hScale(56, 0.9);

export const uiSpacing = {small: wScale(8), medium: wScale(12), large: wScale(20)};
export const uiRadius = {control: wScale(12), card: wScale(16), pill: wScale(99)};

export const typeStyles = StyleSheet.create({
  title: {fontSize: wScale(33), lineHeight: hScale(38), fontWeight: '800', letterSpacing: wScale(-1.1)},
  section: {fontSize: wScale(19), lineHeight: hScale(24), fontWeight: '800', letterSpacing: wScale(-0.3)},
  label: {fontSize: wScale(15), lineHeight: hScale(20), fontWeight: '700'},
  body: {fontSize: wScale(15), lineHeight: hScale(21)},
  small: {fontSize: wScale(12), lineHeight: hScale(17)},
});
