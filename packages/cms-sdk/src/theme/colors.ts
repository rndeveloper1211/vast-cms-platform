export type Palette = {
  label: string;
  primary: string;
  onPrimary: string;
  accent: string;
  background: string;
  surface: string;
  text: string;
  textMuted: string;
  border: string;
  backdrop: string;
  walletBackground: string;
  walletText: string;
  success: string;
  successBackground: string;
  warning: string;
  warningBackground: string;
  danger: string;
  dangerBackground: string;
  info: string;
  infoBackground: string;
};

type Base = readonly [string, string, string, string, string, string, string, string];

const lightStatus = {
  success: '#116534', successBackground: '#DCF5E5',
  warning: '#89420B', warningBackground: '#FDEBC9',
  danger: '#9F1239', dangerBackground: '#FCE7EF',
  info: '#145560', infoBackground: '#E0F3F2',
};
const darkStatus = {
  success: '#85EBAC', successBackground: '#123627',
  warning: '#FFDB8E', warningBackground: '#392D14',
  danger: '#FFAFBB', dangerBackground: '#412032',
  info: '#A5F3FC', infoBackground: '#183443',
};

function palette(label: string, base: Base, walletBackground: string, dark = false): Palette {
  const [primary, onPrimary, accent, background, surface, text, textMuted, border] = base;
  return {
    label, primary, onPrimary, accent, background, surface, text, textMuted, border,
    backdrop: dark ? '#000000B8' : '#11182799',
    walletBackground, walletText: '#F8FAFC',
    ...(dark ? darkStatus : lightStatus),
  };
}

export const palettes = {
  vastNavy: palette('Vast Navy', ['#111D35', '#FFFFFF', '#087F75', '#F5F8FA', '#FFFFFF', '#111827', '#475569', '#CBD5E1'], '#111D35'),
  emerald: palette('Emerald', ['#065F46', '#FFFFFF', '#047857', '#F1F8F5', '#FFFFFF', '#102A22', '#52685E', '#CBDDD4'], '#064535'),
  royalBlue: palette('Royal Blue', ['#1E3A8A', '#FFFFFF', '#1D4ED8', '#F3F6FD', '#FFFFFF', '#101C35', '#475569', '#CED8EB'], '#14275F'),
  warmSand: palette('Warm Sand', ['#78350F', '#FFFFFF', '#9A3412', '#FBF6EE', '#FFFCF7', '#332319', '#675448', '#DCCBB8'], '#602C17'),
  midnightDark: palette('Midnight Dark', ['#5EEAD4', '#082526', '#67E8F9', '#0B1220', '#151F30', '#F1F5F9', '#B5C3D6', '#52627A'], '#14283D', true),
  goldBlack: palette('Gold Black', ['#EAB308', '#09090B', '#FACC15', '#09090B', '#18181B', '#FAFAFA', '#A1A1AA', '#3F3F46'], '#1F1A0D', true),
} satisfies Record<string, Palette>;

export type ThemeId = keyof typeof palettes;
export const defaultTheme: ThemeId = 'vastNavy';

export function parseThemeId(value: string | undefined): ThemeId {
  return value && Object.prototype.hasOwnProperty.call(palettes, value)
    ? value as ThemeId
    : defaultTheme;
}
