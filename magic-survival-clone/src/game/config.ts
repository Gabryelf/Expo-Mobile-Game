/**
 * Magic Survival–style config.
 * Balance tuned for: early careful kiting → mid build identity → late screen-clear
 * that still eventually gets overwhelmed by density.
 */

// ─── Player base ─────────────────────────────────────────────────────────────
export const PLAYER_RADIUS = 0.45;
export const PLAYER_BASE_HP = 200;
export const PLAYER_BASE_SPEED = 5.2;
export const PLAYER_BASE_PICKUP = 2.8;
export const PLAYER_IFRAME = 0.55;
export const MAX_LEVEL = 100;

export function xpForLevel(level: number): number {
  return Math.floor(12 + level * 8 + level * level * 0.55);
}

// ─── Active Magics ───────────────────────────────────────────────────────────
export type MagicId =
  | 'bolt'
  | 'fireball'
  | 'electric'
  | 'satellite'
  | 'spirit'
  | 'blizzard'
  | 'arcane'
  | 'meteor'
  | 'laser'
  | 'orb'
  | 'frostnova'
  | 'cyclone'
  | 'tsunami'
  | 'shield'
  // fusions
  | 'firestorm'
  | 'stormbolt'
  | 'icespirit'
  | 'voidbeam'
  | 'orbitnova'
  // class ubers (lv100)
  | 'uber_wizard'
  | 'uber_pyro'
  | 'uber_electro'
  | 'uber_astro'
  | 'uber_summoner';

export type MagicDef = {
  id: MagicId;
  name: string;
  desc: string;
  cd: number;
  dmg: number;
  count: number;
  size: number;
  speed: number;
  life: number;
  maxLv: number;
  color: string;
  kind: 'projectile' | 'homing' | 'aura' | 'orbit' | 'summon' | 'nova' | 'beam';
};

