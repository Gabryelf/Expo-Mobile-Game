import { Pressable, ScrollView, StyleSheet, Text, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

import { CLASSES, RESEARCH, type ClassId, type ResearchId } from '../game/config';
import type { Save } from '../save';
import { colors, text } from './theme';

type Props = {
  save: Save;
  selected: ClassId;
  onSelectClass: (id: ClassId) => void;
  onPlay: () => void;
  onResearch: (id: ResearchId) => void;
  onToggleSound: () => void;
};

export function Menu({ save, selected, onSelectClass, onPlay, onResearch, onToggleSound }: Props) {
  const insets = useSafeAreaInsets();

  return (
    <View style={[styles.root, { paddingTop: insets.top + 20, paddingBottom: insets.bottom + 16 }]}>
      <Text style={[text(28), styles.title]}>Magic Survival</Text>
      <Text style={[text(13, colors.steel), styles.sub]}>клон · core build</Text>

      <View style={styles.row}>
        <Text style={text(14, colors.yellow)}>★ {save.gold}</Text>
        <Text style={text(12, colors.steel)}>
          рекорд {Math.floor(save.bestTime / 60)}:{String(Math.floor(save.bestTime % 60)).padStart(2, '0')}
        </Text>
      </View>

      <Text style={[text(14, colors.steel), { marginTop: 16, marginBottom: 6 }]}>Класс</Text>
      <ScrollView horizontal showsHorizontalScrollIndicator={false} style={{ maxHeight: 72 }}>
        {CLASSES.map((c) => {
          const active = c.id === selected;
          return (
            <Pressable
              key={c.id}
              onPress={() => onSelectClass(c.id)}
              style={[styles.classCard, active && styles.classActive]}
            >
              <Text style={text(14, active ? colors.ink : colors.white)}>{c.name}</Text>
              <Text style={text(11, active ? colors.ink : colors.steel)}>{c.bonus}</Text>
            </Pressable>
          );
        })}
      </ScrollView>

      <Pressable style={styles.play} onPress={onPlay}>
        <Text style={text(20, colors.ink)}>START</Text>
      </Pressable>

      <Text style={[text(14, colors.steel), { marginTop: 20, marginBottom: 6 }]}>Research</Text>
      <ScrollView style={{ flex: 1 }} showsVerticalScrollIndicator={false}>
        {RESEARCH.map((r) => {
          const lv = save.research[r.id];
          const maxed = lv >= r.max;
          const price = r.price(lv);
          const can = save.gold >= price && !maxed;
          return (
            <Pressable
              key={r.id}
              disabled={!can}
              onPress={() => onResearch(r.id)}
              style={[styles.resRow, !can && { opacity: 0.45 }]}
            >
              <View style={{ flex: 1 }}>
                <Text style={text(14)}>
                  {r.name} · {lv}/{r.max}
                </Text>
                <Text style={text(11, colors.steel)}>
                  {r.id === 'hp' || r.id === 'startLv'
                    ? `+${r.perLevel}`
                    : `+${Math.round(r.perLevel * 100)}%`}{' '}
                  за уровень
                </Text>
              </View>
              <Text style={text(13, colors.yellow)}>{maxed ? 'MAX' : `${price} ★`}</Text>
            </Pressable>
          );
        })}
      </ScrollView>

      <Pressable onPress={onToggleSound} style={styles.sound}>
        <Text style={text(13, colors.steel)}>Звук: {save.sound ? 'вкл' : 'выкл'}</Text>
      </Pressable>
    </View>
  );
}

const styles = StyleSheet.create({
  root: {
    ...StyleSheet.absoluteFillObject,
    backgroundColor: 'rgba(8,10,14,0.92)',
    paddingHorizontal: 20,
  },
  title: { textAlign: 'center', letterSpacing: 1 },
  sub: { textAlign: 'center', marginTop: 2 },
  row: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    marginTop: 14,
  },
  classCard: {
    paddingVertical: 10,
    paddingHorizontal: 14,
    borderRadius: 10,
    backgroundColor: 'rgba(255,255,255,0.06)',
    marginRight: 8,
    minWidth: 100,
  },
  classActive: { backgroundColor: colors.yellow },
  play: {
    marginTop: 18,
    backgroundColor: colors.yellow,
    borderRadius: 14,
    paddingVertical: 14,
    alignItems: 'center',
  },
  resRow: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingVertical: 10,
    borderBottomWidth: StyleSheet.hairlineWidth,
    borderBottomColor: 'rgba(255,255,255,0.08)',
  },
  sound: { alignItems: 'center', paddingVertical: 10 },
});
