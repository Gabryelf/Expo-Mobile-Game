import { StyleSheet, View } from 'react-native';
import { colors } from './theme';

type Props = {
  active: boolean;
  /** origin of stick in screen coords */
  ox: number;
  oy: number;
  /** offset from origin, already clamped */
  dx: number;
  dy: number;
  radius?: number;
};

/** Visual only — input is handled by PanResponder in App */
export function Joystick({ active, ox, oy, dx, dy, radius = 56 }: Props) {
  if (!active) return null;
  return (
    <View pointerEvents="none" style={StyleSheet.absoluteFill}>
      <View
        style={[
          styles.base,
          {
            left: ox - radius,
            top: oy - radius,
            width: radius * 2,
            height: radius * 2,
            borderRadius: radius,
          },
        ]}
      />
      <View
        style={[
          styles.knob,
          {
            left: ox + dx - 22,
            top: oy + dy - 22,
          },
        ]}
      />
    </View>
  );
}

const styles = StyleSheet.create({
  base: {
    position: 'absolute',
    borderWidth: 2,
    borderColor: colors.cyanDim,
    backgroundColor: 'rgba(94, 234, 212, 0.06)',
  },
  knob: {
    position: 'absolute',
    width: 44,
    height: 44,
    borderRadius: 22,
    backgroundColor: 'rgba(94, 234, 212, 0.35)',
    borderWidth: 2,
    borderColor: colors.cyan,
  },
});
