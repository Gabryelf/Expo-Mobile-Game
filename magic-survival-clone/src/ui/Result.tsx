import { Pressable, StyleSheet, Text, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

import { colors, text } from './theme';

export type Outcome = {
  time: number;
  kills: number;
  level: number;
  gold: number;
  best: boolean;
};

type Props = {
  outcome: Outcome;
  onAgain: () => void;
  onMenu: () => void;
};

function fmt(t: number) {
  const m = Math.floor(t / 60);
  const s = Math.floor(t % 60);
  return `${m}:${s.toString().padStart(2, '0')}`;
}

export function Result({ outcome, onAgain, onMenu }: Props) {
  const insets = useSafeAreaInsets();
  return (
    <View style={[styles.root, { paddingTop: insets.top + 40, paddingBottom: insets.bottom + 20 }]}>
      <Text style={[text(26), { textAlign: 'center' }]}>ПОРАЖЕНИЕ</Text>
      {outcome.best ? (
        <Text style={[text(14, colors.yellow), { textAlign: 'center', marginTop: 6 }]}>Новый рекорд!</Text>
      ) : null}

      <View style={styles.stats}>
        <Row label="Время" value={fmt(outcome.time)} />
        <Row label="Убийства" value={String(outcome.kills)} />
        <Row label="Уровень" value={String(outcome.level)} />
        <Row label="Золото" value={`+${outcome.gold} ★`} />
      </View>

      <Pressable style={styles.btn} onPress={onAgain}>
        <Text style={text(18, colors.ink)}>Ещё раз</Text>
      </Pressable>
      <Pressable style={[styles.btn, styles.btnGhost]} onPress={onMenu}>
        <Text style={text(16)}>В меню</Text>
      </Pressable>
    </View>
  );
}

function Row({ label, value }: { label: string; value: string }) {
  return (
    <View style={styles.row}>
      <Text style={text(14, colors.steel)}>{label}</Text>
      <Text style={text(16)}>{value}</Text>
    </View>
  );
}

const styles = StyleSheet.create({
  root: {
    ...StyleSheet.absoluteFillObject,
    backgroundColor: 'rgba(8,10,14,0.94)',
    paddingHorizontal: 28,
    justifyContent: 'center',
  },
  stats: { marginVertical: 28, gap: 10 },
  row: { flexDirection: 'row', justifyContent: 'space-between' },
  btn: {
    backgroundColor: colors.yellow,
    borderRadius: 12,
    paddingVertical: 14,
    alignItems: 'center',
    marginBottom: 10,
  },
  btnGhost: {
    backgroundColor: 'rgba(255,255,255,0.08)',
  },
});