export const MAGICS: Record<MagicId, MagicDef> = {
  bolt: {
    id: 'bolt',
    name: 'Magic Bolt',
    desc: 'Базовый самонаводящийся снаряд. Летит к ближайшему врагу. С уровнем: больше снарядов, выше урон, быстрее перезарядка.',
    cd: 0.85,
    dmg: 18,
    count: 1,
    size: 0.28,
    speed: 14,
    life: 1.4,
    maxLv: 7,
    color: '#7EC8FF',
    kind: 'homing',
  },
  fireball: {
    id: 'fireball',
    name: 'Fireball',
    desc: 'Медленный огненный шар. При попадании или в конце пути взрывается и наносит урон по площади вокруг точки взрыва.',
    cd: 1.6,
    dmg: 42,
    count: 1,
    size: 0.55,
    speed: 8,
    life: 2.2,
    maxLv: 7,
    color: '#FF6B2C',
    kind: 'projectile',
  },
  electric: {
    id: 'electric',
    name: 'Electric Zone',
    desc: 'Электрическое поле вокруг персонажа. Периодически бьёт всех врагов в радиусе. Идеально против плотных орд рядом с вами.',
    cd: 0.55,
    dmg: 14,
    count: 1,
    size: 2.4,
    speed: 0,
    life: 0.35,
    maxLv: 7,
    color: '#B8F0FF',
    kind: 'aura',
  },
  satellite: {
    id: 'satellite',
    name: 'Satellite',
    desc: 'Спутники непрерывно вращаются вокруг вас по орбите и наносят урон при касании. С уровнем растёт число спутников и радиус орбиты.',
    cd: 0.4,
    dmg: 16,
    count: 2,
    size: 0.32,
    speed: 0,
    life: 999,
    maxLv: 7,
    color: '#E8E8FF',
    kind: 'orbit',
  },
  spirit: {
    id: 'spirit',
    name: 'Spirit',
    desc: 'Призывает духа-фамильяра. Он преследует ближайших врагов и бьёт вблизи. Живёт несколько секунд, затем призывается снова.',
    cd: 2.2,
    dmg: 28,
    count: 1,
    size: 0.5,
    speed: 6,
    life: 8,
    maxLv: 7,
    color: '#C9A0FF',
    kind: 'summon',
  },
  blizzard: {
    id: 'blizzard',
    name: 'Blizzard',
    desc: 'Зона холода в области рядом с врагами. Наносит урон и сильно замедляет всех, кто внутри. Хорошо для контроля.',
    cd: 2.8,
    dmg: 22,
    count: 1,
    size: 3.2,
    speed: 0,
    life: 2.5,
    maxLv: 7,
    color: '#A8D8FF',
    kind: 'nova',
  },
  arcane: {
    id: 'arcane',
    name: 'Arcane Ray',
    desc: 'Проникающий луч в случайном направлении. Быстрый, хорошо прочищает линию врагов. С уровнем — больше лучей за каст.',
    cd: 1.1,
    dmg: 32,
    count: 1,
    size: 0.22,
    speed: 22,
    life: 0.9,
    maxLv: 7,
    color: '#FF9CE8',
    kind: 'beam',
  },
  meteor: {
    id: 'meteor',
    name: 'Meteor',
    desc: 'С неба падают метеориты в зоны скопления врагов. Высокий разовый урон по площади, длинная перезарядка.',
    cd: 3.4,
    dmg: 55,
    count: 2,
    size: 1.1,
    speed: 0,
    life: 0.6,
    maxLv: 7,
    color: '#FF4444',
    kind: 'nova',
  },
  laser: {
    id: 'laser',
    name: 'Laser',
    desc: 'Частый тонкий луч к ближайшему врагу. Низкий урон за тик, но очень высокая скорость атаки — «сжигает» цели.',
    cd: 0.15,
    dmg: 9,
    count: 1,
    size: 0.18,
    speed: 0,
    life: 0.12,
    maxLv: 7,
    color: '#FFEE55',
    kind: 'beam',
  },
  orb: {
    id: 'orb',
    name: 'Mana Orb',
    desc: 'Снаряд, который рикошетит между врагами. Несколько пробитий и отскоков — эффективен против групп.',
    cd: 1.3,
    dmg: 24,
    count: 1,
    size: 0.35,
    speed: 10,
    life: 3.5,
    maxLv: 7,
    color: '#55FFAA',
    kind: 'projectile',
  },
  frostnova: {
    id: 'frostnova',
    name: 'Frost Nova',
    desc: 'Взрыв холода вокруг вас. Замедляет и ранит всех врагов в радиусе. Отлично для контроля орд.',
    cd: 3.2,
    dmg: 28,
    count: 1,
    size: 3.5,
    speed: 0,
    life: 0.5,
    maxLv: 7,
    color: '#9AD8FF',
    kind: 'nova',
  },
  cyclone: {
    id: 'cyclone',
    name: 'Cyclone',
    desc: 'Смерч, который преследует ближайших врагов и растёт в размере. Держит урон по пути.',
    cd: 2.5,
    dmg: 18,
    count: 1,
    size: 1.2,
    speed: 5,
    life: 4.0,
    maxLv: 7,
    color: '#A8E6CF',
    kind: 'summon',
  },
  tsunami: {
    id: 'tsunami',
    name: 'Tsunami',
    desc: 'Волна проходит через поле в случайном направлении, пробивая всех на линии.',
    cd: 3.8,
    dmg: 48,
    count: 1,
    size: 0.9,
    speed: 12,
    life: 1.8,
    maxLv: 7,
    color: '#4FC3F7',
    kind: 'beam',
  },
  shield: {
    id: 'shield',
    name: 'Magic Shield',
    desc: 'Краткий барьер: снижает входящий урон и отталкивает близких врагов. Утилитарная защита.',
    cd: 6.0,
    dmg: 8,
    count: 1,
    size: 2.2,
    speed: 0,
    life: 2.0,
    maxLv: 5,
    color: '#FFE082',
    kind: 'aura',
  },
  firestorm: {
    id: 'firestorm',
    name: 'Fire Storm',
    desc: 'Слияние Fireball + Cyclone: огненные шары преследуют и кружат как вихри, взрываясь по площади.',
    cd: 2.0,
    dmg: 42,
    count: 2,
    size: 1.4,
    speed: 6,
    life: 5,
    maxLv: 1,
    color: '#FF5722',
    kind: 'homing',
  },
  stormbolt: {
    id: 'stormbolt',
    name: 'Storm Bolt',
    desc: 'Слияние Bolt + Electric: молнии-самонаводки с цепным разрядом по зоне.',
    cd: 1.0,
    dmg: 28,
    count: 4,
    size: 0.5,
    speed: 14,
    life: 2.2,
    maxLv: 1,
    color: '#B3E5FC',
    kind: 'homing',
  },
  icespirit: {
    id: 'icespirit',
    name: 'Ice Spirit',
    desc: 'Слияние Spirit + Blizzard: фамильяры оставляют морозный след и замедляют.',
    cd: 2.2,
    dmg: 30,
    count: 3,
    size: 0.7,
    speed: 5,
    life: 8,
    maxLv: 1,
    color: '#81D4FA',
    kind: 'summon',
  },
  voidbeam: {
    id: 'voidbeam',
    name: 'Void Beam',
    desc: 'Слияние Laser + Arcane: пробивающий луч с тёмными вспышками.',
    cd: 2.4,
    dmg: 55,
    count: 1,
    size: 0.55,
    speed: 0,
    life: 0.9,
    maxLv: 1,
    color: '#7E57C2',
    kind: 'beam',
  },
  orbitnova: {
    id: 'orbitnova',
    name: 'Orbit Nova',
    desc: 'Слияние Satellite + Frost Nova: орбиты периодически вспыхивают холодом.',
    cd: 3.0,
    dmg: 35,
    count: 4,
    size: 1.0,
    speed: 3,
    life: 99,
    maxLv: 1,
    color: '#CE93D8',
    kind: 'orbit',
  },
  uber_wizard: {
    id: 'uber_wizard',
    name: 'Arcane Ascension',
    desc: 'Убер Wizard: усиленный Bolt — шквал самонаводящихся стрел эфира.',
    cd: 0.55,
    dmg: 40,
    count: 6,
    size: 0.4,
    speed: 16,
    life: 2.5,
    maxLv: 1,
    color: '#E1F5FE',
    kind: 'homing',
  },
  uber_pyro: {
    id: 'uber_pyro',
    name: 'Inferno Core',
    desc: 'Убер Pyromancer: гигантские огненные шары с вторичными взрывами.',
    cd: 1.6,
    dmg: 80,
    count: 2,
    size: 2.0,
    speed: 7,
    life: 3.5,
    maxLv: 1,
    color: '#FF3D00',
    kind: 'projectile',
  },
  uber_electro: {
    id: 'uber_electro',
    name: 'Thunder Domain',
    desc: 'Убер Electromancer: огромная электрическая зона с импульсами.',
    cd: 2.0,
    dmg: 45,
    count: 1,
    size: 4.5,
    speed: 0,
    life: 3.0,
    maxLv: 1,
    color: '#18FFFF',
    kind: 'aura',
  },
  uber_astro: {
    id: 'uber_astro',
    name: 'Celestial Ring',
    desc: 'Убер Astronomer: 8 спутников на двух орбитах.',
    cd: 4.0,
    dmg: 38,
    count: 8,
    size: 0.7,
    speed: 4,
    life: 99,
    maxLv: 1,
    color: '#F3E5F5',
    kind: 'orbit',
  },
  uber_summoner: {
    id: 'uber_summoner',
    name: 'Legion',
    desc: 'Убер Summoner: армия духов, которые сами ищут цели.',
    cd: 1.8,
    dmg: 32,
    count: 6,
    size: 0.6,
    speed: 6,
    life: 10,
    maxLv: 1,
    color: '#E040FB',
    kind: 'summon',
  },
};

