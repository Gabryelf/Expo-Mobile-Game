/**
 * Magic Survival core engine.
 * Top-down auto-attack survival. Pure simulation, no React / GL.
 */

import {
  ALTAR_INTERVAL,
  ARTIFACTS,
  BOSS_INTERVAL,
  CHEST_INTERVAL,
  CLASSES,
  ELITE_INTERVAL,
  ENEMIES,
  enemyScale,
  HEART_HEAL,
  MAGICS,
  magicScale,
  MAX_ENEMIES,
  MAX_LEVEL,
  MAX_MAGIC_SLOTS,
  ORB_RADIUS,
  ORB_XP,
  PASSIVES,
  PLAYER_BASE_HP,
  PLAYER_BASE_PICKUP,
  PLAYER_BASE_SPEED,
  PLAYER_IFRAME,
  PLAYER_RADIUS,
  SPAWN_BASE_RATE,
  SPAWN_RATE_GROWTH,
  xpForLevel,
  type ArtifactId,
  type ClassId,
  type LocationId,
  LOCATIONS,
  type EnemyKind,
  type MagicId,
  type OrbSize,
  type PassiveId,
  type ResearchState,
  emptyResearch,
} from './config';

// Re-export list of magic ids for convenience
const ALL_MAGIC_IDS = (Object.keys(MAGICS) as MagicId[]).filter(
  (id) => !id.startsWith('uber_') && !['firestorm','stormbolt','icespirit','voidbeam','orbitnova'].includes(id)
);
const ALL_PASSIVE_IDS = Object.keys(PASSIVES) as PassiveId[];

// ─── Types ───────────────────────────────────────────────────────────────────

export type GameEvent =
  | 'kill'
  | 'hurt'
  | 'levelup'
  | 'pickup'
  | 'boss'
  | 'elite'
  | 'chest'
  | 'lost'
  | 'cast';

export type Choice =
  | { type: 'magic'; id: MagicId; level: number }
  | { type: 'passive'; id: PassiveId; level: number }
  | { type: 'artifact'; id: ArtifactId };

export type Player = {
  x: number;
  y: number;
  vx: number;
  vy: number;
  hp: number;
  maxHp: number;
  speed: number;
  pickup: number;
  iframe: number;
  level: number;
  xp: number;
  xpNeed: number;
  facing: number;
};

export type Enemy = {
  id: number;
  kind: EnemyKind;
  x: number;
  y: number;
  hp: number;
  maxHp: number;
  speed: number;
  radius: number;
  damage: number;
  xp: number;
  score: number;
  slow: number; // remaining slow duration
  flash: number;
};

export type Projectile = {
  id: number;
  magic: MagicId;
  x: number;
  y: number;
  vx: number;
  vy: number;
  dmg: number;
  radius: number;
  life: number;
  pierce: number;
  homing: boolean;
  explode: boolean;
  explodeR: number;
  bounce: number;
  owner: 'player' | 'spirit' | 'enemy';
};

export type Aura = {
  id: number;
  magic: MagicId;
  x: number;
  y: number;
  radius: number;
  dmg: number;
  life: number;
  slow: number;
  tick: number;
};

export type Orbit = {
  magic: MagicId;
  angle: number;
  dist: number;
  radius: number;
  dmg: number;
};

export type Summon = {
  id: number;
  x: number;
  y: number;
  life: number;
  dmg: number;
  radius: number;
  cd: number;
  speed: number;
};

export type Orb = {
  id: number;
  x: number;
  y: number;
  size: OrbSize;
  xp: number;
  vx: number;
  vy: number;
  age: number;
};

export type Heart = {
  id: number;
  x: number;
  y: number;
  age: number;
};

export type Chest = {
  id: number;
  x: number;
  y: number;
  open: boolean;
  age: number;
};

export type Altar = {
  id: number;
  x: number;
  y: number;
  kind: 'elite' | 'treasure';
  age: number;
  claimed: boolean;
};

export type Particle = {
  x: number;
  y: number;
  vx: number;
  vy: number;
  life: number;
  color: string;
  size: number;
};

export type OwnedMagic = { id: MagicId; level: number; cd: number };
export type OwnedPassive = { id: PassiveId; level: number };

// ─── Helpers ─────────────────────────────────────────────────────────────────

const clamp = (v: number, a: number, b: number) => (v < a ? a : v > b ? b : v);
const len = (x: number, y: number) => Math.hypot(x, y) || 1;
const norm = (x: number, y: number): [number, number] => {
  const l = len(x, y);
  return [x / l, y / l];
};
const rand = (a: number, b: number) => a + Math.random() * (b - a);
const chance = (p: number) => Math.random() < p;

let nextId = 1;
const uid = () => nextId++;

// ─── Game ────────────────────────────────────────────────────────────────────

export class Game {
  status: 'playing' | 'levelup' | 'chest' | 'lost' = 'playing';
  time = 0;
  kills = 0;
  score = 0;
  gold = 0;

  player: Player;
  inputX = 0;
  inputY = 0;

  enemies: Enemy[] = [];
  projectiles: Projectile[] = [];
  auras: Aura[] = [];
  orbits: Orbit[] = [];
  summons: Summon[] = [];
  orbs: Orb[] = [];
  hearts: Heart[] = [];
  particles: Particle[] = [];

  magics: OwnedMagic[] = [];
  passives: OwnedPassive[] = [];
  artifacts: ArtifactId[] = [];
  choices: Choice[] = [];
  magicSlots = MAX_MAGIC_SLOTS;
  iframeBonus = 0;

  chests: Chest[] = [];
  altars: Altar[] = [];

  classId: ClassId;
  locationId: LocationId;
  research: ResearchState;

