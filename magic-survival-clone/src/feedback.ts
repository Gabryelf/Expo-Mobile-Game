import { createAudioPlayer, setAudioModeAsync, type AudioPlayer } from 'expo-audio';
import * as Haptics from 'expo-haptics';
import { Platform } from 'react-native';

import type { GameEvent } from './game/engine';

const FILES = {
  good: require('../assets/sounds/good.wav'),
  bad: require('../assets/sounds/bad.wav'),
  barrel: require('../assets/sounds/barrel.wav'),
  explosion: require('../assets/sounds/explosion.wav'),
  weapon: require('../assets/sounds/weapon.wav'),
  splat: require('../assets/sounds/splat.wav'),
  hurt: require('../assets/sounds/hurt.wav'),
  boss: require('../assets/sounds/boss.wav'),
  win: require('../assets/sounds/win.wav'),
  lose: require('../assets/sounds/lose.wav'),
  tap: require('../assets/sounds/tap.wav'),
};
type Sound = keyof typeof FILES;

const MIX: Record<Sound, [number, number]> = {
  good: [0.7, 80],
  bad: [0.7, 200],
  barrel: [0.7, 80],
  explosion: [0.8, 120],
  weapon: [0.8, 80],
  splat: [0.35, 110],
  hurt: [0.45, 140],
  boss: [0.9, 500],
  win: [0.8, 500],
  lose: [0.8, 500],
  tap: [0.5, 30],
};

const BY_EVENT: Partial<Record<GameEvent, Sound>> = {
  kill: 'splat',
  hurt: 'hurt',
  levelup: 'good',
  pickup: 'good',
  boss: 'boss',
  elite: 'weapon',
  chest: 'barrel',
  lost: 'lose',
  cast: 'weapon',
};

class Feedback {
  private enabled = true;
  private firing = false;
  private fire: AudioPlayer | null = null;
  private readonly players = new Map<Sound, { list: AudioPlayer[]; next: number; last: number }>();
  private lastBuzz = 0;

  load() {
    if (this.players.size > 0) return;
    try {
      setAudioModeAsync({ playsInSilentMode: false, interruptionMode: 'mixWithOthers' }).catch(() => {});
      for (const name of Object.keys(FILES) as Sound[]) {
        const copies = name === 'splat' || name === 'hurt' || name === 'good' ? 3 : 1;
        const list = Array.from({ length: copies }, () => {
          const player = createAudioPlayer(FILES[name]);
          player.volume = MIX[name][0];
          return player;
        });
        this.players.set(name, { list, next: 0, last: 0 });
      }
      this.fire = createAudioPlayer(require('../assets/sounds/fire.wav'));
      this.fire.loop = true;
      this.fire.volume = 0.22;
    } catch {
    }
  }

  setEnabled(enabled: boolean) {
    this.enabled = enabled;
    if (!enabled) this.setFiring(false);
  }

  setFiring(firing: boolean) {
    const wanted = firing && this.enabled;
    if (wanted === this.firing) return;
    this.firing = wanted;
    try {
      if (wanted) this.fire?.play();
      else this.fire?.pause();
    } catch {}
  }

  play(name: Sound) {
    if (!this.enabled) return;
    const entry = this.players.get(name);
    const now = Date.now();
    if (!entry || now - entry.last < MIX[name][1]) return;
    entry.last = now;
    const player = entry.list[entry.next];
    entry.next = (entry.next + 1) % entry.list.length;
    try {
      player.seekTo(0).catch(() => {});
      player.play();
    } catch {}
  }

  event(event: GameEvent) {
    const sound = BY_EVENT[event];
    if (sound) this.play(sound);
    if (event === 'lost') this.buzz('strong');
    else if (event === 'levelup' || event === 'boss') this.buzz('win');
    else if (event === 'hurt' || event === 'kill') this.buzz('light');
  }

  private buzz(kind: 'light' | 'strong' | 'win') {
    const now = Date.now();
    if (Platform.OS === 'web' || now - this.lastBuzz < 120) return;
    this.lastBuzz = now;
    const done =
      kind === 'win'
        ? Haptics.notificationAsync(Haptics.NotificationFeedbackType.Success)
        : Haptics.impactAsync(
            kind === 'strong' ? Haptics.ImpactFeedbackStyle.Heavy : Haptics.ImpactFeedbackStyle.Light
          );
    done.catch(() => {});
  }
}

export const feedback = new Feedback();
