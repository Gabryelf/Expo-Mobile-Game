import { useState } from 'react';
import { StyleSheet, Text, View, Pressable, ScrollView } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

import type { Choice, OwnedMagic } from '../game/engine';
import {
  ARTIFACTS,
  FUSIONS,
  MAGICS,
  PASSIVES,
  RARITY_COLOR,
  RARITY_LABEL,
  type ArtifactId,
  type MagicId,
} from '../game/config';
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
  currency: number;
  magics: OwnedMagic[];
  artifacts: ArtifactId[];
  magicSlots: number;
  bossWave: number;
  inArena: boolean;
};

type Props = {
  hud: HudState;
  paused: boolean;
  choices: Choice[] | null;
  choiceMode: 'levelup' | 'chest' | 'merchant' | null;
  onPause: () => void;
  onResume: () => void;
  onQuit: () => void;
  onChoose: (index: number) => void;
  onSkip: () => void;
  onRemoveMagic: (id: MagicId) => void;
  onBuy?: (index: number) => void;
  onCloseShop?: () => void;
  onFuse?: (a: MagicId, b: MagicId) => void;
};

function fmtTime(t: number) {
  const m = Math.floor(t / 60);
  const s = Math.floor(t % 60);
  return `${m}:${s.toString().padStart(2, '0')}`;
}

