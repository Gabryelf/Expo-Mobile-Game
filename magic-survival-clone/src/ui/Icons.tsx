import { Image, View, StyleSheet } from 'react-native';
import type { ArtifactId, MagicId, PassiveId } from '../game/config';

const MAGIC_ICONS: Partial<Record<MagicId, number>> = {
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
  firestorm: require('../../assets/sprites/icons/firestorm.png'),
  stormbolt: require('../../assets/sprites/icons/stormbolt.png'),
  icespirit: require('../../assets/sprites/icons/icespirit.png'),
  voidbeam: require('../../assets/sprites/icons/voidbeam.png'),
  orbitnova: require('../../assets/sprites/icons/orbitnova.png'),
  uber_wizard: require('../../assets/sprites/icons/uber_wizard.png'),
  uber_pyro: require('../../assets/sprites/icons/uber_pyro.png'),
  uber_electro: require('../../assets/sprites/icons/uber_electro.png'),
  uber_astro: require('../../assets/sprites/icons/uber_astro.png'),
  uber_summoner: require('../../assets/sprites/icons/uber_summoner.png'),
};

const ART_ICONS: Partial<Record<ArtifactId, number>> = {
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
  luckycoin: require('../../assets/sprites/icons/art_luckycoin.png'),
  sharpfang: require('../../assets/sprites/icons/art_sharpfang.png'),
  ironheart: require('../../assets/sprites/icons/art_ironheart.png'),
  windscarf: require('../../assets/sprites/icons/art_windscarf.png'),
  soulgem: require('../../assets/sprites/icons/art_soulgem.png'),
  phoenixfeather: require('../../assets/sprites/icons/art_phoenixfeather.png'),
  doomclock: require('../../assets/sprites/icons/art_doomclock.png'),
  aegis: require('../../assets/sprites/icons/art_aegis.png'),
  infinitytome: require('../../assets/sprites/icons/art_infinitytome.png'),
  bloodmoon: require('../../assets/sprites/icons/art_bloodmoon.png'),
};

const PAS_ICONS: Record<string, number> = {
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
  const src = MAGIC_ICONS[id] ?? MAGIC_ICONS.bolt;
  return (
    <View style={[styles.box, { width: size, height: size, borderRadius: size * 0.2 }]}>
      <Image source={src!} style={{ width: size - 4, height: size - 4 }} resizeMode="contain" />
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
  const src = ART_ICONS[id] ?? ART_ICONS.forcefield;
  return (
    <View style={[styles.box, { width: size, height: size, borderRadius: size * 0.2 }]}>
      <Image source={src!} style={{ width: size - 4, height: size - 4 }} resizeMode="contain" />
    </View>
  );
}

export function ClassPortrait({ id, size = 96 }: { id: string; size?: number }) {
  const src = CLASS_ICONS[id] ?? CLASS_ICONS.wizard;
  return <Image source={src} style={{ width: size, height: size }} resizeMode="contain" />;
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
