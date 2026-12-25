import { useState } from 'react';
import { Pressable, ScrollView, StyleSheet, Text, View, useWindowDimensions } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

import {
  CLASSES,
  LOCATIONS,
  MAGICS,
  RESEARCH,
  type ClassId,
  type LocationId,
  type MagicId,
  type ResearchId,
} from '../game/config';
import type { Save } from '../save';
import { ClassPortrait, MagicIcon } from './Icons';
import { colors, text } from './theme';

type Tab = 'play' | 'subject' | 'research' | 'options';

type Props = {
  save: Save;
  selected: ClassId;
  location: LocationId;
  onSelectClass: (id: ClassId) => void;
  onSelectLocation: (id: LocationId) => void;
  onPlay: () => void;
  onResearch: (id: ResearchId) => void;
  onToggleSound: () => void;
};

function fmtBest(t: number) {
  const m = Math.floor(t / 60);
  const s = Math.floor(t % 60);
  return `${m}:${String(s).padStart(2, '0')}`;
}

const TABS: { id: Tab; label: string }[] = [
  { id: 'play', label: 'Игра' },
  { id: 'subject', label: 'Subject' },
  { id: 'research', label: 'Research' },
  { id: 'options', label: 'Опции' },
];

export function Menu({
  save,
  selected,
  location,
  onSelectClass,
  onSelectLocation,
  onPlay,
  onResearch,
  onToggleSound,
}: Props) {
  const insets = useSafeAreaInsets();
  const { width, height } = useWindowDimensions();
  const [tab, setTab] = useState<Tab>('play');
  const compact = height < 720 || width < 360;
  const cls = CLASSES.find((c) => c.id === selected) ?? CLASSES[0];
  const startMagic = MAGICS[cls.startMagic];
  const loc = LOCATIONS.find((l) => l.id === location) ?? LOCATIONS[0];

  return (
    <View style={[styles.root, { paddingTop: insets.top + 8, paddingBottom: insets.bottom + 4 }]}>
      {/* Header */}
      <View style={styles.header}>
        <View>
          <Text style={text(compact ? 18 : 22, colors.chalk)}>Magic Survival</Text>
          <Text style={text(11, colors.muted)}>клон · advanced</Text>
        </View>
        <View style={styles.headerStats}>
          <Text style={text(14, colors.gold)}>★ {save.gold}</Text>
          <Text style={text(11, colors.muted)}>рекорд {fmtBest(save.bestTime)}</Text>
        </View>
      </View>

      {/* Content */}
      <View style={styles.body}>
        {tab === 'play' && (
          <PlayTab
            cls={cls}
            startMagic={startMagic}
            loc={loc}
            location={location}
            compact={compact}
            onPlay={onPlay}
            onOpenSubject={() => setTab('subject')}
            onSelectLocation={onSelectLocation}
          />
        )}
        {tab === 'subject' && (
          <SubjectTab selected={selected} onSelectClass={onSelectClass} compact={compact} />
        )}
        {tab === 'research' && (
          <ResearchTab save={save} onResearch={onResearch} compact={compact} />
        )}
        {tab === 'options' && (
          <OptionsTab save={save} onToggleSound={onToggleSound} />
        )}
      </View>

      {/* Bottom tabs */}
      <View style={[styles.tabBar, { paddingBottom: Math.max(insets.bottom, 6) }]}>
        {TABS.map((t) => {
          const active = tab === t.id;
          return (
            <Pressable key={t.id} onPress={() => setTab(t.id)} style={styles.tabItem}>
              <View style={[styles.tabDot, active && styles.tabDotOn]} />
              <Text style={text(11, active ? colors.cyan : colors.muted)}>{t.label}</Text>
            </Pressable>
          );
        })}
      </View>
    </View>
  );
}

