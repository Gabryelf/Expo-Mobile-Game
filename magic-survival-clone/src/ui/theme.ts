import type { TextStyle } from 'react-native';

export const colors = {
  blue: '#0B57A4',
  yellow: '#FFC700',
  red: '#C91F26',
  green: '#157A43',
  white: '#FFFFFF',
  ink: '#1D232B',
  steel: '#77828E',
  dim: 'rgba(20, 26, 34, 0.55)',
};

export const FONT = 'RussoOne';

export const text = (size: number, color: string = colors.white): TextStyle => ({
  fontFamily: FONT,
  fontSize: size,
  lineHeight: Math.round(size * 1.2),
  color,
});
