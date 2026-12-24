import { StyleSheet, Text, View, Pressable } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

import type { Choice, OwnedMagic } from '../game/engine';
import { MAGICS, PASSIVES } from '../game/config';
import { colors, panel, text } from './theme';

export type HudState = {
  hp: number;
  maxHp: number;
  xp: number;
  xpNeed: number;
  level: number;
  time: number;
  kills: number;
  magics: OwnedMagic[];
};

type Props = {
  hud: HudState;
  paused: boolean;
  choices: Choice[] | null;
  onPause: () => void;
  onResume: () => void;
  onQuit: () => void;
  onChoose: (index: number) => void;
  onSkip: () => void;
};

function fmtTime(t: number) {
  const m = Math.floor(t / 60);
  const s = Math.floor(t % 60);
  return `${m}:${s.toString().padStart(2, '0')}`;
}

function choiceLabel(c: Choice) {
  if (c.type === 'magic') {
    const def = MAGICS[c.id];
    return {
      title: def.name,
      sub: `Lv ${c.level}  ·  ${def.desc}`,
      color: def.color,
      badge: c.level === 1 ? 'NEW' : `LV ${c.level}`,
    };
  }
  const def = PASSIVES[c.id];
  return {
    title: def.name,
    sub: `Lv ${c.level}  ·  ${def.desc}`,
    color: colors.passive,
    badge: 'PASSIVE',
  };
}

export function Hud({ hud, paused, choices, onPause, onResume, onQuit, onChoose, onSkip }: Props) {
  const insets = useSafeAreaInsets();
  const hpPct = hud.maxHp > 0 ? Math.max(0, Math.min(1, hud.hp / hud.maxHp)) : 0;
  const xpPct = hud.xpNeed > 0 ? Math.max(0, Math.min(1, hud.xp / hud.xpNeed)) : 0;

  return (
    <View style={[styles.root, { paddingTop: insets.top + 8 }]} pointerEvents="box-none">
      {/* Top status */}
      <View style={styles.top} pointerEvents="box-none">
        <View style={styles.leftMeta}>
          <Text style={text(11, colors.muted)}>HP</Text>
          <View style={styles.barTrack}>
            <View style={[styles.barHp, { width: `${hpPct * 100}%` }]} />
          </View>
          <Text style={text(11, colors.muted)}>MP</Text>
          <View style={styles.barTrack}>
            <View style={[styles.barXp, { width: `${xpPct * 100}%` }]} />
          </View>
        </View>

        <View style={styles.centerMeta}>
          <Text style={text(22, colors.chalk)}>{fmtTime(hud.time)}</Text>
          <Text style={text(12, colors.cyan)}>Lv {hud.level}</Text>
        </View>

        <View style={styles.rightMeta}>
          <Text style={text(12, colors.muted)}>{hud.kills}</Text>
          <Text style={text(10, colors.muted)}>kills</Text>
          <Pressable onPress={onPause} style={styles.pauseBtn} hitSlop={14}>
            <Text style={text(14, colors.cyan)}>❚❚</Text>
          </Pressable>
        </View>
      </View>

      {/* Owned magics strip */}
      {hud.magics.length > 0 && !choices ? (
        <View style={styles.magicStrip} pointerEvents="none">
          {hud.magics.map((m) => (
            <View key={m.id} style={styles.magicChip}>
              <View style={[styles.magicDot, { backgroundColor: MAGICS[m.id].color }]} />
              <Text style={text(10, colors.chalk)}>{m.level}</Text>
            </View>
          ))}
        </View>
      ) : null}

      {/* Level-up */}
      {choices && choices.length > 0 ? (
        <View style={[styles.modal, panel, { top: insets.top + 70 }]}>
          <Text style={[text(13, colors.cyan), styles.modalEyebrow]}>LEVEL UP</Text>
          <Text style={[text(20, colors.chalk), styles.modalTitle]}>Выбери силу</Text>
          {choices.map((c, i) => {
            const lab = choiceLabel(c);
            return (
              <Pressable key={i} style={styles.choice} onPress={() => onChoose(i)}>
                <View style={[styles.choiceIcon, { borderColor: lab.color }]}>
                  <View style={[styles.choiceIconFill, { backgroundColor: lab.color }]} />
                </View>
                <View style={{ flex: 1 }}>
                  <View style={styles.choiceHead}>
                    <Text style={text(15, colors.chalk)}>{lab.title}</Text>
                    <Text style={text(10, lab.color)}>{lab.badge}</Text>
                  </View>
                  <Text style={text(12, colors.muted)} numberOfLines={2}>
                    {lab.sub}
                  </Text>
                </View>
              </Pressable>
            );
          })}
          <Pressable onPress={onSkip} style={styles.skip}>
            <Text style={text(12, colors.muted)}>Пропустить  ·  вернуть 20% XP</Text>
          </Pressable>
        </View>
      ) : null}

      {/* Pause */}
      {paused && !choices ? (
        <View style={[styles.modal, panel, { top: '28%' }]}>
          <Text style={[text(22, colors.chalk), styles.modalTitle]}>Пауза</Text>
          <Pressable style={styles.choice} onPress={onResume}>
            <Text style={text(16, colors.cyan)}>Продолжить</Text>
          </Pressable>
          <Pressable style={styles.choice} onPress={onQuit}>
            <Text style={text(16, colors.danger)}>Выйти в меню</Text>
          </Pressable>
        </View>
      ) : null}
    </View>
  );
}

