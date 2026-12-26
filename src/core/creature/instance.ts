/**
 * Une créature possédée ou rencontrée : tout ce qui varie d'un individu à l'autre.
 * Les stats ne sont pas stockées : elles se recalculent à partir de l'espèce, du niveau, des IV,
 * des EV et de la nature. Seuls les PV actuels sont conservés.
 */
import { getCreature, getNature } from '../../data';
import type { CreatureData, MajorStatus, StatBlock } from '../../data/schema';
import type { Rng } from '../rng';
import { expForLevel } from '../stats/experience';
import { BASE_FRIENDSHIP, clampFriendship } from '../stats/friendship';
import { randomNatureId } from '../stats/natures';
import { LEVEL_MAX, LEVEL_MIN, calcStats, randomIvs, zeroStats } from '../stats/stats';
import { defaultMoves } from './learnset';
import { MAX_MOVES, maxPp, newMoveSlot, type MoveSlot } from './move-slot';

export interface CreatureInstance {
  /** Identifiant unique dans la partie. */
  uid: number;
  species: number;
  nickname: string | null;
  level: number;
  /** XP totale accumulée. */
  exp: number;
  nature: string;
  ivs: StatBlock;
  evs: StatBlock;
  moves: MoveSlot[];
  /** PV actuels. */
  hp: number;
  status: MajorStatus | null;
  /** Tours de sommeil restants (le sommeil persiste hors combat). */
  sleepTurns: number;
  friendship: number;
  heldItem: string | null;
  /** Dresseur d'origine. */
  ot: { name: string; id: number };
  met: { level: number; place: string };
}

export interface CreateOptions {
  species: number;
  level: number;
  uid: number;
  rng: Rng;
  nature?: string;
  ivs?: StatBlock;
  evs?: StatBlock;
  /** Attaques imposées (dresseurs) ; sinon les 4 dernières apprises au niveau. */
  moves?: readonly string[];
  nickname?: string | null;
  friendship?: number;
  heldItem?: string | null;
  ot?: { name: string; id: number };
  place?: string;
}

export function createCreature(options: CreateOptions): CreatureInstance {
  const species = getCreature(options.species);
  const level = Math.max(LEVEL_MIN, Math.min(LEVEL_MAX, Math.floor(options.level)));
  const moveIds = options.moves ?? defaultMoves(species, level);
  const creature: CreatureInstance = {
    uid: options.uid,
    species: species.id,
    nickname: options.nickname ?? null,
    level,
    exp: expForLevel(species.growthRate, level),
    nature: options.nature ?? randomNatureId(options.rng),
    ivs: options.ivs ? { ...options.ivs } : randomIvs(options.rng),
    evs: options.evs ? { ...options.evs } : zeroStats(),
    moves: moveIds.slice(0, MAX_MOVES).map(newMoveSlot),
    hp: 0,
    status: null,
    sleepTurns: 0,
    friendship: clampFriendship(options.friendship ?? BASE_FRIENDSHIP),
    heldItem: options.heldItem ?? null,
    ot: options.ot ? { ...options.ot } : { name: '', id: 0 },
    met: { level, place: options.place ?? '' },
  };
  creature.hp = computeStats(creature).hp;
  return creature;
}

export function speciesOf(creature: CreatureInstance): CreatureData {
  return getCreature(creature.species);
}

/** Stats actuelles (forme normale). Les formes Éveillées passent `baseOverride` (phase 4). */
export function computeStats(creature: CreatureInstance, baseOverride?: StatBlock): StatBlock {
  const base = baseOverride ?? getCreature(creature.species).baseStats;
  return calcStats(base, creature.ivs, creature.evs, creature.level, getNature(creature.nature));
}

export function maxHp(creature: CreatureInstance): number {
  return computeStats(creature).hp;
}

export function displayName(creature: CreatureInstance): string {
  return creature.nickname ?? getCreature(creature.species).name.fr;
}

export function isFainted(creature: CreatureInstance): boolean {
  return creature.hp <= 0;
}

/** Soin complet : PV, statut et PP. Retourne vrai si quelque chose avait besoin d'être soigné. */
export function healFully(creature: CreatureInstance): boolean {
  const max = maxHp(creature);
  let changed = creature.hp < max || creature.status !== null;
  creature.hp = max;
  creature.status = null;
  creature.sleepTurns = 0;
  for (const slot of creature.moves) {
    const full = maxPp(slot.id, slot.ppUps);
    if (slot.pp < full) changed = true;
    slot.pp = full;
  }
  return changed;
}

export function cloneCreature(creature: CreatureInstance): CreatureInstance {
  return structuredClone(creature);
}
