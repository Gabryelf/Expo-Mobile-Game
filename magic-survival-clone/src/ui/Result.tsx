import { Pressable, StyleSheet, Text, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

import { colors, panel, text } from './theme';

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
    <View style={[styles.root, { paddingTop: insets.top + 48, paddingBottom: insets.bottom + 24 }]}>
      <Text style={[text(12, colors.danger), styles.eyebrow]}>RUN OVER</Text>
      <Text style={[text(28, colors.chalk), styles.title]}>Поражение</Text>
      {outcome.best ? (
        <Text style={[text(14, colors.gold), { textAlign: 'center', marginTop: 6 }]}>Новый рекорд</Text>
      ) : null}

      <View style={[styles.card, panel]}>
        <Row label="Время" value={fmt(outcome.time)} />
        <Row label="Убийства" value={String(outcome.kills)} />
        <Row label="Уровень" value={String(outcome.level)} />
        <Row label="Золото" value={`+${outcome.gold} ★`} accent />
      </View>

      <Pressable style={styles.btn} onPress={onAgain}>
        <Text style={text(17, colors.ink)}>Ещё раз</Text>
      </Pressable>
      <Pressable style={styles.btnGhost} onPress={onMenu}>
        <Text style={text(15, colors.chalk)}>В меню</Text>
      </Pressable>
    </View>
  );
}

function Row({ label, value, accent }: { label: string; value: string; accent?: boolean }) {
  return (
    <View style={styles.row}>
      <Text style={text(13, colors.muted)}>{label}</Text>
      <Text style={text(16, accent ? colors.gold : colors.chalk)}>{value}</Text>
    </View>
  );
}

const styles = StyleSheet.create({
  root: {
    ...StyleSheet.absoluteFillObject,
    backgroundColor: 'rgba(7, 9, 12, 0.94)',
    paddingHorizontal: 28,
    justifyContent: 'center',
  },
  eyebrow: { textAlign: 'center', letterSpacing: 3 },
  title: { textAlign: 'center', marginTop: 4 },
  card: { marginVertical: 28, padding: 18, gap: 12 },
  row: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center' },
  btn: {
    backgroundColor: colors.cyan,
    borderRadius: 14,
    paddingVertical: 15,
    alignItems: 'center',
    marginBottom: 10,
  },
  btnGhost: {
    borderRadius: 14,
    paddingVertical: 14,
    alignItems: 'center',
    borderWidth: 1,
    borderColor: colors.panelBorder,
    backgroundColor: 'rgba(255,255,255,0.03)',
  },
});