  // derived combat stats (recomputed on level-up / start)
  atkMul = 1;
  cdMul = 1;
  sizeMul = 1;
  xpMul = 1;
  armorMul = 1;
  regen = 0;

  private spawnAcc = 0;
  private eliteTimer = ELITE_INTERVAL;
  private bossTimer = BOSS_INTERVAL;
  private chestTimer = CHEST_INTERVAL * 0.6;
  private altarTimer = ALTAR_INTERVAL * 0.5;
  private events: GameEvent[] = [];
  private classDef;

  constructor(classId: ClassId = 'wizard', research: ResearchState = emptyResearch(), locationId: LocationId = 'forest') {
    this.classId = classId;
    this.locationId = locationId;
    this.research = { ...research };
    this.classDef = CLASSES.find((c) => c.id === classId) ?? CLASSES[0];

    const hp =
      (PLAYER_BASE_HP + this.research.hp * 8) * this.classDef.hpMul;
    this.player = {
      x: 0,
      y: 0,
      vx: 0,
      vy: 0,
      hp,
      maxHp: hp,
      speed: PLAYER_BASE_SPEED * this.classDef.spdMul * (1 + this.research.spd * 0.02),
      pickup: PLAYER_BASE_PICKUP,
      iframe: 0,
      level: 1 + this.research.startLv,
      xp: 0,
      xpNeed: xpForLevel(1 + this.research.startLv),
      facing: 0,
    };

    // starting magic
    this.magics.push({ id: this.classDef.startMagic, level: 1, cd: 0 });

    // extra free levels from research
    for (let i = 1; i < this.player.level; i++) {
      // grant random passive-ish boosts for start levels
      this.applyStartBoost();
    }

    this.recomputeStats();
    this.refreshOrbits();
  }

  private applyStartBoost() {
    // small permanent might from start level research
    const p = this.passives.find((x) => x.id === 'might');
    if (p) p.level = Math.min(PASSIVES.might.maxLv, p.level + 1);
    else this.passives.push({ id: 'might', level: 1 });
  }

  recomputeStats() {
    let atk = this.classDef.atkMul * (1 + this.research.atk * 0.03);
    let cd = 1 - this.research.cdr * 0.015;
    let size = 1;
    let xp = 1 + this.research.xp * 0.04;
    let armor = 1;
    let regen = 0;
    let speed = PLAYER_BASE_SPEED * this.classDef.spdMul * (1 + this.research.spd * 0.02);
    let pickup = PLAYER_BASE_PICKUP;
    let maxHp = (PLAYER_BASE_HP + this.research.hp * 8) * this.classDef.hpMul;

    for (const p of this.passives) {
      const def = PASSIVES[p.id];
      const v = def.perLevel * p.level;
      switch (p.id) {
        case 'might':
          atk *= 1 + v;
          break;
        case 'haste':
          cd *= 1 - v;
          break;
        case 'size':
          size *= 1 + v;
          break;
        case 'cooldown':
          cd *= 1 - v;
          break;
        case 'vitality':
          maxHp += v;
          break;
        case 'magnet':
          pickup *= 1 + v;
          break;
        case 'swift':
          speed *= 1 + v;
          break;
        case 'greed':
          xp *= 1 + v;
          break;
        case 'armor':
          armor *= 1 - v;
          break;
        case 'recovery':
          regen += v;
          break;
      }
    }

    // electro class gets free CDR
    if (this.classId === 'electro') cd *= 0.92;
    // astro gets free size
    if (this.classId === 'astro') size *= 1.1;

    // artifacts
    let iframeBonus = 0;
    this.magicSlots = MAX_MAGIC_SLOTS;
    for (const aid of this.artifacts) {
      switch (aid) {
        case 'forcefield':
          iframeBonus += 0.3;
          break;
        case 'magnetring':
          pickup *= 1.4;
          break;
        case 'bloodstone':
          maxHp += 40;
          regen += 1;
          break;
        case 'chronometer':
          cd *= 0.88;
          break;
        case 'spellbag':
          this.magicSlots += 1;
          break;
        case 'boots':
          speed *= 1.15;
          break;
        case 'crown':
          atk *= 1.18;
          break;
        case 'shield':
          armor *= 0.85;
          break;
        case 'embercore':
          atk *= 1.08; // global slight; fire synergy approximated
          break;
        case 'voidlens':
          size *= 1.15;
          break;
        case 'thornmail':
          armor *= 0.95;
          break;
        case 'manawell':
          cd *= 0.9;
          regen += 0.8;
          break;
      }
    }

    this.atkMul = atk;
    this.cdMul = Math.max(0.25, cd);
    this.sizeMul = size;
    this.xpMul = xp;
    this.armorMul = Math.max(0.2, armor);
    this.regen = regen;
    this.iframeBonus = iframeBonus;

    const ratio = this.player.hp / Math.max(1, this.player.maxHp);
    this.player.maxHp = maxHp;
    this.player.hp = clamp(maxHp * ratio, 1, maxHp);
    this.player.speed = speed;
    this.player.pickup = pickup;
  }

  /** Joystick input −1..1 */
  setInput(x: number, y: number) {
    if (!Number.isFinite(x)) x = 0;
    if (!Number.isFinite(y)) y = 0;
    const l = Math.hypot(x, y);
    if (l > 1) {
      x /= l;
      y /= l;
    }
    this.inputX = x;
    this.inputY = y;
  }

  pullEvents(): GameEvent[] {
    const e = this.events;
    this.events = [];
    return e;
  }

  private emit(ev: GameEvent) {
    this.events.push(ev);
  }

  // ─── Update ────────────────────────────────────────────────────────────────