export function magicScale(lv: number) {
  const t = Math.max(0, lv - 1);
  return {
    dmg: 1 + t * 0.18,
    count: 1 + Math.floor(t / 2) * 0.5,
    cd: Math.max(0.35, 1 - t * 0.06),
    size: 1 + t * 0.08,
  };
}


// ─── Fusions (both must be max level) ────────────────────────────────────────
export type FusionRecipe = { a: MagicId; b: MagicId; result: MagicId; name: string; desc: string };

export const FUSIONS: FusionRecipe[] = [
  { a: 'fireball', b: 'cyclone', result: 'firestorm', name: 'Fire Storm', desc: 'Огненные шары с повадками вихря.' },
  { a: 'bolt', b: 'electric', result: 'stormbolt', name: 'Storm Bolt', desc: 'Молнии-самонаводки с зоной.' },
  { a: 'spirit', b: 'blizzard', result: 'icespirit', name: 'Ice Spirit', desc: 'Морозные фамильяры.' },
  { a: 'laser', b: 'arcane', result: 'voidbeam', name: 'Void Beam', desc: 'Тёмный пробивающий луч.' },
  { a: 'satellite', b: 'frostnova', result: 'orbitnova', name: 'Orbit Nova', desc: 'Орбиты с вспышками холода.' },
];

