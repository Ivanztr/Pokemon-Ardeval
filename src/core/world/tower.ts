/**
 * Tour Aurore (post-game) : des séries de 7 combats sans soin, au niveau 50, avec des copies de
 * l'équipe. Les victoires d'affilée s'additionnent d'une série à l'autre ; la 49e se gagne contre le
 * Maître de la Tour, qui éveille son Pokémon.
 *
 * Cahier des charges : 7 combats, pas de soin entre eux, niveau 50, Points Aurore, boosts, CT rares et
 * Super Bonbons, Maître au 49e combat d'affilée.
 * Nouveau (signalé) : la taille et la force des équipes adverses, les noms des adversaires, le barème
 * des points et les prix, et les règles suivantes : l'équipe est soignée au début de chaque série,
 * le sac reste au comptoir (Bracelet Prisme excepté), on ne gagne ni XP ni argent, abandonner ou
 * perdre remet la suite à zéro.
 */
import { CREATURES, getCreature, getItem } from '../../data';
import type { TrainerMemberData } from '../../data/schema';
import { bestMoves } from '../creature/best-moves';
import { cloneCreature, healFully, type CreatureInstance } from '../creature/instance';
import { expForLevel } from '../stats/experience';
import { addItem, countOf, roomFor, type Bag } from '../inventory/bag';
import type { Rng } from '../rng';
import type { AiLevel } from '../battle/types';
import type { Flags } from './rematch';

export { TOWER_MASTER_ID } from './rematch';

export const TOWER_LEVEL = 50;
export const TOWER_SERIES = 7;
export const TOWER_MASTER_FIGHT = 49;

export const TOWER_FLAGS = {
  /** Victoires d'affilée. */
  streak: 'tower:streak',
  /** Record de victoires d'affilée. */
  best: 'tower:best',
  points: 'tower:points',
  /** Victoires contre le Maître de la Tour. */
  master: 'tower:master',
} as const;

const count = (flags: Readonly<Flags>, key: string): number => {
  const value = flags[key];
  return typeof value === 'number' ? value : 0;
};

export const towerStreak = (flags: Readonly<Flags>): number => count(flags, TOWER_FLAGS.streak);
export const towerBest = (flags: Readonly<Flags>): number => count(flags, TOWER_FLAGS.best);
export const towerPoints = (flags: Readonly<Flags>): number => count(flags, TOWER_FLAGS.points);
export const towerMasterWins = (flags: Readonly<Flags>): number => count(flags, TOWER_FLAGS.master);

/** Copies de l'équipe au niveau 50, en pleine forme. Les originaux ne changent pas. */
export function towerParty(party: readonly CreatureInstance[]): CreatureInstance[] {
  return party.map((original) => {
    const copy = cloneCreature(original);
    copy.level = TOWER_LEVEL;
    copy.exp = expForLevel(getCreature(copy.species).growthRate, TOWER_LEVEL);
    healFully(copy);
    return copy;
  });
}

/** Le n-ième combat d'affilée (à partir de 1) est-il contre le Maître ? */
export const isMasterFight = (n: number): boolean => n > 0 && n % TOWER_MASTER_FIGHT === 0;

export interface TowerRival {
  title: string;
  name: string;
  look: string;
}

/** Adversaires de la Tour (nouveaux, signalés). L'apparence est celle d'une catégorie existante. */
const RIVALS: readonly TowerRival[] = [
  { title: 'Gentleman', name: 'Anselme', look: 'gentleman' },
  { title: 'Médium', name: 'Séraphine', look: 'psychic' },
  { title: 'Karatéka', name: 'Tristan', look: 'blackbelt' },
  { title: 'Scientifique', name: 'Maude', look: 'scientist' },
  { title: 'Ranger', name: 'Colin', look: 'ranger' },
  { title: 'Nageuse', name: 'Ondine', look: 'swimmer' },
  { title: 'Marin', name: 'Yann', look: 'sailor' },
  { title: 'Randonneur', name: 'Barnabé', look: 'hiker' },
  { title: 'Skieuse', name: 'Solveig', look: 'skier' },
  { title: 'Archéologue', name: 'Fulbert', look: 'archeologist' },
  { title: 'Dresseur Aguerri', name: 'Malo', look: 'veteran' },
  { title: 'Dresseuse Aguerrie', name: 'Isaure', look: 'veteran' },
  { title: 'Botaniste', name: 'Aliénor', look: 'botanist' },
  { title: 'Ouvrier', name: 'Gaston', look: 'worker' },
];

export interface TowerOpponent extends TowerRival {
  ai: Exclude<AiLevel, 'wild' | 'perfect'>;
  team: TrainerMemberData[];
}

/** Difficulté d'une série (0 : la première) : elle ne monte plus après la septième. */
interface Tier {
  size: number;
  minBst: number;
  ivs: number;
  ev: number;
  ai: TowerOpponent['ai'];
}

export function towerTier(series: number): Tier {
  const s = Math.min(6, Math.max(0, series));
  return { size: s < 4 ? 3 : 4, minBst: 380 + s * 15, ivs: Math.min(31, 7 + s * 4), ev: s * 14, ai: s < 2 ? 'trainer' : 'champion' };
}

