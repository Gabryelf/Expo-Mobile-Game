import type { ReactNode } from 'react';
import { Pressable, StyleSheet, Text, View, type StyleProp, type ViewStyle } from 'react-native';

import { colors, text } from './theme';

type SignProps = { color?: string; line?: string; style?: StyleProp<ViewStyle>; children: ReactNode };

export function Sign({ color = colors.blue, line = colors.white, style, children }: SignProps) {
  return (
    <View style={[styles.plate, { backgroundColor: color }, style]}>
      <View style={[styles.line, { borderColor: line }]}>{children}</View>
    </View>
  );
}

type ButtonProps = {
  label: string;
  onPress: () => void;
  tone?: 'main' | 'quiet';
  style?: StyleProp<ViewStyle>;
};

export function SignButton({ label, onPress, tone = 'main', style }: ButtonProps) {
  const main = tone === 'main';
  return (
    <Pressable
      accessibilityRole="button"
      onPress={onPress}
      style={({ pressed }) => [style, pressed && styles.pressed]}
    >
      <Sign color={main ? colors.yellow : colors.white} line={colors.ink}>
        <Text style={[text(main ? 24 : 18, colors.ink), styles.label, main && styles.mainLabel]}>
          {label}
        </Text>
      </Sign>
    </Pressable>
  );
}

export function Gantry({
  title,
  note,
  zombieSide,
  top,
}: {
  title: string;
  note?: string;
  zombieSide: -1 | 1;
  top: number;
}) {
  const lanes = zombieSide < 0 ? ['Зомби', 'Бонусы'] : ['Бонусы', 'Зомби'];
  return (
    <View style={styles.gantry} pointerEvents="none">
      <View style={[styles.poles, { height: top + 14 }]}>
        <View style={styles.pole} />
        <View style={styles.pole} />
      </View>
      <Sign style={styles.board}>
        <Text style={[text(32), styles.label]} numberOfLines={1} adjustsFontSizeToFit>
          {title}
        </Text>
        {note ? <Text style={[text(15), styles.label, styles.note]}>{note}</Text> : null}
        <View style={styles.lanes}>
          {lanes.map((lane) => (
            <View key={lane} style={styles.lane}>
              <Text style={text(18, lane === 'Зомби' ? colors.yellow : colors.white)}>{lane}</Text>
              <View style={styles.arrow} />
            </View>
          ))}
        </View>
      </Sign>
    </View>
  );
}

export function Coin({ size = 18 }: { size?: number }) {
  return (
    <View style={[styles.coin, { width: size, height: size, borderRadius: size / 2 }]}>
      <View style={[styles.coinCore, { width: size * 0.3, height: size * 0.3 }]} />
    </View>
  );
}

const styles = StyleSheet.create({
  plate: { borderRadius: 12, padding: 3 },
  line: { borderWidth: 2.5, borderRadius: 9, paddingHorizontal: 14, paddingVertical: 9 },
  pressed: { transform: [{ scale: 0.96 }] },
  label: { textAlign: 'center' },
  mainLabel: { paddingVertical: 6 },
  gantry: { alignItems: 'center', paddingHorizontal: 20 },
  poles: { flexDirection: 'row', justifyContent: 'space-between', width: '60%', maxWidth: 260 },
  pole: { width: 8, backgroundColor: colors.steel },
  board: { width: '100%', maxWidth: 400 },
  note: { marginTop: 2, opacity: 0.9 },
  lanes: { flexDirection: 'row', marginTop: 12 },
  lane: { flex: 1, alignItems: 'center', gap: 6 },
  arrow: {
    width: 0,
    height: 0,
    borderLeftWidth: 11,
    borderRightWidth: 11,
    borderTopWidth: 13,
    borderLeftColor: 'transparent',
    borderRightColor: 'transparent',
    borderTopColor: colors.white,
  },
  coin: {
    backgroundColor: colors.yellow,
    borderWidth: 2,
    borderColor: '#C98A00',
    alignItems: 'center',
    justifyContent: 'center',
  },
  coinCore: { backgroundColor: '#C98A00', transform: [{ rotate: '45deg' }] },
});