export const CLASS_UBER: Record<string, { need: MagicId; uber: MagicId }> = {
  wizard: { need: 'bolt', uber: 'uber_wizard' },
  pyro: { need: 'fireball', uber: 'uber_pyro' },
  electro: { need: 'electric', uber: 'uber_electro' },
  astro: { need: 'satellite', uber: 'uber_astro' },
  summoner: { need: 'spirit', uber: 'uber_summoner' },
};

// ─── Passive Magics ──────────────────────────────────────────────────────────
export type PassiveId =
  | 'might'
  | 'haste'
  | 'size'
  | 'cooldown'
  | 'vitality'
  | 'magnet'
  | 'swift'
  | 'greed'
  | 'armor'
  | 'recovery';

export type PassiveDef = {
  id: PassiveId;
  name: string;
  desc: string;
  maxLv: number;
  perLevel: number;
};

export const PASSIVES: Record<PassiveId, PassiveDef> = {
  might: { id: 'might', name: 'Might', desc: 'Увеличивает урон всех активных магий на 12% за уровень. Ключ к дамагу в середине забега.', maxLv: 5, perLevel: 0.12 },
  haste: { id: 'haste', name: 'Haste', desc: 'Ускоряет все касты: −8% к кулдауну магий за уровень (мультипликативно с Cooldown).', maxLv: 5, perLevel: 0.08 },
  size: { id: 'size', name: 'Amplify', desc: '+10% к размеру/радиусу заклинаний за уровень. Больше попаданий по ордам.', maxLv: 5, perLevel: 0.1 },
  cooldown: { id: 'cooldown', name: 'Cooldown', desc: '−7% времени перезарядки всех магий за уровень. Синергия с Haste.', maxLv: 5, perLevel: 0.07 },
  vitality: { id: 'vitality', name: 'Vitality', desc: '+25 к максимальному HP за уровень. Позволяет пережить случайные касания.', maxLv: 5, perLevel: 25 },
  magnet: { id: 'magnet', name: 'Magnet', desc: '+20% к радиусу подбора XP-орбов и сердец. Быстрее качаетесь, меньше бегаете.', maxLv: 5, perLevel: 0.2 },
  swift: { id: 'swift', name: 'Swift', desc: '+8% скорости движения за уровень. Важнее на поздних минутах при плотных ордах.', maxLv: 5, perLevel: 0.08 },
  greed: { id: 'greed', name: 'Greed', desc: '+10% получаемого опыта за уровень. Быстрее открывает сильные билды.', maxLv: 3, perLevel: 0.1 },
  armor: { id: 'armor', name: 'Armor', desc: '−8% входящего урона за уровень. Стакается мультипликативно с артефактами.', maxLv: 5, perLevel: 0.08 },
  recovery: { id: 'recovery', name: 'Recovery', desc: 'Регенерация +1.5 HP/с за уровень. Лечит вне боя и между волнами.', maxLv: 3, perLevel: 1.5 },
};

// ─── Starting classes ────────────────────────────────────────────────────────
export type ClassId = 'wizard' | 'pyro' | 'electro' | 'astro' | 'summoner';

export type ClassDef = {
  id: ClassId;
  name: string;
  startMagic: MagicId;
  bonus: string;
  lore: string;
  atkMul: number;
  spdMul: number;
  hpMul: number;
  color: string;
};