const styles = StyleSheet.create({
  root: { ...StyleSheet.absoluteFillObject },
  top: {
    flexDirection: 'row',
    alignItems: 'flex-start',
    paddingHorizontal: 14,
    gap: 10,
  },
  leftMeta: { flex: 1, gap: 3 },
  barTrack: {
    height: 7,
    borderRadius: 4,
    backgroundColor: 'rgba(255,255,255,0.08)',
    overflow: 'hidden',
    borderWidth: 1,
    borderColor: 'rgba(255,255,255,0.06)',
  },
  barHp: { height: '100%', backgroundColor: colors.hp, borderRadius: 3 },
  barXp: { height: '100%', backgroundColor: colors.xp, borderRadius: 3 },
  centerMeta: { alignItems: 'center', minWidth: 72, paddingTop: 2 },
  rightMeta: { alignItems: 'flex-end', minWidth: 56, gap: 2 },
  pauseBtn: {
    marginTop: 4,
    width: 34,
    height: 34,
    borderRadius: 17,
    borderWidth: 1,
    borderColor: colors.cyanDim,
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: 'rgba(0,0,0,0.35)',
  },
  magicStrip: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 6,
    paddingHorizontal: 14,
    marginTop: 10,
  },
  magicChip: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 4,
    paddingHorizontal: 8,
    paddingVertical: 4,
    borderRadius: 10,
    backgroundColor: 'rgba(0,0,0,0.4)',
    borderWidth: 1,
    borderColor: 'rgba(255,255,255,0.06)',
  },
  magicDot: { width: 8, height: 8, borderRadius: 4 },
  modal: {
    position: 'absolute',
    left: 16,
    right: 16,
    padding: 16,
    gap: 8,
  },
  modalEyebrow: { textAlign: 'center', letterSpacing: 2 },
  modalTitle: { textAlign: 'center', marginBottom: 6 },
  choice: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 12,
    paddingVertical: 12,
    paddingHorizontal: 12,
    borderRadius: 12,
    backgroundColor: 'rgba(255,255,255,0.04)',
    borderWidth: 1,
    borderColor: 'rgba(255,255,255,0.06)',
  },
  choiceIcon: {
    width: 36,
    height: 36,
    borderRadius: 18,
    borderWidth: 2,
    alignItems: 'center',
    justifyContent: 'center',
  },
  choiceIconFill: {
    width: 14,
    height: 14,
    borderRadius: 7,
    opacity: 0.85,
  },
  choiceHead: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 2,
  },
  skip: { alignItems: 'center', paddingVertical: 10 },
});