  update(dt: number) {
    if (this.status === 'lost') return;
    if (this.status === 'levelup' || this.status === 'chest') return;

    this.time += dt;
    this.player.iframe = Math.max(0, this.player.iframe - dt);

    this.updatePlayer(dt);
    this.updateMagics(dt);
    this.updateProjectiles(dt);
    this.updateAuras(dt);
    this.updateOrbits(dt);
    this.updateSummons(dt);
    this.updateEnemies(dt);
    this.updateOrbs(dt);
    this.updateHearts(dt);
    this.updateChests(dt);
    this.updateAltars(dt);
    this.updateParticles(dt);
    this.updateBoss(dt);
    this.spawn(dt);
    this.regenTick(dt);
    this.checkCollisions();
  }

  private updatePlayer(dt: number) {
    const p = this.player;
    const ix = Number.isFinite(this.inputX) ? this.inputX : 0;
    const iy = Number.isFinite(this.inputY) ? this.inputY : 0;
    p.vx = ix * p.speed;
    p.vy = iy * p.speed;
    p.x += p.vx * dt;
    p.y += p.vy * dt;
    if (!Number.isFinite(p.x) || !Number.isFinite(p.y)) {
      p.x = 0;
      p.y = 0;
    }
    // soft world bound so camera never loses the run
    const B = 2000;
    if (p.x > B) p.x = B;
    if (p.x < -B) p.x = -B;
    if (p.y > B) p.y = B;
    if (p.y < -B) p.y = -B;
    if (p.vx !== 0 || p.vy !== 0) p.facing = Math.atan2(p.vy, p.vx);
  }

  private regenTick(dt: number) {
    if (this.regen > 0 && this.player.hp < this.player.maxHp) {
      this.player.hp = Math.min(this.player.maxHp, this.player.hp + this.regen * dt);
    }
  }

  // ─── Magics ────────────────────────────────────────────────────────────────

  private updateMagics(dt: number) {
    for (const m of this.magics) {
      m.cd -= dt;
      if (m.cd > 0) continue;
      this.cast(m);
      const def = MAGICS[m.id];
      const sc = magicScale(m.level);
      m.cd = def.cd * sc.cd * this.cdMul;
    }
  }

  private cast(m: OwnedMagic) {
    const def = MAGICS[m.id];
    const sc = magicScale(m.level);
    const dmg = def.dmg * sc.dmg * this.atkMul;
    const count = Math.max(1, Math.round(def.count * sc.count));
    const size = def.size * sc.size * this.sizeMul;
    const p = this.player;

    this.emit('cast');

    switch (def.kind) {
      case 'homing':
      case 'projectile':
      case 'beam': {
        const targets = this.nearestEnemies(count);
        for (let i = 0; i < count; i++) {
          let angle: number;
          let homing = def.kind === 'homing';
          if (targets[i]) {
            angle = Math.atan2(targets[i].y - p.y, targets[i].x - p.x);
          } else if (def.kind === 'beam') {
            angle = rand(0, Math.PI * 2);
          } else {
            angle = p.facing + rand(-0.3, 0.3);
          }
          const spd = def.speed || 12;
          this.projectiles.push({
            id: uid(),
            magic: m.id,
            x: p.x,
            y: p.y,
            vx: Math.cos(angle) * spd,
            vy: Math.sin(angle) * spd,
            dmg,
            radius: size,
            life: def.life,
            pierce: m.id === 'orb' ? 4 + m.level : m.id === 'laser' ? 0 : 1,
            homing,
            explode: m.id === 'fireball',
            explodeR: size * 2.8,
            bounce: m.id === 'orb' ? 3 : 0,
            owner: 'player',
          });
        }
        break;
      }
      case 'aura': {
        this.auras.push({
          id: uid(),
          magic: m.id,
          x: p.x,
          y: p.y,
          radius: size,
          dmg,
          life: def.life,
          slow: 0,
          tick: 0,
        });
        break;
      }
      case 'nova': {
        // place nova near player or on a dense cluster
        const target = this.nearestEnemies(1)[0];
        const ox = target ? target.x + rand(-1, 1) : p.x + rand(-2, 2);
        const oy = target ? target.y + rand(-1, 1) : p.y + rand(-2, 2);
        for (let i = 0; i < count; i++) {
          this.auras.push({
            id: uid(),
            magic: m.id,
            x: ox + rand(-1.2, 1.2) * i,
            y: oy + rand(-1.2, 1.2) * i,
            radius: size,
            dmg,
            life: def.life,
            slow: m.id === 'blizzard' ? 0.55 : 0,
            tick: 0,
          });
        }
        break;
      }
      case 'orbit': {
        // Continuous orbit — only ensure satellites exist / match level
        this.syncOrbits();
        break;
      }
      case 'summon': {
        for (let i = 0; i < count; i++) {
          const a = rand(0, Math.PI * 2);
          this.summons.push({
            id: uid(),
            x: p.x + Math.cos(a) * 1.5,
            y: p.y + Math.sin(a) * 1.5,
            life: def.life,
            dmg,
            radius: size,
            cd: 0.4,
            speed: def.speed,
          });
        }
        break;
      }
    }
  }

  private refreshOrbits() {
    this.orbits = [];
    this.syncOrbits(true);
  }