export const CLASSES: ClassDef[] = [
  {
    id: 'wizard',
    name: 'Wizard',
    startMagic: 'bolt',
    bonus: 'Баланс · Magic Bolt',
    lore: 'Универсальный маг. Надёжный старт: самонаводящиеся болты, ровный урон и скорость. Подходит новичкам и гибким билдам.',
    atkMul: 1,
    spdMul: 1,
    hpMul: 1,
    color: '#7EC8FF',
  },
  {
    id: 'pyro',
    name: 'Pyromancer',
    startMagic: 'fireball',
    bonus: '+10% урон · Fireball',
    lore: 'Огненный разрушитель. Взрывы по площади, высокий разовый урон. Слабее в ближнем бою — держи дистанцию.',
    atkMul: 1.1,
    spdMul: 1,
    hpMul: 1,
    color: '#FF6B2C',
  },
  {
    id: 'electro',
    name: 'Electromancer',
    startMagic: 'electric',
    bonus: 'Electric Zone',
    lore: 'Повелитель тока. Постоянное поле вокруг тела жжёт орды. Идеален против плотных волн вплотную.',
    atkMul: 1,
    spdMul: 1,
    hpMul: 1,
    color: '#B8F0FF',
  },
  {
    id: 'astro',
    name: 'Astronomer',
    startMagic: 'satellite',
    bonus: 'Satellites',
    lore: 'Орбитальный контроль. Спутники крутятся без остановки — пассивный урон 360°. Силён с размером и числом.',
    atkMul: 1,
    spdMul: 1,
    hpMul: 1,
    color: '#E8E8FF',
  },
  {
    id: 'summoner',
    name: 'Summoner',
    startMagic: 'spirit',
    bonus: '+15% HP · Spirit',
    lore: 'Призыватель. Духи-фамильяры охотятся сами. Больше запаса HP, чтобы переживать ошибки позиционирования.',
    atkMul: 1,
    spdMul: 1,
    hpMul: 1.15,
    color: '#C9A0FF',
  },
];

// ─── Enemies ─────────────────────────────────────────────────────────────────
export type EnemyKind = 'swarm' | 'runner' | 'tank' | 'spitter' | 'wraith' | 'golem' | 'bat' | 'mage' | 'elite' | 'boss';

export type EnemyDef = {
  kind: EnemyKind;
  hp: number;
  speed: number;
  radius: number;
  damage: number;
  xp: number;
  color: string;
  score: number;
};

export const ENEMIES: Record<EnemyKind, EnemyDef> = {
  swarm: { kind: 'swarm', hp: 28, speed: 2.4, radius: 0.38, damage: 18, xp: 2, color: '#2A2A2A', score: 2 },
  runner: { kind: 'runner', hp: 18, speed: 4.2, radius: 0.32, damage: 16, xp: 2, color: '#3D2A2A', score: 2 },
  tank: { kind: 'tank', hp: 110, speed: 1.5, radius: 0.58, damage: 32, xp: 4, color: '#1A1A28', score: 4 },
  spitter: { kind: 'spitter', hp: 40, speed: 1.9, radius: 0.4, damage: 14, xp: 3, color: '#2A3D2A', score: 3 },
  wraith: { kind: 'wraith', hp: 45, speed: 3.2, radius: 0.4, damage: 22, xp: 4, color: '#4A4A6A', score: 4 },
  golem: { kind: 'golem', hp: 160, speed: 1.2, radius: 0.7, damage: 36, xp: 6, color: '#5A4A3A', score: 6 },
  bat: { kind: 'bat', hp: 12, speed: 5.0, radius: 0.28, damage: 12, xp: 1, color: '#3A2A4A', score: 1 },
  mage: { kind: 'mage', hp: 50, speed: 2.0, radius: 0.42, damage: 20, xp: 5, color: '#2A4A5A', score: 5 },
  elite: { kind: 'elite', hp: 220, speed: 2.6, radius: 0.65, damage: 38, xp: 14, color: '#4A1A5A', score: 18 },
  boss: { kind: 'boss', hp: 2800, speed: 1.7, radius: 1.5, damage: 55, xp: 100, color: '#5A1010', score: 120 },
};

export function enemyScale(timeMin: number) {
  const t = Math.max(0, timeMin);
  return {
    hp: 1 + t * 0.28 + t * t * 0.018,
    speed: 1 + Math.min(1.1, t * 0.055),
    damage: 1 + t * 0.14 + t * t * 0.008,
  };
}

// ─── Wave / spawn ────────────────────────────────────────────────────────────
export const SPAWN_BASE_RATE = 1.15;
export const SPAWN_RATE_GROWTH = 0.09;
export const MAX_ENEMIES = 55;
export const ELITE_INTERVAL = 55;
export const BOSS_WAVE_INTERVAL = 240; // 4 minutes
export const BOSS_INTERVAL = 9999; // legacy field spawn disabled