function PlayTab({
  cls,
  startMagic,
  loc,
  location,
  compact,
  onPlay,
  onOpenSubject,
  onSelectLocation,
}: {
  cls: (typeof CLASSES)[0];
  startMagic: (typeof MAGICS)[MagicId];
  loc: (typeof LOCATIONS)[0];
  location: LocationId;
  compact: boolean;
  onPlay: () => void;
  onOpenSubject: () => void;
  onSelectLocation: (id: LocationId) => void;
}) {
  return (
    <View style={styles.playWrap}>
      <View style={styles.heroCard}>
        <View style={[styles.heroIcon, { borderColor: startMagic.color }]}>
          <View style={[styles.heroIconFill, { backgroundColor: startMagic.color }]} />
        </View>
        <View style={{ flex: 1 }}>
          <Text style={text(16, colors.chalk)}>{cls.name}</Text>
          <Text style={text(12, colors.muted)}>{cls.bonus}</Text>
          <Text style={text(12, startMagic.color)}>{startMagic.name}</Text>
        </View>
        <Pressable onPress={onOpenSubject} style={styles.linkBtn}>
          <Text style={text(12, colors.cyan)}>Сменить</Text>
        </Pressable>
      </View>

      <Text style={[text(11, colors.cyan), { letterSpacing: 1.2 }]}>ЛОКАЦИЯ</Text>
      <View style={styles.locRow}>
        {LOCATIONS.map((l) => {
          const active = l.id === location;
          return (
            <Pressable
              key={l.id}
              onPress={() => onSelectLocation(l.id)}
              style={[styles.locChip, active && { borderColor: l.accent, backgroundColor: 'rgba(255,255,255,0.08)' }]}
            >
              <View style={[styles.locDot, { backgroundColor: l.accent }]} />
              <Text style={text(11, active ? colors.chalk : colors.muted)} numberOfLines={1}>
                {l.name.replace('Array ', '').replace('Broken ', '').replace('Toxic ', '').replace('Dark ', '').replace('Void ', 'Void')}
              </Text>
            </Pressable>
          );
        })}
      </View>
      <Text style={text(12, colors.muted)}>{loc.desc}</Text>

      <Pressable style={styles.playBtn} onPress={onPlay}>
        <Text style={text(compact ? 18 : 20, colors.ink)}>START</Text>
      </Pressable>
    </View>
  );
}

function Tip({ children }: { children: string }) {
  return (
    <View style={styles.tipRow}>
      <View style={styles.tipDot} />
      <Text style={text(13, colors.muted)}>{children}</Text>
    </View>
  );
}

function SubjectTab({
  selected,
  onSelectClass,
  compact,
}: {
  selected: ClassId;
  onSelectClass: (id: ClassId) => void;
  compact: boolean;
}) {
  const [detail, setDetail] = useState<ClassId | null>(null);
  const cls = CLASSES.find((c) => c.id === (detail ?? selected)) ?? CLASSES[0];
  const magic = MAGICS[cls.startMagic];

  // Fullscreen gallery of all heroes
  if (!detail) {
    return (
      <View style={{ flex: 1 }}>
        <Text style={[text(12, colors.cyan), styles.section]}>ВЫБОР ГЕРОЯ</Text>
        <Text style={[text(11, colors.muted), { marginBottom: 8 }]}>
          Нажми на героя, чтобы открыть описание и способности
        </Text>
        <View style={styles.heroGrid}>
          {CLASSES.map((c) => {
            const active = c.id === selected;
            return (
              <Pressable
                key={c.id}
                onPress={() => setDetail(c.id)}
                onLongPress={() => onSelectClass(c.id)}
                style={[
                  styles.heroCard,
                  active && { borderColor: c.color, backgroundColor: 'rgba(255,255,255,0.06)' },
                ]}
              >
                <ClassPortrait id={c.id} size={compact ? 72 : 96} />
                <Text style={text(13, active ? colors.chalk : colors.muted)} numberOfLines={1}>
                  {c.name}
                </Text>
                <Text style={text(10, colors.muted)} numberOfLines={1}>
                  {c.bonus}
                </Text>
                {active && (
                  <Text style={text(10, colors.cyan)}>выбран</Text>
                )}
              </Pressable>
            );
          })}
        </View>
        <Pressable
          style={[styles.primaryBtn, { marginTop: 12 }]}
          onPress={() => onSelectClass(selected)}
        >
          <Text style={text(14, colors.bg)}>Играть за {CLASSES.find((c) => c.id === selected)?.name}</Text>
        </Pressable>
      </View>
    );
  }

  // Detail page for one hero
  return (
    <View style={{ flex: 1 }}>
      <Pressable onPress={() => setDetail(null)} style={{ marginBottom: 8 }}>
        <Text style={text(13, colors.cyan)}>← Все герои</Text>
      </Pressable>
      <View style={styles.detailHero}>
        <ClassPortrait id={cls.id} size={compact ? 120 : 160} />
        <Text style={text(22, colors.chalk)}>{cls.name}</Text>
        <Text style={text(13, cls.color)}>{cls.bonus}</Text>
        <Text style={[text(13, colors.muted), { marginTop: 10, lineHeight: 20 }]}>{cls.lore}</Text>
        <View style={[styles.statRow, { marginTop: 14 }]}>
          <Stat label="ATK" value={`×${cls.atkMul}`} />
          <Stat label="SPD" value={`×${cls.spdMul}`} />
          <Stat label="HP" value={`×${cls.hpMul}`} />
        </View>
        <Text style={[text(12, colors.cyan), { marginTop: 16 }]}>СТАРТОВАЯ МАГИЯ</Text>
        <View style={styles.magicPreview}>
          <MagicIcon id={magic.id} size={40} />
          <View style={{ flex: 1 }}>
            <Text style={text(15, colors.chalk)}>{magic.name}</Text>
            <Text style={text(12, colors.muted)}>{magic.desc}</Text>
            <Text style={text(11, colors.muted)}>
              CD {magic.cd}s · DMG {magic.dmg} · {magic.kind}
            </Text>
          </View>
        </View>
        <Pressable
          style={[styles.primaryBtn, { marginTop: 16, backgroundColor: cls.color }]}
          onPress={() => {
            onSelectClass(cls.id);
            setDetail(null);
          }}
        >
          <Text style={text(14, colors.bg)}>Выбрать {cls.name}</Text>
        </Pressable>
      </View>
    </View>
  );
}