  /** Keep orbiting continuously; only add/remove/retune without resetting angles. */
  private syncOrbits(forceResetAngles = false) {
    const sat = this.magics.find((m) => m.id === 'satellite');
    if (!sat) {
      this.orbits = [];
      return;
    }
    const def = MAGICS.satellite;
    const sc = magicScale(sat.level);
    const count = Math.max(1, Math.round(def.count * sc.count));
    const dmg = def.dmg * sc.dmg * this.atkMul;
    const size = def.size * sc.size * this.sizeMul;
    const dist = 1.8 + sat.level * 0.18;

    // shrink if too many
    while (this.orbits.length > count) this.orbits.pop();

    // update existing
    for (let i = 0; i < this.orbits.length; i++) {
      const o = this.orbits[i];
      o.dist = dist;
      o.radius = size;
      o.dmg = dmg;
      if (forceResetAngles) o.angle = (i / count) * Math.PI * 2;
    }
    // add missing with evenly spaced angles from current set
    while (this.orbits.length < count) {
      const i = this.orbits.length;
      const base = this.orbits.length ? this.orbits[0].angle : 0;
      this.orbits.push({
        magic: 'satellite',
        angle: base + (i / count) * Math.PI * 2,
        dist,
        radius: size,
        dmg,
      });
    }
  }

  private nearestEnemies(n: number): Enemy[] {
    const p = this.player;
    return [...this.enemies]
      .sort((a, b) => {
        const da = (a.x - p.x) ** 2 + (a.y - p.y) ** 2;
        const db = (b.x - p.x) ** 2 + (b.y - p.y) ** 2;
        return da - db;
      })
      .slice(0, n);
  }

  // ─── Projectiles / Auras / Orbits / Summons ────────────────────────────────

  private updateProjectiles(dt: number) {
    const next: Projectile[] = [];
    for (const pr of this.projectiles) {
      pr.life -= dt;
      if (pr.life <= 0) {
        if (pr.explode) this.explode(pr.x, pr.y, pr.explodeR, pr.dmg * 0.7);
        continue;
      }

      if (pr.homing) {
        const target = this.nearestEnemies(1)[0];
        if (target) {
          const [dx, dy] = norm(target.x - pr.x, target.y - pr.y);
          const spd = len(pr.vx, pr.vy);
          // gentle steer
          pr.vx = pr.vx * 0.92 + dx * spd * 0.08;
          pr.vy = pr.vy * 0.92 + dy * spd * 0.08;
          const l = len(pr.vx, pr.vy);
          pr.vx = (pr.vx / l) * spd;
          pr.vy = (pr.vy / l) * spd;
        }
      }

      pr.x += pr.vx * dt;
      pr.y += pr.vy * dt;

      // enemy shots hit player
      if (pr.owner === 'enemy') {
        const pl = this.player;
        if (pl.iframe <= 0 && Math.hypot(pr.x - pl.x, pr.y - pl.y) < PLAYER_RADIUS + pr.radius) {
          pl.hp -= pr.dmg * this.armorMul;
          pl.iframe = PLAYER_IFRAME + this.iframeBonus;
          this.emit('hurt');
          this.burst(pl.x, pl.y, '#FF4444', 6);
          if (pl.hp <= 0) {
            if (this.artifacts.includes('phoenixfeather') && !this.phoenixUsed) {
              this.phoenixUsed = true;
              pl.hp = 50;
              pl.iframe = 2;
            } else {
              pl.hp = 0;
              this.status = 'lost';
              this.emit('lost');
            }
          }
          continue;
        }
        next.push(pr);
        continue;
      }

      // hit enemies
      let hit = false;
      for (const e of this.enemies) {
        const d = Math.hypot(e.x - pr.x, e.y - pr.y);
        if (d < e.radius + pr.radius) {
          this.damageEnemy(e, pr.dmg);
          hit = true;
          pr.pierce -= 1;
          if (pr.explode) {
            this.explode(pr.x, pr.y, pr.explodeR, pr.dmg * 0.7);
            pr.life = 0;
            break;
          }
          if (pr.bounce > 0) {
            pr.bounce -= 1;
            // bounce toward another enemy
            const other = this.enemies.find((o) => o !== e && o.hp > 0);
            if (other) {
              const [dx, dy] = norm(other.x - pr.x, other.y - pr.y);
              const spd = len(pr.vx, pr.vy);
              pr.vx = dx * spd;
              pr.vy = dy * spd;
            } else {
              pr.vx *= -1;
              pr.vy *= -1;
            }
          }
          if (pr.pierce < 0) {
            pr.life = 0;
            break;
          }
        }
      }
      if (pr.life > 0) next.push(pr);
      else if (!hit && pr.explode) this.explode(pr.x, pr.y, pr.explodeR, pr.dmg * 0.5);
    }
    this.projectiles = next;
  }

  private explode(x: number, y: number, r: number, dmg: number) {
    for (const e of this.enemies) {
      if (Math.hypot(e.x - x, e.y - y) < e.radius + r) this.damageEnemy(e, dmg);
    }
    this.burst(x, y, '#FF6B2C', 8);
  }

  private updateAuras(dt: number) {
    const next: Aura[] = [];
    for (const a of this.auras) {
      a.life -= dt;
      a.tick -= dt;
      // follow player for electric zone
      if (a.magic === 'electric') {
        a.x = this.player.x;
        a.y = this.player.y;
      }
      if (a.tick <= 0) {
        a.tick = 0.2;
        for (const e of this.enemies) {
          if (Math.hypot(e.x - a.x, e.y - a.y) < e.radius + a.radius) {
            this.damageEnemy(e, a.dmg * 0.45); // per tick (~2.25x dmg/sec at 0.2s)
            if (a.slow > 0) e.slow = Math.max(e.slow, a.slow);
          }
        }
      }
      if (a.life > 0) next.push(a);
    }
    this.auras = next;
  }

