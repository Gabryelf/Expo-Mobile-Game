import type { TextStyle, ViewStyle } from 'react-native';

/** Magic Survival inspired palette: ink black, cyan grid, chalk white */
export const colors = {
  bg: '#07090C',
  panel: 'rgba(10, 14, 18, 0.94)',
  panelBorder: 'rgba(120, 220, 210, 0.18)',
  cyan: '#5EEAD4',
  cyanDim: 'rgba(94, 234, 212, 0.35)',
  cyanGlow: '#99F6E4',
  chalk: '#E8F0EE',
  muted: '#6B7C78',
  danger: '#F07178',
  hp: '#E85D5D',
  xp: '#5B9FFF',
  gold: '#F5D76E',
  passive: '#7DDEA0',
  white: '#FFFFFF',
  ink: '#0A0E12',
  steel: '#7A8B87',
  yellow: '#F5D76E',
  red: '#E85D5D',
  green: '#7DDEA0',
  blue: '#5B9FFF',
  dim: 'rgba(0, 0, 0, 0.55)',
};

export const FONT = 'RussoOne';

export const text = (size: number, color: string = colors.chalk): TextStyle => ({
  fontFamily: FONT,
  fontSize: size,
  lineHeight: Math.round(size * 1.25),
  color,
});

export const panel: ViewStyle = {
  backgroundColor: colors.panel,
  borderRadius: 14,
  borderWidth: 1,
  borderColor: colors.panelBorder,
};