// ─── Orbs ────────────────────────────────────────────────────────────────────
export type OrbSize = 'small' | 'medium' | 'large';

export const ORB_XP: Record<OrbSize, number> = { small: 1, medium: 4, large: 15 };
export const ORB_RADIUS: Record<OrbSize, number> = { small: 0.22, medium: 0.32, large: 0.42 };

export const HEART_HEAL = 40;

// ─── Research / meta ─────────────────────────────────────────────────────────
export type ResearchId = 'atk' | 'hp' | 'spd' | 'cdr' | 'xp' | 'startLv';

export type ResearchDef = {
  id: ResearchId;
  name: string;
  max: number;
  perLevel: number;
  price: (lv: number) => number;
};

export const RESEARCH: ResearchDef[] = [
  { id: 'atk', name: 'Attack', max: 20, perLevel: 0.03, price: (lv) => 15 + lv * 8 },
  { id: 'hp', name: 'Health', max: 20, perLevel: 8, price: (lv) => 12 + lv * 7 },
  { id: 'spd', name: 'Speed', max: 15, perLevel: 0.02, price: (lv) => 18 + lv * 9 },
  { id: 'cdr', name: 'Cooldown', max: 15, perLevel: 0.015, price: (lv) => 20 + lv * 10 },
  { id: 'xp', name: 'XP Gain', max: 10, perLevel: 0.04, price: (lv) => 25 + lv * 12 },
  { id: 'startLv', name: 'Start Level', max: 5, perLevel: 1, price: (lv) => 80 + lv * 60 },
];

export type ResearchState = Record<ResearchId, number>;

export const emptyResearch = (): ResearchState => ({
  atk: 0,
  hp: 0,
  spd: 0,
  cdr: 0,
  xp: 0,
  startLv: 0,
});


// ─── Artifacts (from chests) ─────────────────────────────────────────────────

// ─── Artifacts ───────────────────────────────────────────────────────────────
export type ArtifactRarity = 'common' | 'rare' | 'epic' | 'legendary';

export type ArtifactId =
  | 'forcefield'
  | 'magnetring'
  | 'bloodstone'
  | 'chronometer'
  | 'spellbag'
  | 'boots'
  | 'crown'
  | 'shield'
  | 'embercore'
  | 'voidlens'
  | 'thornmail'
  | 'manawell'
  | 'luckycoin'
  | 'sharpfang'
  | 'ironheart'
  | 'windscarf'
  | 'soulgem'
  | 'phoenixfeather'
  | 'doomclock'
  | 'aegis'
  | 'infinitytome'
  | 'bloodmoon';

export type ArtifactDef = {
  id: ArtifactId;
  name: string;
  desc: string;
  color: string;
  rarity: ArtifactRarity;
  price: number; // shop price in run currency
};

export const RARITY_COLOR: Record<ArtifactRarity, string> = {
  common: '#B0BEC5',
  rare: '#42A5F5',
  epic: '#AB47BC',
  legendary: '#FFA726',
};

export const RARITY_LABEL: Record<ArtifactRarity, string> = {
  common: 'Обычный',
  rare: 'Редкий',
  epic: 'Эпический',
  legendary: 'Легендарный',
};