/** Circular boss timer: fills gray→white; full+red while boss alive. Hand shows progress. */
function BossMeter({ progress, active }: { progress: number; active: boolean }) {
  const p = Math.max(0, Math.min(1, progress));
  const angle = p * 360;
  return (
    <View style={styles.bossMeter}>
      <View style={[styles.bossTrack]}>
        <View
          style={[
            styles.bossFill,
            {
              height: `${p * 100}%`,
              backgroundColor: active ? 'rgba(255,80,80,0.85)' : 'rgba(230,230,240,0.45)',
            },
          ]}
        />
      </View>
      <View
        style={[
          styles.bossHand,
          {
            transform: [{ rotate: `${angle}deg` }],
            backgroundColor: active ? '#FFCDD2' : '#ECEFF1',
          },
        ]}
      />
      <View style={styles.bossCenter} />
    </View>
  );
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
      color: colors.cyan,
      badge: `LV ${c.level}`,
    };
  }
  const def = ARTIFACTS[c.id];
  return {
    title: def.name,
    sub: def.desc,
    color: RARITY_COLOR[def.rarity],
    badge: RARITY_LABEL[def.rarity],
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
  onBuy,
  onCloseShop,
  onFuse,
}: Props) {
  const insets = useSafeAreaInsets();
  const [pauseTab, setPauseTab] = useState<'skills' | 'arts' | 'combos'>('skills');
  const [fuseA, setFuseA] = useState<MagicId | null>(null);

  const availableFusions = FUSIONS.filter((f) => {
    const a = hud.magics.find((m) => m.id === f.a);
    const b = hud.magics.find((m) => m.id === f.b);
    return a && b && a.level >= MAGICS[f.a].maxLv && b.level >= MAGICS[f.b].maxLv;
  });

  return (
    <View style={styles.root} pointerEvents="box-none">
      <View style={[styles.top, { paddingTop: insets.top + 4 }]}>
        <View style={styles.leftMeta}>
          <Text style={text(11, colors.muted)}>
            HP {Math.ceil(hud.hp)}/{Math.ceil(hud.maxHp)}
          </Text>
          <View style={styles.barTrack}>
            <View style={[styles.barHp, { width: `${Math.max(0, Math.min(1, hud.hp / hud.maxHp)) * 100}%` }]} />
          </View>
          <Text style={text(11, colors.muted)}>
            LV {hud.level} · XP {Math.floor(hud.xp)}/{hud.xpNeed}
          </Text>
          <View style={styles.barTrack}>
            <View
              style={[styles.barXp, { width: `${Math.max(0, Math.min(1, hud.xp / Math.max(1, hud.xpNeed))) * 100}%` }]}
            />
          </View>
        </View>
        <View style={styles.centerMeta}>
          <Text style={text(20, colors.chalk)}>{fmtTime(hud.time)}</Text>
          <BossMeter
            progress={hud.inArena ? 1 : (hud.time % 240) / 240}
            active={!!hud.inArena}
          />
        </View>
        <View style={styles.rightMeta}>
          <Text style={text(14, colors.xp)}>
            ◈ {Number.isFinite(hud.currency) ? Math.floor(hud.currency) : 0}
          </Text>
          <Text style={text(10, colors.muted)}>валюта</Text>
          <Pressable style={styles.pauseBtn} onPress={onPause}>
            <Text style={text(14, colors.cyan)}>Ⅱ</Text>
          </Pressable>
        </View>
      </View>

      <View style={styles.skillBar}>
        {Array.from({ length: hud.magicSlots }).map((_, i) => {
          const m = hud.magics[i];
          if (!m) return <View key={i} style={styles.skillEmpty} />;
          return (
            <View key={m.id} style={styles.skillSlot}>
              <MagicIcon id={m.id} size={30} />
              <Text style={text(9, colors.muted)}>{m.level}</Text>
            </View>
          );
        })}
      </View>

      {/* Choices / Merchant */}
      {choices && choices.length > 0 ? (
        <View style={[styles.modal, { paddingBottom: insets.bottom + 12 }]}>
          <Text style={text(16, colors.chalk)}>
            {choiceMode === 'merchant'
              ? 'Торговец'
              : choiceMode === 'chest'
                ? 'Награда'
                : 'Level Up'}
          </Text>
          {choiceMode === 'merchant' ? (
            <Text style={[text(12, colors.muted), { marginBottom: 8 }]}>
              Валюта: ◈ {hud.currency} · купи или закрой
            </Text>
          ) : null}
          <ScrollView style={{ maxHeight: 360 }}>
            {choices.map((c, i) => {
              const L = choiceLabel(c);
              const price = c.type === 'artifact' && choiceMode === 'merchant' ? ARTIFACTS[c.id].price : 0;
              const canBuy = choiceMode !== 'merchant' || hud.currency >= price;
              return (
                <Pressable
                  key={i}
                  style={[styles.choice, !canBuy && { opacity: 0.45 }]}
                  onPress={() => {
                    if (choiceMode === 'merchant') onBuy?.(i);
                    else onChoose(i);
                  }}
                >
                  <View style={{ flexDirection: 'row', alignItems: 'center', gap: 10 }}>
                    {c.type === 'magic' ? <MagicIcon id={c.id} size={36} /> : null}
                    {c.type === 'passive' ? <PassiveIcon id={c.id} size={36} /> : null}
                    {c.type === 'artifact' ? <ArtifactIcon id={c.id} size={36} /> : null}
                    <View style={{ flex: 1 }}>
                      <Text style={text(14, colors.chalk)}>{L.title}</Text>
                      <Text style={text(11, colors.muted)} numberOfLines={3}>
                        {L.sub}
                      </Text>
                    </View>
                    <Text style={text(11, L.color)}>
                      {choiceMode === 'merchant' ? `◈ ${price}` : L.badge}
                    </Text>
                  </View>
                </Pressable>
              );
            })}
          </ScrollView>
          {choiceMode === 'merchant' ? (
            <Pressable style={styles.choice} onPress={onCloseShop}>
              <Text style={text(14, colors.cyan)}>Закрыть магазин</Text>
            </Pressable>
          ) : (
            <Pressable style={styles.choice} onPress={onSkip}>
              <Text style={text(13, colors.muted)}>Пропустить</Text>
            </Pressable>
          )}
        </View>
      ) : null}

      {/* Pause with tabs */}
      {paused && !choices ? (
        <View style={[styles.modal, { paddingBottom: insets.bottom + 12 }]}>
          <Text style={text(18, colors.chalk)}>Пауза</Text>
          <View style={styles.tabs}>
            {(
              [
                ['skills', 'Скиллы'],
                ['arts', 'Артефакты'],
                ['combos', 'Комбо'],
              ] as const
            ).map(([id, label]) => (
              <Pressable key={id} onPress={() => setPauseTab(id)} style={[styles.tab, pauseTab === id && styles.tabOn]}>
                <Text style={text(12, pauseTab === id ? colors.cyan : colors.muted)}>{label}</Text>
              </Pressable>
            ))}
          </View>

          <ScrollView style={{ maxHeight: 320 }}>
            {pauseTab === 'skills' &&
              hud.magics.map((m) => {
                const def = MAGICS[m.id];
                return (
                  <View key={m.id} style={styles.row}>
                    <MagicIcon id={m.id} size={36} />
                    <View style={{ flex: 1 }}>
                      <Text style={text(13, colors.chalk)}>
                        {def.name} · Lv {m.level}/{def.maxLv}
                      </Text>
                      <Text style={text(11, colors.muted)} numberOfLines={3}>
                        {def.desc}
                      </Text>
                    </View>
                    {hud.magics.length > 1 ? (
                      <Pressable onPress={() => onRemoveMagic(m.id)}>
                        <Text style={text(11, colors.danger)}>Убрать</Text>
                      </Pressable>
                    ) : null}
                  </View>
                );
              })}

            {pauseTab === 'arts' &&
              (hud.artifacts.length === 0 ? (
                <Text style={text(12, colors.muted)}>Пока нет артефактов</Text>
              ) : (
                hud.artifacts.map((id) => {
                  const a = ARTIFACTS[id];
                  return (
                    <View key={id} style={styles.row}>
                      <ArtifactIcon id={id} size={36} />
                      <View style={{ flex: 1 }}>
                        <Text style={text(13, colors.chalk)}>{a.name}</Text>
                        <Text style={text(10, RARITY_COLOR[a.rarity])}>{RARITY_LABEL[a.rarity]}</Text>
                        <Text style={text(11, colors.muted)}>{a.desc}</Text>
                      </View>
                    </View>
                  );
                })
              ))}

            {pauseTab === 'combos' && (
              <>
                <Text style={[text(12, colors.muted), { marginBottom: 8 }]}>
                  Слияние: оба скилла на макс. уровне. Тап по первому, затем по второму.
                </Text>
                {FUSIONS.map((f) => {
                  const ready = availableFusions.some((x) => x.result === f.result);
                  return (
                    <View key={f.result} style={[styles.row, !ready && { opacity: 0.45 }]}>
                      <MagicIcon id={f.a} size={28} />
                      <Text style={text(12, colors.muted)}>+</Text>
                      <MagicIcon id={f.b} size={28} />
                      <Text style={text(12, colors.muted)}>=</Text>
                      <MagicIcon id={f.result} size={28} />
                      <View style={{ flex: 1 }}>
                        <Text style={text(12, colors.chalk)}>{f.name}</Text>
                        <Text style={text(10, colors.muted)} numberOfLines={2}>
                          {f.desc}
                        </Text>
                      </View>
                      {ready && onFuse ? (
                        <Pressable
                          onPress={() => onFuse(f.a, f.b)}
                          style={{ padding: 6, backgroundColor: 'rgba(94,234,212,0.15)', borderRadius: 8 }}
                        >
                          <Text style={text(11, colors.cyan)}>Слить</Text>
                        </Pressable>
                      ) : null}
                    </View>
                  );
                })}
                <Text style={[text(11, colors.muted), { marginTop: 12 }]}>
                  Убер на 100 уровне: если родная магия класса на максимуме — она становится уникальной формой.
                </Text>
              </>
            )}
          </ScrollView>

          <Pressable style={[styles.choice, { marginTop: 10 }]} onPress={onResume}>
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
  centerMeta: { alignItems: 'center', minWidth: 72, gap: 4 },
  bossMeter: {
    width: 26,
    height: 26,
    borderRadius: 13,
    alignItems: 'center',
    justifyContent: 'center',
  },
  bossTrack: {
    position: 'absolute',
    width: 26,
    height: 26,
    borderRadius: 13,
    borderWidth: 2,
    borderColor: 'rgba(255,255,255,0.25)',
    backgroundColor: 'rgba(0,0,0,0.4)',
    overflow: 'hidden',
  },
  bossFill: {
    position: 'absolute',
    left: 0,
    right: 0,
    bottom: 0,
  },
  bossHand: {
    position: 'absolute',
    width: 2,
    height: 10,
    borderRadius: 1,
    top: 3,
    // rotation around center of meter
  },
  bossCenter: {
    width: 5,
    height: 5,
    borderRadius: 3,
    backgroundColor: 'rgba(255,255,255,0.7)',
  },
  rightMeta: { alignItems: 'flex-end', minWidth: 56, gap: 2 },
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
  modal: {
    ...panel,
    marginHorizontal: 16,
    marginTop: 24,
    padding: 14,
    maxHeight: '78%',
  },
  choice: {
    paddingVertical: 10,
    paddingHorizontal: 10,
    borderRadius: 10,
    borderWidth: 1,
    borderColor: 'rgba(255,255,255,0.08)',
    marginTop: 8,
    backgroundColor: 'rgba(0,0,0,0.25)',
  },
  tabs: { flexDirection: 'row', gap: 8, marginVertical: 10 },
  tab: {
    paddingVertical: 6,
    paddingHorizontal: 12,
    borderRadius: 8,
    borderWidth: 1,
    borderColor: 'rgba(255,255,255,0.1)',
  },
  tabOn: { borderColor: colors.cyan, backgroundColor: 'rgba(94,234,212,0.1)' },
  row: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
    marginBottom: 10,
    paddingBottom: 8,
    borderBottomWidth: StyleSheet.hairlineWidth,
    borderBottomColor: 'rgba(255,255,255,0.06)',
  },
});