function Stat({ label, value }: { label: string; value: string }) {
  return (
    <View style={styles.statBox}>
      <Text style={text(10, colors.muted)}>{label}</Text>
      <Text style={text(14, colors.chalk)}>{value}</Text>
    </View>
  );
}

function ResearchTab({
  save,
  onResearch,
  compact,
}: {
  save: Save;
  onResearch: (id: ResearchId) => void;
  compact: boolean;
}) {
  return (
    <View style={{ flex: 1 }}>
      <Text style={[text(12, colors.cyan), styles.section]}>УЛУЧШЕНИЯ</Text>
      <Text style={[text(12, colors.muted), { marginBottom: 10 }]}>
        Постоянные бонусы за золото. Без длинного скролла.
      </Text>
      <View style={styles.resGrid}>
        {RESEARCH.map((r) => {
          const lv = save.research[r.id];
          const maxed = lv >= r.max;
          const price = r.price(lv);
          const can = save.gold >= price && !maxed;
          const filled = r.max > 0 ? lv / r.max : 0;
          return (
            <Pressable
              key={r.id}
              disabled={!can}
              onPress={() => onResearch(r.id)}
              style={[styles.resCell, !can && { opacity: 0.45 }]}
            >
              <Text style={text(13, colors.chalk)} numberOfLines={1}>
                {r.name}
              </Text>
              <View style={styles.resBarBg}>
                <View style={[styles.resBarFill, { width: `${filled * 100}%` }]} />
              </View>
              <Text style={text(11, colors.muted)}>
                {lv}/{r.max}
              </Text>
              <Text style={text(12, maxed ? colors.cyan : colors.gold)}>
                {maxed ? 'MAX' : `${price} ★`}
              </Text>
            </Pressable>
          );
        })}
      </View>
    </View>
  );
}

function OptionsTab({ save, onToggleSound }: { save: Save; onToggleSound: () => void }) {
  return (
    <View style={{ flex: 1, gap: 12, paddingTop: 8 }}>
      <Text style={[text(12, colors.cyan), styles.section]}>ОПЦИИ</Text>
      <Pressable style={styles.optionRow} onPress={onToggleSound}>
        <Text style={text(15, colors.chalk)}>Звук</Text>
        <Text style={text(14, colors.cyan)}>{save.sound ? 'Вкл' : 'Выкл'}</Text>
      </Pressable>
      <View style={styles.optionRow}>
        <Text style={text(15, colors.chalk)}>Всего убийств</Text>
        <Text style={text(14, colors.muted)}>{save.totalKills}</Text>
      </View>
      <View style={styles.optionRow}>
        <Text style={text(15, colors.chalk)}>Лучшее время</Text>
        <Text style={text(14, colors.muted)}>{fmtBest(save.bestTime)}</Text>
      </View>
      <Text style={[text(12, colors.muted), { marginTop: 16, lineHeight: 18 }]}>
        Управление: свайп по экрану — движение. Магии кастуются автоматически. На level-up и сундуке
        выбери один из трёх вариантов или пропусти.
      </Text>
    </View>
  );
}