export const ARTIFACTS: Record<ArtifactId, ArtifactDef> = {
  forcefield: { id: 'forcefield', name: 'Force Field', desc: '+0.3s iframe после удара.', color: '#64B5F6', rarity: 'common', price: 25 },
  magnetring: { id: 'magnetring', name: 'Magnet Ring', desc: '+40% радиус подбора XP.', color: '#BA68C8', rarity: 'common', price: 30 },
  bloodstone: { id: 'bloodstone', name: 'Bloodstone', desc: '+40 HP и +1 реген.', color: '#EF5350', rarity: 'rare', price: 45 },
  chronometer: { id: 'chronometer', name: 'Chronometer', desc: '−12% кулдаун магий.', color: '#FFD54F', rarity: 'rare', price: 50 },
  spellbag: { id: 'spellbag', name: 'Spell Bag', desc: '+1 слот магии.', color: '#81C784', rarity: 'epic', price: 80 },
  boots: { id: 'boots', name: 'Wind Boots', desc: '+15% скорость.', color: '#4FC3F7', rarity: 'common', price: 28 },
  crown: { id: 'crown', name: 'Arcane Crown', desc: '+18% урон магий.', color: '#F48FB1', rarity: 'epic', price: 75 },
  shield: { id: 'shield', name: 'Ward Shield', desc: '−15% входящий урон.', color: '#90CAF9', rarity: 'rare', price: 48 },
  embercore: { id: 'embercore', name: 'Ember Core', desc: '+8% урон (огонь).', color: '#FF7043', rarity: 'rare', price: 40 },
  voidlens: { id: 'voidlens', name: 'Void Lens', desc: '+15% размер зон.', color: '#7E57C2', rarity: 'epic', price: 70 },
  thornmail: { id: 'thornmail', name: 'Thorn Mail', desc: '8 урона врагам при касании.', color: '#66BB6A', rarity: 'rare', price: 42 },
  manawell: { id: 'manawell', name: 'Mana Well', desc: '−10% CD + реген.', color: '#29B6F6', rarity: 'epic', price: 72 },
  luckycoin: { id: 'luckycoin', name: 'Lucky Coin', desc: '+20% валюты с убийств.', color: '#FFEE58', rarity: 'common', price: 22 },
  sharpfang: { id: 'sharpfang', name: 'Sharp Fang', desc: '+10% урон.', color: '#E57373', rarity: 'common', price: 26 },
  ironheart: { id: 'ironheart', name: 'Iron Heart', desc: '+60 max HP.', color: '#A1887F', rarity: 'rare', price: 44 },
  windscarf: { id: 'windscarf', name: 'Wind Scarf', desc: '+12% скорость + лёгкий iframe.', color: '#80DEEA', rarity: 'rare', price: 46 },
  soulgem: { id: 'soulgem', name: 'Soul Gem', desc: '+25% XP с убийств.', color: '#CE93D8', rarity: 'epic', price: 78 },
  phoenixfeather: { id: 'phoenixfeather', name: 'Phoenix Feather', desc: 'Один раз: не умереть, +50 HP.', color: '#FF8A65', rarity: 'legendary', price: 120 },
  doomclock: { id: 'doomclock', name: 'Doom Clock', desc: '−20% CD всех магий.', color: '#FFB74D', rarity: 'legendary', price: 130 },
  aegis: { id: 'aegis', name: 'Aegis', desc: '−25% входящий урон.', color: '#FFE082', rarity: 'legendary', price: 125 },
  infinitytome: { id: 'infinitytome', name: 'Infinity Tome', desc: '+1 слот и +15% урон.', color: '#B39DDB', rarity: 'legendary', price: 140 },
  bloodmoon: { id: 'bloodmoon', name: 'Blood Moon', desc: '+30% урон, −10% max HP.', color: '#EF9A9A', rarity: 'legendary', price: 135 },
};

/** Chest drop: common/rare only, 5% epic. No legendary. */
export function rollChestArtifact(owned: Set<ArtifactId>): ArtifactId | null {
  const pool = (Object.keys(ARTIFACTS) as ArtifactId[]).filter((id) => {
    if (owned.has(id)) return false;
    const r = ARTIFACTS[id].rarity;
    return r === 'common' || r === 'rare' || r === 'epic';
  });
  if (!pool.length) return null;
  const roll = Math.random();
  let rarity: ArtifactRarity = roll < 0.05 ? 'epic' : roll < 0.4 ? 'rare' : 'common';
  let filtered = pool.filter((id) => ARTIFACTS[id].rarity === rarity);
  if (!filtered.length) filtered = pool.filter((id) => ARTIFACTS[id].rarity !== 'epic');
  if (!filtered.length) filtered = pool;
  return filtered[Math.floor(Math.random() * filtered.length)];
}

export function rollLegendary(owned: Set<ArtifactId>): ArtifactId[] {
  const pool = (Object.keys(ARTIFACTS) as ArtifactId[]).filter(
    (id) => ARTIFACTS[id].rarity === 'legendary' && !owned.has(id)
  );
  const picks: ArtifactId[] = [];
  const copy = [...pool];
  while (picks.length < 3 && copy.length) {
    const i = Math.floor(Math.random() * copy.length);
    picks.push(copy.splice(i, 1)[0]);
  }
  return picks;
}

