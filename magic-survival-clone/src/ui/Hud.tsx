import { StyleSheet, Text, View, Pressable } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

import type { Choice } from '../game/engine';
import { MAGICS, PASSIVES } from '../game/config';
import { colors, text } from './theme';

export type HudState = {
  hp: number;
  maxHp: number;
  xp: number;
  xpNeed: number;
  level: number;
  time: number;
  kills: number;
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
    return { title: def.name, sub: `Lv ${c.level} — ${def.desc}`, color: def.color };
  }
  const def = PASSIVES[c.id];
  return { title: def.name, sub: `Lv ${c.level} — ${def.desc}`, color: '#7CFC9A' };
}

export function Hud({ hud, paused, choices, onPause, onResume, onQuit, onChoose, onSkip }: Props) {
  const insets = useSafeAreaInsets();
  const hpPct = hud.maxHp > 0 ? hud.hp / hud.maxHp : 0;
  const xpPct = hud.xpNeed > 0 ? hud.xp / hud.xpNeed : 0;

  return (
    <View style={[styles.root, { paddingTop: insets.top + 6 }]} pointerEvents="box-none">
      {/* Top bar */}
      <View style={styles.top} pointerEvents="box-none">
        <View style={styles.bars}>
          <View style={styles.barBg}>
            <View style={[styles.barHp, { width: `${Math.max(0, hpPct * 100)}%` }]} />
          </View>
          <View style={styles.barBg}>
            <View style={[styles.barXp, { width: `${Math.max(0, xpPct * 100)}%` }]} />
          </View>
        </View>
        <View style={styles.meta}>
          <Text style={text(13, colors.white)}>Lv {hud.level}</Text>
          <Text style={text(13, colors.yellow)}>{fmtTime(hud.time)}</Text>
          <Text style={text(12, colors.steel)}>{hud.kills} kills</Text>
        </View>
        <Pressable onPress={onPause} style={styles.pauseBtn} hitSlop={12}>
          <Text style={text(16)}>❚❚</Text>
        </Pressable>
      </View>

      {/* Level-up modal */}
      {choices && choices.length > 0 ? (
        <View style={styles.modal}>
          <Text style={[text(20), styles.modalTitle]}>LEVEL UP</Text>
          {choices.map((c, i) => {
            const lab = choiceLabel(c);
            return (
              <Pressable key={i} style={styles.choice} onPress={() => onChoose(i)}>
                <View style={[styles.choiceDot, { backgroundColor: lab.color }]} />
                <View style={{ flex: 1 }}>
                  <Text style={text(16)}>{lab.title}</Text>
                  <Text style={text(12, colors.steel)}>{lab.sub}</Text>
                </View>
              </Pressable>
            );
          })}
          <Pressable onPress={onSkip} style={styles.skip}>
            <Text style={text(13, colors.steel)}>Пропустить (+20% XP)</Text>
          </Pressable>
        </View>
      ) : null}

      {/* Pause overlay */}
      {paused && !choices ? (
        <View style={styles.modal}>
          <Text style={[text(22), styles.modalTitle]}>ПАУЗА</Text>
          <Pressable style={styles.choice} onPress={onResume}>
            <Text style={text(16)}>Продолжить</Text>
          </Pressable>
          <Pressable style={styles.choice} onPress={onQuit}>
            <Text style={text(16, colors.red)}>Выйти</Text>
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
    alignItems: 'center',
    paddingHorizontal: 12,
    gap: 10,
  },
  bars: { flex: 1, gap: 4 },
  barBg: {
    height: 8,
    borderRadius: 4,
    backgroundColor: 'rgba(0,0,0,0.45)',
    overflow: 'hidden',
  },
  barHp: { height: '100%', backgroundColor: '#C91F26' },
  barXp: { height: '100%', backgroundColor: '#3B8CFF' },
  meta: { alignItems: 'flex-end', gap: 1 },
  pauseBtn: {
    width: 36,
    height: 36,
    borderRadius: 18,
    backgroundColor: 'rgba(0,0,0,0.4)',
    alignItems: 'center',
    justifyContent: 'center',
  },
  modal: {
    position: 'absolute',
    left: 16,
    right: 16,
    top: '22%',
    backgroundColor: 'rgba(12,14,18,0.94)',
    borderRadius: 16,
    padding: 16,
    gap: 10,
    borderWidth: 1,
    borderColor: 'rgba(255,255,255,0.08)',
  },
  modalTitle: { textAlign: 'center', marginBottom: 4 },
  choice: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 12,
    paddingVertical: 12,
    paddingHorizontal: 12,
    borderRadius: 10,
    backgroundColor: 'rgba(255,255,255,0.06)',
  },
  choiceDot: { width: 14, height: 14, borderRadius: 7 },
  skip: { alignItems: 'center', paddingVertical: 8 },
});