  private updateOrbits(dt: number) {
    const p = this.player;
    const spin = 3.4 * dt; // continuous full rotations
    for (const o of this.orbits) {
      o.angle += spin;
      const ox = p.x + Math.cos(o.angle) * o.dist;
      const oy = p.y + Math.sin(o.angle) * o.dist;
      for (const e of this.enemies) {
        if (Math.hypot(e.x - ox, e.y - oy) < e.radius + o.radius) {
          this.damageEnemy(e, o.dmg * dt * 3); // continuous-ish
        }
      }
    }
  }

  private updateSummons(dt: number) {
    const next: Summon[] = [];
    for (const s of this.summons) {
      s.life -= dt;
      if (s.life <= 0) continue;
      s.cd -= dt;
      const target = this.nearestTo(s.x, s.y);
      if (target) {
        const [dx, dy] = norm(target.x - s.x, target.y - s.y);
        s.x += dx * s.speed * dt;
        s.y += dy * s.speed * dt;
        if (s.cd <= 0 && Math.hypot(target.x - s.x, target.y - s.y) < target.radius + s.radius + 0.3) {
          this.damageEnemy(target, s.dmg);
          s.cd = 0.55;
        }
      } else {
        // idle near player
        const [dx, dy] = norm(this.player.x - s.x, this.player.y - s.y);
        s.x += dx * s.speed * 0.4 * dt;
        s.y += dy * s.speed * 0.4 * dt;
      }
      next.push(s);
    }
    this.summons = next;
  }

  private nearestTo(x: number, y: number): Enemy | null {
    let best: Enemy | null = null;
    let bestD = Infinity;
    for (const e of this.enemies) {
      const d = (e.x - x) ** 2 + (e.y - y) ** 2;
      if (d < bestD) {
        bestD = d;
        best = e;
      }
    }
    return best;
  }

  // ─── Enemies ───────────────────────────────────────────────────────────────

  private updateEnemies(dt: number) {
    const p = this.player;
    const alive: Enemy[] = [];
    for (const e of this.enemies) {
      if (e.hp <= 0) continue;
      if (!Number.isFinite(e.x) || !Number.isFinite(e.y)) continue;
      e.flash = Math.max(0, e.flash - dt);
      e.slow = Math.max(0, e.slow - dt);
      const slowMul = e.slow > 0 ? 0.45 : 1;
      const [dx, dy] = norm(p.x - e.x, p.y - e.y);
      e.x += dx * e.speed * slowMul * dt;
      e.y += dy * e.speed * slowMul * dt;
      // despawn if absurdly far (keeps sim stable)
      if (Math.hypot(e.x - p.x, e.y - p.y) > 55) continue;
      alive.push(e);
    }
    this.enemies = alive;
  }

  private damageEnemy(e: Enemy, dmg: number) {
    if (e.hp <= 0) return;
    e.hp -= dmg;
    e.flash = 0.12;
    if (e.hp <= 0) this.killEnemy(e);
  }

  private killEnemy(e: Enemy) {
    this.kills += 1;
    this.score += e.score;
    const baseScore = Number.isFinite(e.score) ? e.score : 1;
    let coin = Math.max(1, baseScore);
    if (this.artifacts.includes('luckycoin')) coin = Math.ceil(coin * 1.2);
    if (!Number.isFinite(this.currency)) this.currency = 0;
    this.currency += coin;
    this.emit('kill');

    // Boss wave cleared
    if (this.activeBoss && e.kind === 'boss') {
      this.onBossDefeated();
    }

    // drop orb
    const size: OrbSize = e.kind === 'boss' || e.kind === 'elite' ? 'large' : e.xp >= 3 ? 'medium' : 'small';
    this.orbs.push({
      id: uid(),
      x: e.x,
      y: e.y,
      size,
      xp: Math.max(1, Math.round(ORB_XP[size] * (e.xp / Math.max(1, ORB_XP[size])))),
      vx: rand(-1.5, 1.5),
      vy: rand(-1.5, 1.5),
      age: 0,
    });

    // chance of heart
    if (e.kind === 'elite' || e.kind === 'boss' || chance(0.04)) {
      this.hearts.push({ id: uid(), x: e.x + rand(-0.5, 0.5), y: e.y + rand(-0.5, 0.5), age: 0 });
    }
    // elite/boss sometimes leave a chest
    if ((e.kind === 'elite' && chance(0.35)) || (e.kind === 'boss' && chance(0.85))) {
      this.chests.push({ id: uid(), x: e.x, y: e.y, open: false, age: 0 });
    }

    this.burst(e.x, e.y, e.kind === 'boss' ? '#FF2222' : '#444', e.kind === 'boss' ? 16 : 5);

    // remove from list (hp already 0)
    e.hp = 0;
  }

  // ─── Orbs / Hearts ─────────────────────────────────────────────────────────

  private updateOrbs(dt: number) {
    const p = this.player;
    const next: Orb[] = [];
    for (const o of this.orbs) {
      o.age += dt;
      // magnet pull
      const d = Math.hypot(o.x - p.x, o.y - p.y);
      if (d < p.pickup + 4) {
        const pull = clamp((p.pickup + 4 - d) / 4, 0, 1) * 18;
        const [dx, dy] = norm(p.x - o.x, p.y - o.y);
        o.vx += dx * pull * dt;
        o.vy += dy * pull * dt;
      }
      o.vx *= 0.92;
      o.vy *= 0.92;
      o.x += o.vx * dt;
      o.y += o.vy * dt;

      if (d < p.pickup * 0.45 + ORB_RADIUS[o.size]) {
        this.gainXp(o.xp);
        this.emit('pickup');
        continue;
      }
      if (o.age < 60) next.push(o);
    }
    this.orbs = next;
  }

