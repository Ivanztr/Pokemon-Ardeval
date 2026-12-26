/**
 * Préparation des combats : règles, créature sauvage, équipe d'un dresseur.
 * Les créatures adverses ont des uid négatifs : elles ne sont pas dans la partie
 * (une créature capturée reçoit un vrai uid à la fin du combat).
 */
import type { StatBlock, TrainerData, TrainerMemberData, Weather } from '../../data/schema';
import { createCreature, type CreatureInstance } from '../creature/instance';
import type { Rng } from '../rng';
import { FRIENDSHIP_MAX } from '../stats/friendship';
import { zeroStats } from '../stats/stats';
import type { BattleRequest, BattleRules, TrainerInfo } from './types';

export function wildRules(zoneWeather: Weather | null = null): BattleRules {
  return {
    kind: 'wild',
    canFlee: true,
    canCapture: true,
    allowMasterSphere: true,
    zoneWeather,
    defeatReturn: 'center',
  };
}

export function trainerRules(
  zoneWeather: Weather | null = null,
  defeatReturn: BattleRules['defeatReturn'] = 'center',
): BattleRules {
  return {
    kind: 'trainer',
    canFlee: false,
    canCapture: false,
    allowMasterSphere: false,
    zoneWeather,
    defeatReturn,
  };
}

export function wildCreature(species: number, level: number, rng: Rng, place = ''): CreatureInstance {
  return createCreature({ species, level, uid: -1, rng, place });
}

export interface TrainerMemberSpec {
  species: number;
  level: number;
  moves?: readonly string[];
  heldItem?: string | null;
  nature?: string;
  ivs?: StatBlock;
  evs?: StatBlock;
}

/**
 * Équipe d'un dresseur. Ses créatures ont une Amitié de 255 : la condition d'Amitié de l'Éveil
 * ne les bloque jamais (donnée nouvelle, signalée).
 */
export function trainerTeam(specs: readonly TrainerMemberSpec[], rng: Rng): CreatureInstance[] {
  return specs.map((spec, i) =>
    createCreature({
      species: spec.species,
      level: spec.level,
      uid: -(i + 2),
      rng,
      moves: spec.moves,
      heldItem: spec.heldItem ?? null,
      nature: spec.nature,
      ivs: spec.ivs,
      evs: spec.evs,
      friendship: FRIENDSHIP_MAX,
    }),
  );
}

/** Équipe écrite dans les données (IV en un seul nombre, EV partiels). */
export function memberSpecs(team: readonly TrainerMemberData[]): TrainerMemberSpec[] {
  return team.map((m) => ({
    species: m.species,
    level: m.level,
    heldItem: m.heldItem,
    moves: m.moves,
    nature: m.nature,
    ...(m.ivs === undefined ? {} : { ivs: { hp: m.ivs, atk: m.ivs, def: m.ivs, spa: m.ivs, spd: m.ivs, spe: m.ivs } }),
    ...(m.evs === undefined ? {} : { evs: { ...zeroStats(), ...m.evs } }),
  }));
}

/** Ce que le moteur doit savoir d'un dresseur des données. */
export function trainerInfo(data: TrainerData): TrainerInfo {
  return {
    title: data.title,
    name: data.name,
    payout: data.payout,
    ai: data.ai,
    items: data.items.map((i) => ({ ...i })),
    hasBracelet: data.hasBracelet,
    hasAmplifier: data.hasAmplifier,
    portrait: data.portrait,
    music: data.music,
  };
}

export interface PlayerSide {
  party: CreatureInstance[];
  bag: Record<string, number>;
}

/** Le Bracelet Prisme est un objet clé du sac. */
export function hasBracelet(bag: Record<string, number>): boolean {
  return (bag['prism_bracelet'] ?? 0) > 0;
}

export function wildBattle(player: PlayerSide, foe: CreatureInstance, zoneWeather: Weather | null = null): BattleRequest {
  return {
    rules: wildRules(zoneWeather),
    party: player.party,
    foes: [foe],
    trainer: null,
    playerHasBracelet: hasBracelet(player.bag),
    bag: player.bag,
  };
}

export function trainerBattle(
  player: PlayerSide,
  trainer: TrainerInfo,
  team: CreatureInstance[],
  rules: BattleRules = trainerRules(),
): BattleRequest {
  return {
    rules,
    party: player.party,
    foes: team,
    trainer,
    playerHasBracelet: hasBracelet(player.bag),
    bag: player.bag,
  };
}