/** Formes finales ordinaires : ni légendaires, ni Métamorph (qui n'a qu'une attaque). */
const POOL = CREATURES.filter((c) => c.rarity === 'standard' && c.evolutions.length === 0 && c.learnset.length > 1);

export const seriesOf = (n: number): number => Math.floor((n - 1) / TOWER_SERIES);

/** Adversaire du n-ième combat d'affilée (hors Maître de la Tour) ; `met` : ceux déjà croisés dans la série. */
export function towerOpponent(n: number, rng: Rng, met: ReadonlySet<string> = new Set()): TowerOpponent {
  const tier = towerTier(seriesOf(n));
  const pool = POOL.filter((c) => c.bst >= tier.minBst);
  const team: TrainerMemberData[] = [];
  const types = new Set<string>();
  while (team.length < tier.size) {
    // Des types variés : on évite de reprendre un type principal déjà présent.
    const fresh = pool.filter((c) => !team.some((m) => m.species === c.id) && !types.has(c.types[0]!));
    const species = rng.pick(fresh.length > 0 ? fresh : pool.filter((c) => !team.some((m) => m.species === c.id)));
    types.add(species.types[0]!);
    const ev = tier.ev;
    team.push({
      species: species.id,
      level: TOWER_LEVEL,
      heldItem: null,
      moves: bestMoves(species.id, TOWER_LEVEL),
      ivs: tier.ivs,
      evs: { hp: ev, atk: ev, def: ev, spa: ev, spd: ev, spe: ev },
    });
  }
  const fresh = RIVALS.filter((r) => !met.has(r.name));
  return { ...rng.pick(fresh.length > 0 ? fresh : RIVALS), ai: tier.ai, team };
}

// --- Points Aurore ----------------------------------------------------------------------------

/** Points des 7 combats d'une série : 17, puis une prime de fin de série de 3 à 9. */
const FIGHT_POINTS = [1, 1, 2, 2, 3, 3, 5] as const;
export const MASTER_POINTS = 30;

export interface TowerReward {
  points: number;
  /** Prime de fin de série comprise dans `points`. */
  bonus: number;
}

export function towerReward(n: number): TowerReward {
  const inSeries = (n - 1) % TOWER_SERIES;
  const base = isMasterFight(n) ? MASTER_POINTS : FIGHT_POINTS[inSeries]!;
  const bonus = inSeries === TOWER_SERIES - 1 ? Math.min(9, 3 + seriesOf(n)) : 0;
  return { points: base + bonus, bonus };
}

/** Victoire : la suite s'allonge, le record et les points montent. */
export function recordTowerWin(flags: Flags): TowerReward & { n: number; record: boolean } {
  const n = towerStreak(flags) + 1;
  const reward = towerReward(n);
  const record = n > towerBest(flags);
  flags[TOWER_FLAGS.streak] = n;
  if (record) flags[TOWER_FLAGS.best] = n;
  flags[TOWER_FLAGS.points] = towerPoints(flags) + reward.points;
  if (isMasterFight(n)) flags[TOWER_FLAGS.master] = towerMasterWins(flags) + 1;
  return { ...reward, n, record };
}

/** Défaite ou abandon : la suite repart de zéro ; les points restent. */
export function endTowerStreak(flags: Flags): void {
  flags[TOWER_FLAGS.streak] = 0;
}

export interface TowerPrize {
  item: string;
  points: number;
}

/** Échanges : boosts de combat, vitamines, PP Plus, Super Bonbon, puis des DT qu'aucune Boutique ne vend. */
export const TOWER_PRIZES: readonly TowerPrize[] = [
  { item: 'x_attack', points: 1 },
  { item: 'x_defense', points: 1 },
  { item: 'x_speed', points: 1 },
  { item: 'x_special', points: 1 },
  { item: 'dire_hit', points: 1 },
  { item: 'guard_spec', points: 1 },
  { item: 'hp_up', points: 4 },
  { item: 'protein', points: 4 },
  { item: 'iron', points: 4 },
  { item: 'carbos', points: 4 },
  { item: 'calcium', points: 4 },
  { item: 'zinc', points: 4 },
  { item: 'pp_up', points: 5 },
  { item: 'rare_candy', points: 6 },
  { item: 'DT48', points: 20 },
  { item: 'DT50', points: 20 },
  { item: 'DT22', points: 25 },
  { item: 'DT11', points: 25 },
  { item: 'DT34', points: 25 },
  { item: 'DT26', points: 30 },
  { item: 'DT23', points: 30 },
  { item: 'DT12', points: 30 },
];

/** Combien d'exemplaires peut-on prendre ? (Une DT ne s'use pas : une seule.) */
export function maxPrizes(flags: Readonly<Flags>, bag: Bag, prize: TowerPrize): number {
  const item = getItem(prize.item);
  const limit = item.category === 'machine' ? (countOf(bag, prize.item) > 0 ? 0 : 1) : 99;
  return Math.max(0, Math.min(limit, roomFor(bag, prize.item), Math.floor(towerPoints(flags) / prize.points)));
}

export function takePrize(flags: Flags, bag: Bag, prize: TowerPrize, quantity: number): boolean {
  if (quantity <= 0 || quantity > maxPrizes(flags, bag, prize)) return false;
  flags[TOWER_FLAGS.points] = towerPoints(flags) - prize.points * quantity;
  addItem(bag, prize.item, quantity);
  return true;
}
