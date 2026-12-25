import { StyleSheet, Text, View, Pressable, ScrollView } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

import type { Choice, OwnedMagic } from '../game/engine';
import { ARTIFACTS, MAGICS, PASSIVES, type ArtifactId, type MagicId } from '../game/config';
import { ArtifactIcon, MagicIcon, PassiveIcon } from './Icons';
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
  artifacts: ArtifactId[];
  magicSlots: number;
};

type Props = {
  hud: HudState;
  paused: boolean;
  choices: Choice[] | null;
  choiceMode: 'levelup' | 'chest' | null;
  onPause: () => void;
  onResume: () => void;
  onQuit: () => void;
  onChoose: (index: number) => void;
  onSkip: () => void;
  onRemoveMagic: (id: MagicId) => void;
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
  if (c.type === 'passive') {
    const def = PASSIVES[c.id];
    return {
      title: def.name,
      sub: `Lv ${c.level}  ·  ${def.desc}`,
      color: colors.passive,
      badge: 'PASSIVE',
    };
  }
  const def = ARTIFACTS[c.id];
  return {
    title: def.name,
    sub: def.desc,
    color: def.color,
    badge: 'ITEM',
  };
}

export function Hud({
  hud,
  paused,
  choices,
  choiceMode,
  onPause,
  onResume,
  onQuit,
  onChoose,
  onSkip,
  onRemoveMagic,
}: Props) {
  const insets = useSafeAreaInsets();
  const hpPct = hud.maxHp > 0 ? Math.max(0, Math.min(1, hud.hp / hud.maxHp)) : 0;
  const xpPct = hud.xpNeed > 0 ? Math.max(0, Math.min(1, hud.xp / hud.xpNeed)) : 0;

  return (
    <View style={[styles.root, { paddingTop: insets.top + 6 }]} pointerEvents="box-none">
      <View style={styles.top} pointerEvents="box-none">
        <View style={styles.leftMeta}>
          <Text style={text(10, colors.muted)}>HP {Math.ceil(hud.hp)}/{Math.ceil(hud.maxHp)}</Text>
          <View style={styles.barTrack}>
            <View style={[styles.barHp, { width: `${hpPct * 100}%` }]} />
          </View>
          <Text style={text(10, colors.muted)}>XP</Text>
          <View style={styles.barTrack}>
            <View style={[styles.barXp, { width: `${xpPct * 100}%` }]} />
          </View>
        </View>

        <View style={styles.centerMeta}>
          <Text style={text(20, colors.chalk)}>{fmtTime(hud.time)}</Text>
          <Text style={text(11, colors.cyan)}>Lv {hud.level}</Text>
        </View>

        <View style={styles.rightMeta}>
          <Text style={text(12, colors.muted)}>{hud.kills}</Text>
          <Text style={text(10, colors.muted)}>kills</Text>
          <Pressable onPress={onPause} style={styles.pauseBtn} hitSlop={14}>
            <Text style={text(13, colors.cyan)}>❚❚</Text>
          </Pressable>
        </View>
      </View>

      {/* Skill bar */}
      {!choices && (
        <View style={styles.skillBar} pointerEvents="none">
          {Array.from({ length: hud.magicSlots }).map((_, i) => {
            const m = hud.magics[i];
            if (!m) {
              return <View key={`empty-${i}`} style={styles.skillEmpty} />;
            }
            const def = MAGICS[m.id];
            const cdPct = Math.max(0, Math.min(1, m.cd / Math.max(0.01, def.cd)));
            return (
              <View key={m.id} style={styles.skillSlot}>
                <View style={{ position: 'relative' }}>
                  <MagicIcon id={m.id} size={30} />
                  {cdPct > 0.05 && (
                    <View style={[styles.skillCd, { height: `${cdPct * 100}%` }]} />
                  )}
                </View>
                <Text style={text(9, colors.chalk)}>{m.level}</Text>
              </View>
            );
          })}
          {hud.artifacts.slice(0, 4).map((id) => (
            <ArtifactIcon key={id} id={id} size={22} />
          ))}
        </View>
      )}

      {/* Level-up / Chest modal */}
      {choices && choices.length > 0 ? (
        <View style={[styles.modal, panel, { top: insets.top + 64 }]}>
          <Text style={[text(12, colors.cyan), styles.modalEyebrow]}>
            {choiceMode === 'chest' ? 'CHEST' : 'LEVEL UP'}
          </Text>
          <Text style={[text(18, colors.chalk), styles.modalTitle]}>
            {choiceMode === 'chest' ? 'Артефакт' : 'Выбери силу'}
          </Text>
          {choices.map((c, i) => {
            const lab = choiceLabel(c);
            return (
              <Pressable key={i} style={styles.choice} onPress={() => onChoose(i)}>
                {c.type === 'magic' ? (
                  <MagicIcon id={c.id} size={36} />
                ) : c.type === 'passive' ? (
                  <PassiveIcon id={c.id} size={36} />
                ) : (
                  <ArtifactIcon id={c.id} size={36} />
                )}
                <View style={{ flex: 1 }}>
                  <View style={styles.choiceHead}>
                    <Text style={text(14, colors.chalk)}>{lab.title}</Text>
                    <Text style={text(10, lab.color)}>{lab.badge}</Text>
                  </View>
                  <Text style={text(11, colors.muted)} numberOfLines={2}>
                    {lab.sub}
                  </Text>
                </View>
              </Pressable>
            );
          })}
          <Pressable onPress={onSkip} style={styles.skip}>
            <Text style={text(12, colors.muted)}>
              {choiceMode === 'chest' ? 'Закрыть' : 'Пропустить  ·  +20% XP'}
            </Text>
          </Pressable>
        </View>
      ) : null}

      {/* Pause + skill manage */}
      {paused && !choices ? (
        <View style={[styles.modal, panel, { top: insets.top + 70, maxHeight: '70%' }]}>
          <Text style={[text(20, colors.chalk), styles.modalTitle]}>Пауза</Text>

          <Text style={[text(11, colors.cyan), { marginBottom: 6 }]}>
            МАГИИ ({hud.magics.length}/{hud.magicSlots})
          </Text>
          <ScrollView style={{ maxHeight: 160 }} showsVerticalScrollIndicator={false}>
            {hud.magics.map((m) => {
              const def = MAGICS[m.id];
              return (
                <View key={m.id} style={styles.manageRow}>
                  <MagicIcon id={m.id} size={28} />
                  <View style={{ flex: 1 }}>
                    <Text style={text(13, colors.chalk)}>
                      {def.name} · Lv {m.level}
                    </Text>
                    <Text style={text(10, colors.muted)} numberOfLines={2}>
                      {def.desc}
                    </Text>
                  </View>
                  {hud.magics.length > 1 ? (
                    <Pressable onPress={() => onRemoveMagic(m.id)} hitSlop={8}>
                      <Text style={text(12, colors.danger)}>Убрать</Text>
                    </Pressable>
                  ) : null}
                </View>
              );
            })}
          </ScrollView>

          {hud.artifacts.length > 0 ? (
            <>
              <Text style={[text(11, colors.cyan), { marginTop: 10, marginBottom: 6 }]}>АРТЕФАКТЫ</Text>
              {hud.artifacts.map((id) => (
                <Text key={id} style={text(12, colors.muted)}>
                  · {ARTIFACTS[id].name}
                </Text>
              ))}
            </>
          ) : null}

          <Pressable style={[styles.choice, { marginTop: 12 }]} onPress={onResume}>
            <Text style={text(15, colors.cyan)}>Продолжить</Text>
          </Pressable>
          <Pressable style={styles.choice} onPress={onQuit}>
            <Text style={text(15, colors.danger)}>Выйти в меню</Text>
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
    paddingHorizontal: 12,
    gap: 8,
  },
  leftMeta: { flex: 1, gap: 2 },
  barTrack: {
    height: 6,
    borderRadius: 3,
    backgroundColor: 'rgba(255,255,255,0.08)',
    overflow: 'hidden',
  },
  barHp: { height: '100%', backgroundColor: colors.hp },
  barXp: { height: '100%', backgroundColor: colors.xp },
  centerMeta: { alignItems: 'center', minWidth: 64 },
  rightMeta: { alignItems: 'flex-end', minWidth: 52, gap: 2 },
  pauseBtn: {
    marginTop: 4,
    width: 32,
    height: 32,
    borderRadius: 16,
    borderWidth: 1,
    borderColor: colors.cyanDim,
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: 'rgba(0,0,0,0.35)',
  },
  skillBar: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
    paddingHorizontal: 12,
    marginTop: 8,
  },
  skillSlot: { alignItems: 'center', gap: 2 },
  skillEmpty: {
    width: 30,
    height: 30,
    borderRadius: 8,
    borderWidth: 1,
    borderColor: 'rgba(255,255,255,0.1)',
    borderStyle: 'dashed',
  },
  skillIcon: {
    width: 30,
    height: 30,
    borderRadius: 8,
    borderWidth: 2,
    alignItems: 'center',
    justifyContent: 'center',
    overflow: 'hidden',
    backgroundColor: 'rgba(0,0,0,0.45)',
  },
  skillFill: { width: 12, height: 12, borderRadius: 6 },
  skillCd: {
    position: 'absolute',
    left: 0,
    right: 0,
    bottom: 0,
    backgroundColor: 'rgba(0,0,0,0.55)',
  },
  artChip: {
    width: 18,
    height: 18,
    borderRadius: 9,
    backgroundColor: 'rgba(255,255,255,0.06)',
    alignItems: 'center',
    justifyContent: 'center',
  },
  artDot: { width: 8, height: 8, borderRadius: 4 },
  modal: {
    position: 'absolute',
    left: 14,
    right: 14,
    padding: 14,
    gap: 7,
  },
  modalEyebrow: { textAlign: 'center', letterSpacing: 2 },
  modalTitle: { textAlign: 'center', marginBottom: 4 },
  choice: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 10,
    paddingVertical: 11,
    paddingHorizontal: 11,
    borderRadius: 12,
    backgroundColor: 'rgba(255,255,255,0.04)',
    borderWidth: 1,
    borderColor: 'rgba(255,255,255,0.06)',
  },
  choiceIcon: {
    width: 34,
    height: 34,
    borderRadius: 17,
    borderWidth: 2,
    alignItems: 'center',
    justifyContent: 'center',
  },
  choiceIconFill: { width: 12, height: 12, borderRadius: 6 },
  choiceHead: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 2,
  },
  skip: { alignItems: 'center', paddingVertical: 8 },
  manageRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 10,
    paddingVertical: 8,
    borderBottomWidth: StyleSheet.hairlineWidth,
    borderBottomColor: 'rgba(255,255,255,0.06)',
  },
  manageDot: { width: 10, height: 10, borderRadius: 5 },
});
