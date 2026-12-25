import { Image, View, StyleSheet } from 'react-native';
import type { ArtifactId, MagicId, PassiveId } from '../game/config';

const MAGIC_ICONS: Record<MagicId, number> = {
  bolt: require('../../assets/sprites/icons/bolt.png'),
  fireball: require('../../assets/sprites/icons/fireball.png'),
  electric: require('../../assets/sprites/icons/electric.png'),
  satellite: require('../../assets/sprites/icons/satellite.png'),
  spirit: require('../../assets/sprites/icons/spirit.png'),
  blizzard: require('../../assets/sprites/icons/blizzard.png'),
  arcane: require('../../assets/sprites/icons/arcane.png'),
  meteor: require('../../assets/sprites/icons/meteor.png'),
  laser: require('../../assets/sprites/icons/laser.png'),
  orb: require('../../assets/sprites/icons/orb.png'),
  frostnova: require('../../assets/sprites/icons/frostnova.png'),
  cyclone: require('../../assets/sprites/icons/cyclone.png'),
  tsunami: require('../../assets/sprites/icons/tsunami.png'),
  shield: require('../../assets/sprites/icons/shield.png'),
};

const ART_ICONS: Record<ArtifactId, number> = {
  forcefield: require('../../assets/sprites/icons/art_forcefield.png'),
  magnetring: require('../../assets/sprites/icons/art_magnetring.png'),
  bloodstone: require('../../assets/sprites/icons/art_bloodstone.png'),
  chronometer: require('../../assets/sprites/icons/art_chronometer.png'),
  spellbag: require('../../assets/sprites/icons/art_spellbag.png'),
  boots: require('../../assets/sprites/icons/art_boots.png'),
  crown: require('../../assets/sprites/icons/art_crown.png'),
  shield: require('../../assets/sprites/icons/art_shield.png'),
  embercore: require('../../assets/sprites/icons/art_embercore.png'),
  voidlens: require('../../assets/sprites/icons/art_voidlens.png'),
  thornmail: require('../../assets/sprites/icons/art_thornmail.png'),
  manawell: require('../../assets/sprites/icons/art_manawell.png'),
};

const PAS_ICONS: Record<PassiveId, number> = {
  might: require('../../assets/sprites/icons/pas_might.png'),
  haste: require('../../assets/sprites/icons/pas_haste.png'),
  size: require('../../assets/sprites/icons/pas_size.png'),
  cooldown: require('../../assets/sprites/icons/pas_cooldown.png'),
  vitality: require('../../assets/sprites/icons/pas_vitality.png'),
  magnet: require('../../assets/sprites/icons/pas_magnet.png'),
  swift: require('../../assets/sprites/icons/pas_swift.png'),
  greed: require('../../assets/sprites/icons/pas_greed.png'),
  armor: require('../../assets/sprites/icons/pas_armor.png'),
  recovery: require('../../assets/sprites/icons/pas_recovery.png'),
};

const CLASS_ICONS: Record<string, number> = {
  wizard: require('../../assets/sprites/classes/wizard.png'),
  pyro: require('../../assets/sprites/classes/pyro.png'),
  electro: require('../../assets/sprites/classes/electro.png'),
  astro: require('../../assets/sprites/classes/astro.png'),
  summoner: require('../../assets/sprites/classes/summoner.png'),
};

type Props = { size?: number };

export function MagicIcon({ id, size = 32 }: { id: MagicId } & Props) {
  return (
    <View style={[styles.box, { width: size, height: size, borderRadius: size * 0.2 }]}>
      <Image source={MAGIC_ICONS[id]} style={{ width: size - 4, height: size - 4 }} resizeMode="contain" />
    </View>
  );
}

export function PassiveIcon({ id, size = 32 }: { id: PassiveId } & Props) {
  return (
    <View style={[styles.box, { width: size, height: size, borderRadius: size * 0.2 }]}>
      <Image source={PAS_ICONS[id]} style={{ width: size - 4, height: size - 4 }} resizeMode="contain" />
    </View>
  );
}

export function ArtifactIcon({ id, size = 32 }: { id: ArtifactId } & Props) {
  return (
    <View style={[styles.box, { width: size, height: size, borderRadius: size * 0.2 }]}>
      <Image source={ART_ICONS[id]} style={{ width: size - 4, height: size - 4 }} resizeMode="contain" />
    </View>
  );
}

export function ClassPortrait({ id, size = 96 }: { id: string; size?: number }) {
  const src = CLASS_ICONS[id] ?? CLASS_ICONS.wizard;
  return (
    <Image source={src} style={{ width: size, height: size }} resizeMode="contain" />
  );
}

const styles = StyleSheet.create({
  box: {
    backgroundColor: 'rgba(0,0,0,0.45)',
    borderWidth: 1,
    borderColor: 'rgba(255,255,255,0.12)',
    alignItems: 'center',
    justifyContent: 'center',
    overflow: 'hidden',
  },
});