const styles = StyleSheet.create({
  root: {
    ...StyleSheet.absoluteFillObject,
    backgroundColor: colors.bg,
    paddingHorizontal: 16,
  },
  header: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'flex-start',
    marginBottom: 10,
  },
  headerStats: { alignItems: 'flex-end', gap: 2 },
  body: { flex: 1 },
  tabBar: {
    flexDirection: 'row',
    borderTopWidth: 1,
    borderTopColor: 'rgba(255,255,255,0.08)',
    paddingTop: 8,
  },
  tabItem: { flex: 1, alignItems: 'center', gap: 4 },
  tabDot: {
    width: 6,
    height: 6,
    borderRadius: 3,
    backgroundColor: 'rgba(255,255,255,0.15)',
  },
  tabDotOn: { backgroundColor: colors.cyan },
  playWrap: { flex: 1, justifyContent: 'center', gap: 16 },
  heroCard: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 12,
    padding: 14,
    borderRadius: 14,
    backgroundColor: 'rgba(255,255,255,0.04)',
    borderWidth: 1,
    borderColor: colors.panelBorder,
  },
  heroIcon: {
    width: 48,
    height: 48,
    borderRadius: 24,
    borderWidth: 2,
    alignItems: 'center',
    justifyContent: 'center',
  },
  heroIconFill: { width: 18, height: 18, borderRadius: 9 },
  linkBtn: {
    paddingHorizontal: 10,
    paddingVertical: 8,
    borderRadius: 10,
    borderWidth: 1,
    borderColor: colors.cyanDim,
  },
  tips: { gap: 8, paddingHorizontal: 4 },
  tipRow: { flexDirection: 'row', alignItems: 'center', gap: 10 },
  tipDot: {
    width: 6,
    height: 6,
    borderRadius: 3,
    backgroundColor: colors.cyanDim,
  },
  playBtn: {
    marginTop: 8,
    backgroundColor: colors.cyan,
    borderRadius: 14,
    paddingVertical: 16,
    alignItems: 'center',
  },
  section: { letterSpacing: 1.5, marginBottom: 8 },
  classGrid: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 8,
  },
  classCell: {
    width: '31%',
    flexGrow: 1,
    minWidth: 96,
    padding: 10,
    borderRadius: 12,
    borderWidth: 1,
    borderColor: 'rgba(255,255,255,0.08)',
    backgroundColor: 'rgba(255,255,255,0.03)',
    gap: 6,
  },
  classSwatch: { width: 12, height: 12, borderRadius: 6 },
  detailCard: {
    marginTop: 12,
    padding: 14,
    borderRadius: 14,
    backgroundColor: 'rgba(255,255,255,0.04)',
    borderWidth: 1,
    borderColor: colors.panelBorder,
  },
  statRow: { flexDirection: 'row', gap: 8, marginTop: 12 },
  statBox: {
    flex: 1,
    padding: 8,
    borderRadius: 10,
    backgroundColor: 'rgba(0,0,0,0.25)',
    alignItems: 'center',
  },
  magicPreview: {
    flexDirection: 'row',
    gap: 12,
    marginTop: 8,
    alignItems: 'center',
  },
  magicOrb: { width: 28, height: 28, borderRadius: 14 },
  resGrid: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 8,
  },
  resCell: {
    width: '48%',
    flexGrow: 1,
    padding: 12,
    borderRadius: 12,
    backgroundColor: 'rgba(255,255,255,0.04)',
    borderWidth: 1,
    borderColor: 'rgba(255,255,255,0.07)',
    gap: 6,
  },
  resBarBg: {
    height: 4,
    borderRadius: 2,
    backgroundColor: 'rgba(255,255,255,0.08)',
    overflow: 'hidden',
  },
  resBarFill: { height: '100%', backgroundColor: colors.cyan },
  optionRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    paddingVertical: 14,
    paddingHorizontal: 12,
    borderRadius: 12,
    backgroundColor: 'rgba(255,255,255,0.04)',
    borderWidth: 1,
    borderColor: 'rgba(255,255,255,0.06)',
  },
});