  private updateHearts(dt: number) {
    const p = this.player;
    const next: Heart[] = [];
    for (const h of this.hearts) {
      h.age += dt;
      const d = Math.hypot(h.x - p.x, h.y - p.y);
      if (d < p.pickup) {
        const [dx, dy] = norm(p.x - h.x, p.y - h.y);
        h.x += dx * 12 * dt;
        h.y += dy * 12 * dt;
      }
      if (d < 0.6) {
        p.hp = Math.min(p.maxHp, p.hp + HEART_HEAL);
        this.emit('pickup');
        continue;
      }
      if (h.age < 45) next.push(h);
    }
    this.hearts = next;
  }

  private gainXp(amount: number) {
    if (this.player.level >= MAX_LEVEL) return;
    this.player.xp += amount * this.xpMul;
    while (this.player.xp >= this.player.xpNeed && this.player.level < MAX_LEVEL) {
      this.player.xp -= this.player.xpNeed;
      this.player.level += 1;
      this.player.xpNeed = xpForLevel(this.player.level);
      this.offerLevelUp();
    }
  }

  // ─── Level-up choices ──────────────────────────────────────────────────────

  private offerLevelUp() {
    this.choices = this.rollChoices();
    this.status = 'levelup';
    this.emit('levelup');
  }

  private rollChoices(): Choice[] {
    const options: Choice[] = [];
    const pool: Choice[] = [];
    const slotsFull = this.magics.length >= this.magicSlots;

    for (const m of this.magics) {
      if (m.level < MAGICS[m.id].maxLv) {
        pool.push({ type: 'magic', id: m.id, level: m.level + 1 });
      }
    }
    if (!slotsFull) {
      for (const id of ALL_MAGIC_IDS) {
        if (!this.magics.find((m) => m.id === id)) {
          pool.push({ type: 'magic', id, level: 1 });
        }
      }
    }
    for (const id of ALL_PASSIVE_IDS) {
      const owned = this.passives.find((p) => p.id === id);
      const lv = owned ? owned.level : 0;
      if (lv < PASSIVES[id].maxLv) {
        pool.push({ type: 'passive', id, level: lv + 1 });
      }
    }

    const shuffled = pool.sort(() => Math.random() - 0.5);
    for (const c of shuffled) {
      if (options.length >= 3) break;
      if (options.some((o) => o.type === c.type && (o as any).id === (c as any).id)) continue;
      options.push(c);
    }
    while (options.length < 3 && shuffled.length) {
      const c = shuffled.pop()!;
      if (!options.some((o) => o.type === c.type && (o as any).id === (c as any).id)) options.push(c);
    }
    return options.slice(0, 3);
  }

  choose(index: number) {
    if (this.status !== 'levelup' && this.status !== 'chest') return;
    const c = this.choices[index];
    if (!c) return;

    if (c.type === 'magic') {
      const existing = this.magics.find((m) => m.id === c.id);
      if (existing) existing.level = c.level;
      else if (this.magics.length < this.magicSlots) {
        this.magics.push({ id: c.id, level: 1, cd: 0.3 });
      }
      if (c.id === 'satellite') this.syncOrbits();
    } else if (c.type === 'passive') {
      const existing = this.passives.find((p) => p.id === c.id);
      if (existing) existing.level = c.level;
      else this.passives.push({ id: c.id, level: 1 });
    } else if (c.type === 'artifact') {
      if (!this.artifacts.includes(c.id)) this.artifacts.push(c.id);
    }

    this.recomputeStats();
    this.choices = [];
    this.status = 'playing';
  }

  /** Remove an owned active magic (frees a slot). */
  removeMagic(id: MagicId) {
    const i = this.magics.findIndex((m) => m.id === id);
    if (i < 0) return false;
    // keep at least one magic
    if (this.magics.length <= 1) return false;
    this.magics.splice(i, 1);
    if (id === 'satellite') this.refreshOrbits();
    this.recomputeStats();
    return true;
  }

  /** Skip level-up, refund 20% XP (like original) */
  skipLevelUp() {
    if (this.status === 'merchant') {
      this.closeShop();
      return;
    }
    if (this.status === 'levelup') {
      this.player.xp += this.player.xpNeed * 0.2;
    }
    if (this.status === 'levelup' || this.status === 'chest') {
      this.choices = [];
      this.status = 'playing';
    }
  }

  // ─── Spawning ──────────────────────────────────────────────────────────────

  private spawn(dt: number) {
    const min = this.time / 60;
    const rate = SPAWN_BASE_RATE + min * SPAWN_RATE_GROWTH * 60 * 0.15 + min * min * 0.4;
    this.spawnAcc += rate * dt;

    while (this.spawnAcc >= 1 && this.enemies.length < MAX_ENEMIES) {
      this.spawnAcc -= 1;
      this.spawnEnemy(this.pickKind(min));
    }

    this.eliteTimer -= dt;
    if (this.eliteTimer <= 0) {
      this.eliteTimer = ELITE_INTERVAL * (0.85 + Math.random() * 0.3);
      for (let i = 0; i < 2 + Math.floor(min / 3); i++) this.spawnEnemy('elite');
      this.emit('elite');
    }

    this.bossTimer -= dt;
    if (this.bossTimer <= 0) {
      this.bossTimer = BOSS_INTERVAL;
      this.spawnEnemy('boss');
      this.emit('boss');
    }

    this.chestTimer -= dt;
    if (this.chestTimer <= 0) {
      this.chestTimer = CHEST_INTERVAL * (0.85 + Math.random() * 0.4);
      this.spawnChest();
    }

    this.altarTimer -= dt;
    if (this.altarTimer <= 0) {
      this.altarTimer = ALTAR_INTERVAL * (0.8 + Math.random() * 0.5);
      this.spawnAltar(chance(0.55) ? 'elite' : 'treasure');
    }
  }

