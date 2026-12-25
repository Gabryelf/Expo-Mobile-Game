import { View, StyleSheet } from 'react-native';
import type { ArtifactId, MagicId, PassiveId } from '../game/config';
import { ARTIFACTS, MAGICS, PASSIVES } from '../game/config';

/** Vector-ish glyph icons (no external assets) — distinct per skill */

type Size = number;

function Box({
  size,
  color,
  children,
  border,
}: {
  size: Size;
  color: string;
  children?: React.ReactNode;
  border?: string;
}) {
  return (
    <View
      style={{
        width: size,
        height: size,
        borderRadius: size * 0.22,
        backgroundColor: 'rgba(0,0,0,0.45)',
        borderWidth: 2,
        borderColor: border ?? color,
        alignItems: 'center',
        justifyContent: 'center',
        overflow: 'hidden',
      }}
    >
      {children}
    </View>
  );
}

function Dot({ color, s, style }: { color: string; s: number; style?: object }) {
  return (
    <View
      style={[
        {
          width: s,
          height: s,
          borderRadius: s / 2,
          backgroundColor: color,
        },
        style,
      ]}
    />
  );
}

export function MagicIcon({ id, size = 32 }: { id: MagicId; size?: number }) {
  const c = MAGICS[id].color;
  const s = size;
  switch (id) {
    case 'bolt':
      return (
        <Box size={s} color={c}>
          <View style={{ width: s * 0.12, height: s * 0.55, backgroundColor: c, transform: [{ rotate: '25deg' }] }} />
          <View style={{ position: 'absolute', width: s * 0.12, height: s * 0.35, backgroundColor: '#fff', opacity: 0.5, transform: [{ rotate: '25deg' }] }} />
        </Box>
      );
    case 'fireball':
      return (
        <Box size={s} color={c}>
          <Dot color={c} s={s * 0.45} />
          <Dot color="#FFE08A" s={s * 0.2} style={{ position: 'absolute' }} />
        </Box>
      );
    case 'electric':
      return (
        <Box size={s} color={c}>
          <View style={{ width: s * 0.55, height: s * 0.55, borderRadius: s * 0.28, borderWidth: 2, borderColor: c }} />
          <Dot color={c} s={s * 0.12} style={{ position: 'absolute' }} />
        </Box>
      );
    case 'satellite':
      return (
        <Box size={s} color={c}>
          <Dot color="#889" s={s * 0.18} />
          <Dot color={c} s={s * 0.14} style={{ position: 'absolute', top: s * 0.12, right: s * 0.12 }} />
          <Dot color={c} s={s * 0.14} style={{ position: 'absolute', bottom: s * 0.12, left: s * 0.12 }} />
        </Box>
      );
    case 'spirit':
      return (
        <Box size={s} color={c}>
          <Dot color={c} s={s * 0.4} />
          <Dot color="#fff" s={s * 0.1} style={{ position: 'absolute', top: s * 0.28, left: s * 0.28, opacity: 0.8 }} />
          <Dot color="#fff" s={s * 0.1} style={{ position: 'absolute', top: s * 0.28, right: s * 0.28, opacity: 0.8 }} />
        </Box>
      );
    case 'blizzard':
      return (
        <Box size={s} color={c}>
          <Dot color={c} s={s * 0.16} style={{ position: 'absolute', top: s * 0.2, left: s * 0.35 }} />
          <Dot color={c} s={s * 0.14} style={{ position: 'absolute', top: s * 0.4, left: s * 0.2 }} />
          <Dot color={c} s={s * 0.14} style={{ position: 'absolute', top: s * 0.4, right: s * 0.2 }} />
          <Dot color="#fff" s={s * 0.1} style={{ position: 'absolute', bottom: s * 0.22, left: s * 0.4, opacity: 0.7 }} />
        </Box>
      );
    case 'arcane':
      return (
        <Box size={s} color={c}>
          <View style={{ width: s * 0.7, height: s * 0.1, backgroundColor: c, borderRadius: 2 }} />
          <View style={{ position: 'absolute', width: s * 0.1, height: s * 0.55, backgroundColor: c, borderRadius: 2 }} />
        </Box>
      );
    case 'meteor':
      return (
        <Box size={s} color={c}>
          <Dot color={c} s={s * 0.35} style={{ position: 'absolute', top: s * 0.15 }} />
          <View style={{ position: 'absolute', bottom: s * 0.18, width: s * 0.08, height: s * 0.28, backgroundColor: '#FFAA66', transform: [{ rotate: '20deg' }] }} />
        </Box>
      );
    case 'laser':
      return (
        <Box size={s} color={c}>
          <View style={{ width: s * 0.75, height: s * 0.1, backgroundColor: c, borderRadius: 2 }} />
          <Dot color="#fff" s={s * 0.12} style={{ position: 'absolute', left: s * 0.15 }} />
        </Box>
      );
    case 'orb':
      return (
        <Box size={s} color={c}>
          <View style={{ width: s * 0.45, height: s * 0.45, borderRadius: s * 0.22, borderWidth: 2, borderColor: c }} />
          <Dot color={c} s={s * 0.15} style={{ position: 'absolute' }} />
        </Box>
      );
    default:
      return (
        <Box size={s} color={c}>
          <Dot color={c} s={s * 0.35} />
        </Box>
      );
  }
}

export function PassiveIcon({ id, size = 32 }: { id: PassiveId; size?: number }) {
  const c = '#7DDEA0';
  return (
    <Box size={size} color={c} border={c}>
      <Dot color={c} s={size * 0.35} />
      <View
        style={{
          position: 'absolute',
          width: size * 0.5,
          height: 2,
          backgroundColor: c,
          opacity: 0.8,
        }}
      />
    </Box>
  );
}

export function ArtifactIcon({ id, size = 32 }: { id: ArtifactId; size?: number }) {
  const c = ARTIFACTS[id]?.color ?? '#F5D76E';
  return (
    <Box size={size} color={c} border={c}>
      <View
        style={{
          width: size * 0.4,
          height: size * 0.4,
          borderRadius: 3,
          backgroundColor: c,
          transform: [{ rotate: '45deg' }],
        }}
      />
    </Box>
  );
}
