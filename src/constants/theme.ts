import { Platform } from 'react-native';

export const COLORS = {
  bg: '#0f0f1e',
  bgCard: '#161628',
  bgElevated: '#1e1e38',
  bgGlass: 'rgba(255,255,255,0.05)',

  red: '#e8384f',
  redLight: '#f06070',
  redDark: '#b02030',
  redGlow: 'rgba(232,56,79,0.4)',

  blue: '#2d7dd2',
  blueLight: '#5599e0',
  blueDark: '#1a5ba8',
  blueGlow: 'rgba(45,125,210,0.4)',

  green: '#27ae60',
  greenLight: '#4dc87c',
  greenDark: '#1a8045',
  greenGlow: 'rgba(39,174,96,0.4)',

  yellow: '#f0a500',
  yellowLight: '#f5c040',
  yellowDark: '#b87800',
  yellowGlow: 'rgba(240,165,0,0.4)',

  boardBg: '#1e1e3a',
  boardBorder: '#2a2a4a',
  cellBg: '#252545',
  cellBorder: '#333360',
  safeCell: '#2d2d50',
  homePath: 'rgba(255,255,255,0.06)',
  centerBg: '#1a1a30',

  white: '#ffffff',
  whiteAlpha70: 'rgba(255,255,255,0.7)',
  whiteAlpha40: 'rgba(255,255,255,0.4)',
  whiteAlpha20: 'rgba(255,255,255,0.2)',
  whiteAlpha10: 'rgba(255,255,255,0.1)',
  purple: '#6d28d9',
  purpleLight: '#a78bfa',
  gold: '#ffd700',
  silver: '#c0c0c0',

  success: '#27ae60',
  error: '#e8384f',
  warning: '#f0a500',
};

// Player order: 0=Red(BL), 1=Blue(BR), 2=Green(TL), 3=Yellow(TR)
export const PLAYER_COLORS = [
  {
    id: 0,
    name: 'Red',
    primary: COLORS.red,
    light: COLORS.redLight,
    dark: COLORS.redDark,
    glow: COLORS.redGlow,
    bg: 'rgba(232,56,79,0.14)',
    emoji: '🔴',
  },
  {
    id: 1,
    name: 'Blue',
    primary: COLORS.blue,
    light: COLORS.blueLight,
    dark: COLORS.blueDark,
    glow: COLORS.blueGlow,
    bg: 'rgba(45,125,210,0.14)',
    emoji: '🔵',
  },
  {
    id: 2,
    name: 'Green',
    primary: COLORS.green,
    light: COLORS.greenLight,
    dark: COLORS.greenDark,
    glow: COLORS.greenGlow,
    bg: 'rgba(39,174,96,0.14)',
    emoji: '🟢',
  },
  {
    id: 3,
    name: 'Yellow',
    primary: COLORS.yellow,
    light: COLORS.yellowLight,
    dark: COLORS.yellowDark,
    glow: COLORS.yellowGlow,
    bg: 'rgba(240,165,0,0.14)',
    emoji: '🟡',
  },
];

// System fonts — no font loading needed in bare RN
// Android: Roboto family  |  iOS: SF Pro / System
export const FONTS = {
  regular: Platform.select({ ios: 'System', android: 'sans-serif' }) as string,
  semiBold: Platform.select({ ios: 'System', android: 'sans-serif-medium' }) as string,
  bold: Platform.select({ ios: 'System', android: 'sans-serif-medium' }) as string,
  extraBold: Platform.select({ ios: 'System', android: 'sans-serif-bold' }) as string,
  black: Platform.select({ ios: 'System', android: 'sans-serif-black' }) as string,
};

// Font weight constants (use with fontWeight style)
export const FONT_WEIGHTS = {
  regular: '400' as const,
  semiBold: '600' as const,
  bold: '700' as const,
  extraBold: '800' as const,
  black: '900' as const,
};

export const SPACING = {
  xs: 4,
  sm: 8,
  md: 16,
  lg: 24,
  xl: 32,
  xxl: 48,
};

export const BORDER_RADIUS = {
  sm: 8,
  md: 12,
  lg: 16,
  xl: 24,
  full: 9999,
};
