import { Pressable, ScrollView, StyleSheet, Text, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

import { CLASSES, MAGICS, RESEARCH, type ClassId, type ResearchId } from '../game/config';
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

function fmtBest(t: number) {
  const m = Math.floor(t / 60);
  const s = Math.floor(t % 60);
  return `${m}:${String(s).padStart(2, '0')}`;
}

export function Menu({ save, selected, onSelectClass, onPlay, onResearch, onToggleSound }: Props) {
  const insets = useSafeAreaInsets();

  return (
    <View style={[styles.root, { paddingTop: insets.top + 16, paddingBottom: insets.bottom + 12 }]}>
      {/* Decorative grid lines */}
      <View style={styles.gridDecor} pointerEvents="none">
        {Array.from({ length: 8 }).map((_, i) => (
          <View key={`h${i}`} style={[styles.gridH, { top: `${12 + i * 11}%` }]} />
        ))}
        {Array.from({ length: 5 }).map((_, i) => (
          <View key={`v${i}`} style={[styles.gridV, { left: `${10 + i * 20}%` }]} />
        ))}
      </View>

      <Text style={[text(11, colors.cyan), styles.eyebrow]}>SURVIVAL ROGUELIKE</Text>
      <Text style={[text(30, colors.chalk), styles.title]}>Magic</Text>
      <Text style={[text(30, colors.chalk), styles.title2]}>Survival</Text>
      <Text style={[text(12, colors.muted), styles.sub]}>клон  ·  core build</Text>

      <View style={styles.statsRow}>
        <View style={styles.statPill}>
          <Text style={text(14, colors.gold)}>★ {save.gold}</Text>
        </View>
        <View style={styles.statPill}>
          <Text style={text(12, colors.muted)}>рекорд {fmtBest(save.bestTime)}</Text>
        </View>
      </View>

      <Text style={[text(12, colors.cyan), styles.section]}>SUBJECT</Text>
      <ScrollView horizontal showsHorizontalScrollIndicator={false} contentContainerStyle={styles.classRow}>
        {CLASSES.map((c) => {
          const active = c.id === selected;
          const magicColor = MAGICS[c.startMagic].color;
          return (
            <Pressable
              key={c.id}
              onPress={() => onSelectClass(c.id)}
              style={[styles.classCard, active && styles.classActive]}
            >
              <View style={[styles.classDot, { backgroundColor: magicColor }]} />
              <Text style={text(14, active ? colors.ink : colors.chalk)}>{c.name}</Text>
              <Text style={text(10, active ? colors.ink : colors.muted)} numberOfLines={1}>
                {MAGICS[c.startMagic].name}
              </Text>
            </Pressable>
          );
        })}
      </ScrollView>

      <Pressable style={styles.play} onPress={onPlay}>
        <Text style={text(18, colors.ink)}>START</Text>
      </Pressable>

      <Text style={[text(12, colors.cyan), styles.section]}>RESEARCH</Text>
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
              style={[styles.resRow, !can && { opacity: 0.4 }]}
            >
              <View style={{ flex: 1 }}>
                <Text style={text(14, colors.chalk)}>
                  {r.name}
                  <Text style={text(12, colors.muted)}>  {lv}/{r.max}</Text>
                </Text>
                <Text style={text(11, colors.muted)}>
                  {r.id === 'hp' || r.id === 'startLv'
                    ? `+${r.perLevel} за уровень`
                    : `+${Math.round(r.perLevel * 100)}% за уровень`}
                </Text>
              </View>
              <View style={[styles.pricePill, maxed && { borderColor: colors.cyanDim }]}>
                <Text style={text(12, maxed ? colors.cyan : colors.gold)}>
                  {maxed ? 'MAX' : `${price} ★`}
                </Text>
              </View>
            </Pressable>
          );
        })}
      </ScrollView>

      <Pressable onPress={onToggleSound} style={styles.sound}>
        <Text style={text(12, colors.muted)}>Звук  ·  {save.sound ? 'вкл' : 'выкл'}</Text>
      </Pressable>
    </View>
  );
}

const styles = StyleSheet.create({
  root: {
    ...StyleSheet.absoluteFillObject,
    backgroundColor: colors.bg,
    paddingHorizontal: 20,
  },
  gridDecor: { ...StyleSheet.absoluteFillObject, opacity: 0.35 },
  gridH: {
    position: 'absolute',
    left: 0,
    right: 0,
    height: 1,
    backgroundColor: colors.cyanDim,
  },
  gridV: {
    position: 'absolute',
    top: 0,
    bottom: 0,
    width: 1,
    backgroundColor: colors.cyanDim,
  },
  eyebrow: { textAlign: 'center', letterSpacing: 3, marginBottom: 4 },
  title: { textAlign: 'center', letterSpacing: 2, lineHeight: 34 },
  title2: { textAlign: 'center', letterSpacing: 2, lineHeight: 34, marginTop: -4 },
  sub: { textAlign: 'center', marginTop: 4 },
  statsRow: {
    flexDirection: 'row',
    justifyContent: 'center',
    gap: 10,
    marginTop: 16,
  },
  statPill: {
    paddingHorizontal: 12,
    paddingVertical: 6,
    borderRadius: 20,
    backgroundColor: 'rgba(255,255,255,0.04)',
    borderWidth: 1,
    borderColor: 'rgba(255,255,255,0.06)',
  },
  section: {
    marginTop: 18,
    marginBottom: 8,
    letterSpacing: 2,
  },
  classRow: { gap: 8, paddingRight: 8 },
  classCard: {
    paddingVertical: 12,
    paddingHorizontal: 14,
    borderRadius: 12,
    backgroundColor: 'rgba(255,255,255,0.04)',
    borderWidth: 1,
    borderColor: 'rgba(255,255,255,0.07)',
    minWidth: 108,
    gap: 4,
  },
  classActive: {
    backgroundColor: colors.cyan,
    borderColor: colors.cyanGlow,
  },
  classDot: { width: 10, height: 10, borderRadius: 5, marginBottom: 2 },
  play: {
    marginTop: 16,
    backgroundColor: colors.cyan,
    borderRadius: 14,
    paddingVertical: 15,
    alignItems: 'center',
    shadowColor: colors.cyan,
    shadowOpacity: 0.35,
    shadowRadius: 12,
    shadowOffset: { width: 0, height: 0 },
  },
  resRow: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingVertical: 11,
    borderBottomWidth: StyleSheet.hairlineWidth,
    borderBottomColor: 'rgba(255,255,255,0.07)',
  },
  pricePill: {
    paddingHorizontal: 10,
    paddingVertical: 5,
    borderRadius: 10,
    borderWidth: 1,
    borderColor: 'rgba(245, 215, 110, 0.35)',
  },
  sound: { alignItems: 'center', paddingVertical: 12 },
});