  private spawnChest() {
    const angle = rand(0, Math.PI * 2);
    const dist = 10 + rand(0, 8);
    this.chests.push({
      id: uid(),
      x: this.player.x + Math.cos(angle) * dist,
      y: this.player.y + Math.sin(angle) * dist,
      open: false,
      age: 0,
    });
  }

  private spawnAltar(kind: 'elite' | 'treasure') {
    const angle = rand(0, Math.PI * 2);
    const dist = 14 + rand(2, 10);
    this.altars.push({
      id: uid(),
      x: this.player.x + Math.cos(angle) * dist,
      y: this.player.y + Math.sin(angle) * dist,
      kind,
      age: 0,
      claimed: false,
    });
  }

  private updateChests(dt: number) {
    const p = this.player;
    for (const c of this.chests) {
      c.age += dt;
      if (c.open) continue;
      if (Math.hypot(c.x - p.x, c.y - p.y) < 1.2) {
        c.open = true;
        this.openChest();
      }
    }
    // prune old opened
    this.chests = this.chests.filter((c) => !c.open || c.age < 2);
  }

  private openChest() {
    this.emit('chest');
    const owned = new Set(this.artifacts);
    const pool = (Object.keys(ARTIFACTS) as ArtifactId[]).filter((id) => !owned.has(id));
    const picks: Choice[] = [];
    const shuffled = pool.sort(() => Math.random() - 0.5);
    for (const id of shuffled) {
      if (picks.length >= 3) break;
      picks.push({ type: 'artifact', id });
    }
    // if few artifacts left, pad with passives
    if (picks.length < 3) {
      for (const id of ALL_PASSIVE_IDS) {
        if (picks.length >= 3) break;
        const ownedP = this.passives.find((x) => x.id === id);
        const lv = ownedP ? ownedP.level : 0;
        if (lv < PASSIVES[id].maxLv) picks.push({ type: 'passive', id, level: lv + 1 });
      }
    }
    this.choices = picks;
    this.status = 'chest';
  }

  private updateAltars(dt: number) {
    const p = this.player;
    for (const a of this.altars) {
      a.age += dt;
      if (a.claimed) continue;
      if (Math.hypot(a.x - p.x, a.y - p.y) < 1.4) {
        a.claimed = true;
        if (a.kind === 'elite') {
          for (let i = 0; i < 3; i++) this.spawnEnemy('elite');
          this.emit('elite');
        } else {
          this.chests.push({ id: uid(), x: a.x, y: a.y, open: false, age: 0 });
          this.emit('chest');
        }
      }
    }
    this.altars = this.altars.filter((a) => !a.claimed || a.age < 3);
  }

  private pickKind(min: number): EnemyKind {
    const r = Math.random();
    if (min > 2 && r < 0.08) return 'tank';
    if (min > 1 && r < 0.18) return 'runner';
    if (min > 3 && r < 0.28) return 'spitter';
    if (min > 4 && r < 0.12) return 'tank';
    return 'swarm';
  }

  private spawnEnemy(kind: EnemyKind) {
    const def = ENEMIES[kind];
    const scale = enemyScale(this.time / 60);
    const angle = rand(0, Math.PI * 2);
    const dist = 18 + rand(0, 8);
    const e: Enemy = {
      id: uid(),
      kind,
      x: this.player.x + Math.cos(angle) * dist,
      y: this.player.y + Math.sin(angle) * dist,
      hp: def.hp * scale.hp,
      maxHp: def.hp * scale.hp,
      speed: def.speed * scale.speed,
      radius: def.radius,
      damage: def.damage * scale.damage,
      xp: def.xp,
      score: def.score,
      slow: 0,
      flash: 0,
    };
    this.enemies.push(e);
  }

  // ─── Collisions (player ↔ enemies) ─────────────────────────────────────────

  private checkCollisions() {
    if (this.player.iframe > 0) return;
    const p = this.player;
    for (const e of this.enemies) {
      if (e.hp <= 0) continue;
      if (Math.hypot(e.x - p.x, e.y - p.y) < e.radius + PLAYER_RADIUS) {
        const dmg = e.damage * this.armorMul;
        p.hp -= dmg;
        p.iframe = PLAYER_IFRAME + this.iframeBonus;
        this.emit('hurt');
        this.burst(p.x, p.y, '#FF4444', 6);
        if (this.artifacts.includes('thornmail')) {
          this.damageEnemy(e, 8);
        }
        // small knockback
        const [dx, dy] = norm(p.x - e.x, p.y - e.y);
        p.x += dx * 0.8;
        p.y += dy * 0.8;
        if (p.hp <= 0) {
          p.hp = 0;
          this.status = 'lost';
          this.gold = Math.floor(this.time * 0.4 + this.kills * 0.3 + this.score * 0.15);
          this.emit('lost');
        }
        break;
      }
    }
  }

  // ─── Particles ─────────────────────────────────────────────────────────────

  private burst(x: number, y: number, color: string, n: number) {
    for (let i = 0; i < n; i++) {
      const a = rand(0, Math.PI * 2);
      const s = rand(2, 7);
      this.particles.push({
        x,
        y,
        vx: Math.cos(a) * s,
        vy: Math.sin(a) * s,
        life: rand(0.2, 0.55),
        color,
        size: rand(0.08, 0.2),
      });
    }
  }

  private updateParticles(dt: number) {
    const next: Particle[] = [];
    for (const p of this.particles) {
      p.life -= dt;
      if (p.life <= 0) continue;
      p.x += p.vx * dt;
      p.y += p.vy * dt;
      p.vx *= 0.9;
      p.vy *= 0.9;
      next.push(p);
    }
    this.particles = next;
  }

