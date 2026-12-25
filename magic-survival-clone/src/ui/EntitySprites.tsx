/**
 * Overlay of real PNG sprites for player + enemies.
 * Positions match the WebGL camera (zoom = min(w,h)/26, cam = player).
 */
import { Image, StyleSheet, View, useWindowDimensions } from 'react-native';

import type { Game } from '../game/engine';
import { ENEMY_FRAMES, PLAYER_ATTACK, PLAYER_IDLE, PLAYER_WALK } from '../render/sprites';

type Props = {
  game: Game | null;
  active: boolean;
};

export function EntitySprites({ game, active }: Props) {
  const { width: w, height: h } = useWindowDimensions();
  const zoom = Math.min(w, h) / 26;

  if (!active || !game || game.status === 'lost' || game.status === 'won') return null;

  const camX = game.player.x;
  const camY = game.player.y;
  const moving = Math.hypot(game.player.vx, game.player.vy) > 0.4;
  const attacking = game.magics.some((m) => m.cd > 0.01);

  let playerSrc = PLAYER_IDLE;
  if (attacking) {
    playerSrc = PLAYER_ATTACK[Math.floor(game.time * 8) % PLAYER_ATTACK.length];
  } else if (moving) {
    playerSrc = PLAYER_WALK[Math.floor(game.time * 10) % PLAYER_WALK.length];
  }

  const toScreen = (wx: number, wy: number) => {
    const sx = (wx - camX) * zoom + w / 2;
    const sy = h / 2 - (wy - camY) * zoom;
    return { sx, sy };
  };

  const playerSize = zoom * 1.5;
  const { sx: psx, sy: psy } = toScreen(game.player.x, game.player.y);

  return (
    <View style={StyleSheet.absoluteFill} pointerEvents="none">
      {game.enemies.map((e, i) => {
        if (e.hp <= 0) return null;
        const frames = ENEMY_FRAMES[e.kind as keyof typeof ENEMY_FRAMES] ?? ENEMY_FRAMES.swarm;
        const fi = Math.floor(game.time * 6 + e.x * 3) % frames.length;
        const { sx, sy } = toScreen(e.x, e.y);
        const size = Math.max(20, e.radius * zoom * 2.6);
        if (sx < -50 || sy < -50 || sx > w + 50 || sy > h + 50) return null;
        return (
          <Image
            key={`e-${i}`}
            source={frames[fi]}
            style={{
              position: 'absolute',
              left: sx - size / 2,
              top: sy - size / 2,
              width: size,
              height: size,
              opacity: e.flash > 0 ? 0.45 : 1,
            }}
            resizeMode="contain"
          />
        );
      })}
      <Image
        source={playerSrc}
        style={{
          position: 'absolute',
          left: psx - playerSize / 2,
          top: psy - playerSize / 2,
          width: playerSize,
          height: playerSize,
          opacity: game.player.iframe > 0 ? 0.5 : 1,
        }}
        resizeMode="contain"
      />
    </View>
  );
}