export function rollShopStock(owned: Set<ArtifactId>): ArtifactId[] {
  const all = (Object.keys(ARTIFACTS) as ArtifactId[]).filter((id) => !owned.has(id));
  const byR: Record<ArtifactRarity, ArtifactId[]> = { common: [], rare: [], epic: [], legendary: [] };
  for (const id of all) byR[ARTIFACTS[id].rarity].push(id);
  const stock: ArtifactId[] = [];
  const take = (arr: ArtifactId[], n: number) => {
    const c = [...arr];
    for (let i = 0; i < n && c.length; i++) {
      const j = Math.floor(Math.random() * c.length);
      stock.push(c.splice(j, 1)[0]);
    }
  };
  take(byR.common, 3);
  take(byR.rare, 2);
  take(byR.epic, 2);
  take(byR.legendary, 1);
  // pad to 8
  const rest = all.filter((id) => !stock.includes(id));
  while (stock.length < 8 && rest.length) {
    const j = Math.floor(Math.random() * rest.length);
    stock.push(rest.splice(j, 1)[0]);
  }
  return stock;
}



// ─── Boss waves ──────────────────────────────────────────────────────────────
export type BossId = 'titan' | 'lich' | 'hydra' | 'colossus';

export type BossDef = {
  id: BossId;
  name: string;
  hp: number;
  speed: number;
  radius: number;
  damage: number;
  color: string;
  arenaR: number;
  /** attack interval for basic shot */
  atkCd: number;
  /** ultimate interval */
  ultCd: number;
};

export const BOSSES: BossDef[] = [
  { id: 'titan', name: 'Stone Titan', hp: 3200, speed: 1.4, radius: 1.6, damage: 50, color: '#8D6E63', arenaR: 9, atkCd: 1.4, ultCd: 8 },
  { id: 'lich', name: 'Frost Lich', hp: 3800, speed: 1.8, radius: 1.4, damage: 45, color: '#4FC3F7', arenaR: 8.5, atkCd: 1.1, ultCd: 7 },
  { id: 'hydra', name: 'Chaos Hydra', hp: 4500, speed: 2.0, radius: 1.5, damage: 48, color: '#66BB6A', arenaR: 10, atkCd: 1.0, ultCd: 6.5 },
  { id: 'colossus', name: 'Void Colossus', hp: 5500, speed: 1.3, radius: 1.8, damage: 60, color: '#7E57C2', arenaR: 11, atkCd: 1.5, ultCd: 9 },
];

export const MAX_MAGIC_SLOTS = 5;
export const CHEST_INTERVAL = 42;
export const ALTAR_INTERVAL = 70;


// ─── Locations / stages ──────────────────────────────────────────────────────
export type LocationId = 'forest' | 'ruins' | 'swamp' | 'void' | 'citadel';

export type LocationDef = {
  id: LocationId;
  name: string;
  desc: string;
  /** clear color RGB 0-1 */
  bg: [number, number, number];
  grid: string;
  accent: string;
  enemyTint: string;
};

export const LOCATIONS: LocationDef[] = [
  {
    id: 'forest',
    name: 'Array Forest',
    desc: 'Туманный лес духов',
    bg: [0.04, 0.07, 0.06],
    grid: '#1A3A32',
    accent: '#5EEAD4',
    enemyTint: '#1A2A22',
  },
  {
    id: 'ruins',
    name: 'Broken Ruins',
    desc: 'Разрушенные руины',
    bg: [0.06, 0.05, 0.05],
    grid: '#3A2A28',
    accent: '#F5A26E',
    enemyTint: '#2A1A18',
  },
  {
    id: 'swamp',
    name: 'Toxic Swamp',
    desc: 'Ядовитые топи',
    bg: [0.04, 0.06, 0.04],
    grid: '#2A3A1A',
    accent: '#A8E06E',
    enemyTint: '#1A2A14',
  },
  {
    id: 'void',
    name: 'Void Shore',
    desc: 'Берег пустоты',
    bg: [0.03, 0.03, 0.08],
    grid: '#1A1A3A',
    accent: '#9B8CFF',
    enemyTint: '#141428',
  },
  {
    id: 'citadel',
    name: 'Dark Citadel',
    desc: 'Тёмная цитадель',
    bg: [0.05, 0.04, 0.05],
    grid: '#3A1A2A',
    accent: '#FF6B8A',
    enemyTint: '#2A1418',
  },
];