  // ─── Boss waves ────────────────────────────────────────────────────────────

  private startBossWave() {
    this.bossWave += 1;
    // clear trash
    this.enemies = [];
    this.projectiles = this.projectiles.filter((p) => p.owner === 'player');
    const def = BOSSES[(this.bossWave - 1) % BOSSES.length];
    const scale = enemyScale(this.time / 60);
    const ax = this.player.x;
    const ay = this.player.y;
    this.arena = { x: ax, y: ay, r: def.arenaR };
    const e: Enemy = {
      id: uid(),
      kind: 'boss',
      x: ax + def.arenaR * 0.55,
      y: ay,
      hp: def.hp * (0.85 + scale.hp * 0.35),
      maxHp: def.hp * (0.85 + scale.hp * 0.35),
      speed: def.speed * scale.speed,
      radius: def.radius,
      damage: def.damage * scale.damage,
      xp: 100,
      score: 150,
      flash: 0,
    };
    this.enemies.push(e);
    this.activeBoss = { def, enemyId: e.id, atkT: def.atkCd, ultT: def.ultCd };
    this.emit('boss');
    this.burst(ax, ay, def.color, 24);
  }

  private updateBoss(dt: number) {
    if (!this.activeBoss || !this.arena) return;
    const boss = this.enemies.find((e) => e.id === this.activeBoss!.enemyId);
    if (!boss || boss.hp <= 0) return;
    const ab = this.activeBoss;
    ab.atkT -= dt;
    ab.ultT -= dt;
    const p = this.player;
    if (ab.atkT <= 0) {
      ab.atkT = ab.def.atkCd;
      // radial shot toward player
      const [dx, dy] = norm(p.x - boss.x, p.y - boss.y);
      this.projectiles.push({
        id: uid(),
        magic: 'bolt',
        x: boss.x,
        y: boss.y,
        vx: dx * 7,
        vy: dy * 7,
        dmg: ab.def.damage * 0.45,
        radius: 0.35,
        life: 2.5,
        pierce: 0,
        homing: false,
        explode: false,
        explodeR: 0,
        bounce: 0,
        owner: 'enemy',
      });
    }
    if (ab.ultT <= 0) {
      ab.ultT = ab.def.ultCd;
      // nova of projectiles
      for (let i = 0; i < 10; i++) {
        const a = (i / 10) * Math.PI * 2;
        this.projectiles.push({
          id: uid(),
          magic: 'bolt',
          x: boss.x,
          y: boss.y,
          vx: Math.cos(a) * 5.5,
          vy: Math.sin(a) * 5.5,
          dmg: ab.def.damage * 0.35,
          radius: 0.3,
          life: 2.2,
          pierce: 0,
          homing: false,
          explode: false,
          explodeR: 0,
          bounce: 0,
          owner: 'enemy',
        });
      }
      this.burst(boss.x, boss.y, ab.def.color, 18);
    }
  }

  private onBossDefeated() {
    this.activeBoss = null;
    this.arena = null;
    this.enemies = [];
    // every 2nd boss → merchant, else legendary altar
    if (this.bossWave % 2 === 0) {
      this.shopStock = rollShopStock(new Set(this.artifacts));
      this.choices = this.shopStock.map((id) => ({ type: 'artifact' as const, id }));
      this.status = 'merchant';
      this.emit('chest');
    } else {
      const legs = rollLegendary(new Set(this.artifacts));
      this.choices = legs.map((id) => ({ type: 'artifact' as const, id }));
      if (this.choices.length === 0) {
        // fallback passives
        this.choices = this.rollChoices().slice(0, 3);
      }
      this.status = 'chest';
      this.emit('chest');
    }
  }

  /** Buy shop item by index; costs currency */
  buy(index: number) {
    if (this.status !== 'merchant') return;
    const id = this.shopStock[index];
    if (!id) return;
    const price = ARTIFACTS[id].price;
    if (this.currency < price) return;
    if (this.artifacts.includes(id)) return;
    this.currency -= price;
    this.artifacts.push(id);
    this.recomputeStats();
    this.shopStock = this.shopStock.filter((_, i) => i !== index);
    this.choices = this.shopStock.map((x) => ({ type: 'artifact' as const, id: x }));
  }

  closeShop() {
    if (this.status !== 'merchant') return;
    this.choices = [];
    this.shopStock = [];
    this.status = 'playing';
  }

  /** Fuse two max-level magics into a combination */
  fuse(aId: MagicId, bId: MagicId): boolean {
    const recipe = FUSIONS.find(
      (f) => (f.a === aId && f.b === bId) || (f.a === bId && f.b === aId)
    );
    if (!recipe) return false;
    const ma = this.magics.find((m) => m.id === aId);
    const mb = this.magics.find((m) => m.id === bId);
    if (!ma || !mb) return false;
    if (ma.level < MAGICS[aId].maxLv || mb.level < MAGICS[bId].maxLv) return false;
    if (this.magics.some((m) => m.id === recipe.result)) return false;
    this.magics = this.magics.filter((m) => m.id !== aId && m.id !== bId);
    this.magics.push({ id: recipe.result, level: 1, cd: 0 });
    this.burst(this.player.x, this.player.y, MAGICS[recipe.result].color, 16);
    return true;
  }

  availableFusions() {
    const owned = new Map(this.magics.map((m) => [m.id, m.level]));
    return FUSIONS.filter((f) => {
      const la = owned.get(f.a) ?? 0;
      const lb = owned.get(f.b) ?? 0;
      return la >= MAGICS[f.a].maxLv && lb >= MAGICS[f.b].maxLv;
    });
  }

}
