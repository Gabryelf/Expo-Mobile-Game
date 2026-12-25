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
export const MAX_LEVEL = 80;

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
  | 'shield';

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
export type EnemyKind = 'swarm' | 'runner' | 'tank' | 'spitter' | 'elite' | 'boss';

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
  swarm: { kind: 'swarm', hp: 22, speed: 2.6, radius: 0.38, damage: 12, xp: 1, color: '#2A2A2A', score: 1 },
  runner: { kind: 'runner', hp: 14, speed: 4.4, radius: 0.32, damage: 10, xp: 1, color: '#3D2A2A', score: 1 },
  tank: { kind: 'tank', hp: 90, speed: 1.7, radius: 0.55, damage: 22, xp: 3, color: '#1A1A28', score: 3 },
  spitter: { kind: 'spitter', hp: 35, speed: 2.1, radius: 0.4, damage: 8, xp: 2, color: '#2A3D2A', score: 2 },
  elite: { kind: 'elite', hp: 180, speed: 2.9, radius: 0.65, damage: 28, xp: 12, color: '#4A1A5A', score: 15 },
  boss: { kind: 'boss', hp: 1200, speed: 1.9, radius: 1.4, damage: 40, xp: 80, color: '#5A1010', score: 100 },
};

export function enemyScale(timeMin: number) {
  const t = Math.max(0, timeMin);
  return {
    hp: 1 + t * 0.22 + t * t * 0.012,
    speed: 1 + Math.min(0.7, t * 0.04),
    damage: 1 + t * 0.08,
  };
}

// ─── Wave / spawn ────────────────────────────────────────────────────────────
export const SPAWN_BASE_RATE = 2.8;
export const SPAWN_RATE_GROWTH = 0.18;
export const MAX_ENEMIES = 280;
export const ELITE_INTERVAL = 55;
export const BOSS_INTERVAL = 150;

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
  | 'manawell';

export type ArtifactDef = {
  id: ArtifactId;
  name: string;
  desc: string;
  color: string;
};

export const ARTIFACTS: Record<ArtifactId, ArtifactDef> = {
  forcefield: { id: 'forcefield', name: 'Force Field', desc: 'После получения урона даёт +0.3 с неуязвимости. Помогает выходить из окружения.', color: '#7EC8FF' },
  magnetring: { id: 'magnetring', name: 'Magnet Ring', desc: '+40% к радиусу сбора орбов и сердец. Орбы сами летят к вам с большей дистанции.', color: '#C77DFF' },
  bloodstone: { id: 'bloodstone', name: 'Bloodstone', desc: '+40 макс. HP и +1 HP/с регена. Базовый танк-артефакт.', color: '#FF5566' },
  chronometer: { id: 'chronometer', name: 'Chronometer', desc: '−12% кулдаун всех магий. Ускоряет весь билд.', color: '#F5D76E' },
  spellbag: { id: 'spellbag', name: 'Spell Bag', desc: '+1 слот активной магии (можно держать больше заклинаний одновременно).', color: '#55FFAA' },
  boots: { id: 'boots', name: 'Wind Boots', desc: '+15% скорости передвижения. Критично против быстрых runner-ов.', color: '#A8D8FF' },
  crown: { id: 'crown', name: 'Arcane Crown', desc: '+18% урона всей магии. Прямой буст DPS.', color: '#FF9CE8' },
  shield: { id: 'shield', name: 'Ward Shield', desc: '−15% входящего урона. Снижает урон от касаний элит и боссов.', color: '#88AADD' },
  embercore: { id: 'embercore', name: 'Ember Core', desc: '+12% урон огненных магий (Fireball, Meteor). Раскалённое ядро.', color: '#FF7043' },
  voidlens: { id: 'voidlens', name: 'Void Lens', desc: '+15% размер всех зон и аур. Искажает пространство.', color: '#7E57C2' },
  thornmail: { id: 'thornmail', name: 'Thorn Mail', desc: 'При касании враги получают 8 урона. Шипы на плаще.', color: '#66BB6A' },
  manawell: { id: 'manawell', name: 'Mana Well', desc: '−10% кулдаун + небольшой реген HP. Источник эфира.', color: '#29B6F6' },
};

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
