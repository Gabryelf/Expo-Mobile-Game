/** PNG sprite module — single frames + walk/attack cycles. */

export const PLAYER_WALK = [
  require('../../assets/sprites/player/walk_00.png'),
  require('../../assets/sprites/player/walk_01.png'),
  require('../../assets/sprites/player/walk_02.png'),
  require('../../assets/sprites/player/walk_03.png'),
  require('../../assets/sprites/player/walk_04.png'),
  require('../../assets/sprites/player/walk_05.png'),
  require('../../assets/sprites/player/walk_06.png'),
  require('../../assets/sprites/player/walk_07.png'),
];

export const PLAYER_IDLE = require('../../assets/sprites/player/idle.png');
export const PLAYER_ATTACK = [
  require('../../assets/sprites/player/attack_0.png'),
  require('../../assets/sprites/player/attack_1.png'),
];

export const ENEMY_FRAMES = {
  swarm: [
    require('../../assets/sprites/enemies/swarm_0.png'),
    require('../../assets/sprites/enemies/swarm_1.png'),
    require('../../assets/sprites/enemies/swarm_2.png'),
    require('../../assets/sprites/enemies/swarm_3.png'),
  ],
  runner: [
    require('../../assets/sprites/enemies/runner_0.png'),
    require('../../assets/sprites/enemies/runner_1.png'),
    require('../../assets/sprites/enemies/runner_2.png'),
    require('../../assets/sprites/enemies/runner_3.png'),
  ],
  tank: [
    require('../../assets/sprites/enemies/tank_0.png'),
    require('../../assets/sprites/enemies/tank_1.png'),
    require('../../assets/sprites/enemies/tank_2.png'),
    require('../../assets/sprites/enemies/tank_3.png'),
  ],
  spitter: [
    require('../../assets/sprites/enemies/spitter_0.png'),
    require('../../assets/sprites/enemies/spitter_1.png'),
    require('../../assets/sprites/enemies/spitter_2.png'),
    require('../../assets/sprites/enemies/spitter_3.png'),
  ],
  elite: [
    require('../../assets/sprites/enemies/elite_0.png'),
    require('../../assets/sprites/enemies/elite_1.png'),
    require('../../assets/sprites/enemies/elite_2.png'),
    require('../../assets/sprites/enemies/elite_3.png'),
  ],
  boss: [
    require('../../assets/sprites/enemies/boss_0.png'),
    require('../../assets/sprites/enemies/boss_1.png'),
    require('../../assets/sprites/enemies/boss_2.png'),
    require('../../assets/sprites/enemies/boss_3.png'),
  ],
};

export const PROJECTILE_ICON = {
  bolt: require('../../assets/sprites/projectiles/bolt.png'),
  fireball: require('../../assets/sprites/projectiles/fireball.png'),
  electric: require('../../assets/sprites/projectiles/electric.png'),
  satellite: require('../../assets/sprites/projectiles/satellite.png'),
  spirit: require('../../assets/sprites/projectiles/spirit.png'),
  blizzard: require('../../assets/sprites/projectiles/blizzard.png'),
  arcane: require('../../assets/sprites/projectiles/arcane.png'),
  meteor: require('../../assets/sprites/projectiles/meteor.png'),
  laser: require('../../assets/sprites/projectiles/laser.png'),
  orb: require('../../assets/sprites/projectiles/orb.png'),
};

export const TILE_ATLAS = {
  forest: require('../../assets/sprites/tiles/atlas_forest.png'),
  ruins: require('../../assets/sprites/tiles/atlas_ruins.png'),
  swamp: require('../../assets/sprites/tiles/atlas_swamp.png'),
  void: require('../../assets/sprites/tiles/atlas_void.png'),
  citadel: require('../../assets/sprites/tiles/atlas_citadel.png'),
};
