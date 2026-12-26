/**
 * Statuts majeurs : Brûlure, Gel, Paralysie, Poison, Poison grave, Sommeil.
 * Un seul à la fois ; il persiste après le combat (le sommeil garde ses tours restants).
 *
 * Immunités de type : Feu ne brûle pas, Glace ne gèle pas, Électrique n'est pas paralysé,
 * Poison et Acier ne sont pas empoisonnés. Les poudres n'affectent pas le type Plante.
 * Veille Éternelle empêche le sommeil.
 *
 * Fin de tour : brûlure 1/16, poison 1/8, poison grave n/16 (n = 1, 2, 3… depuis l'entrée).
 * Paralysie : Vitesse ×0,5 et 25 % de chances de ne pas agir. Gel : 20 % de dégel par tour,
 * dégel immédiat si une attaque Feu le touche. Sommeil : 1 à 3 tours.
 */
import type { MajorStatus, MoveData } from '../../data/schema';
import type { Rng } from '../rng';
import { battlerMaxHp, defenderAbility, hasType } from './battler';
import type { Battler } from './types';

export const STATUS_NAMES: Record<MajorStatus, string> = {
  brn: 'Brûlure',
  frz: 'Gel',
  par: 'Paralysie',
  psn: 'Poison',
  tox: 'Poison grave',
  slp: 'Sommeil',
};

/** Abréviations des badges de statut. */
export const STATUS_SHORT: Record<MajorStatus, string> = {
  brn: 'BRU',
  frz: 'GEL',
  par: 'PAR',
  psn: 'PSN',
  tox: 'PSN',
  slp: 'SOM',
};

export const STATUS_COLORS: Record<MajorStatus, number> = {
  brn: 0xec7a30,
  frz: 0x4eb2e2,
  par: 0xf8b242,
  psn: 0x7e52b6,
  tox: 0x523484,
  slp: 0x6e7292,
};

export const STATUS_INFLICTED: Record<MajorStatus, (name: string) => string> = {
  brn: (n) => `${n} est brûlé !`,
  frz: (n) => `${n} est gelé !`,
  par: (n) => `${n} est paralysé ! Il aura du mal à attaquer.`,
  psn: (n) => `${n} est empoisonné !`,
  tox: (n) => `${n} est gravement empoisonné !`,
  slp: (n) => `${n} s'endort !`,
};

export const STATUS_ALREADY: Record<MajorStatus, (name: string) => string> = {
  brn: (n) => `${n} est déjà brûlé.`,
  frz: (n) => `${n} est déjà gelé.`,
  par: (n) => `${n} est déjà paralysé.`,
  psn: (n) => `${n} est déjà empoisonné.`,
  tox: (n) => `${n} est déjà empoisonné.`,
  slp: (n) => `${n} dort déjà.`,
};

export const SLEEP_MIN_TURNS = 1;
export const SLEEP_MAX_TURNS = 3;
export const REST_SLEEP_TURNS = 2;
export const FULL_PARALYSIS_CHANCE = 25;
export const THAW_CHANCE = 20;

/** Types immunisés contre chaque statut. */
export function statusTypeImmune(b: Battler, status: MajorStatus): boolean {
  switch (status) {
    case 'brn':
      return hasType(b, 'fire');
    case 'frz':
      return hasType(b, 'ice');
    case 'par':
      return hasType(b, 'electric');
    case 'psn':
    case 'tox':
      return hasType(b, 'poison') || hasType(b, 'steel');
    case 'slp':
      return false;
  }
}

export type StatusBlock = 'already' | 'hasOther' | 'immune' | 'substitute' | null;

/**
 * Peut-on infliger ce statut ? `source` : la créature qui l'inflige (null : effet de terrain).
 * Retourne la raison du refus, ou null si c'est possible.
 */
export function statusBlockReason(
  target: Battler,
  status: MajorStatus,
  source: Battler | null,
  move: MoveData | null,
): StatusBlock {
  if (target.creature.status === status || (status === 'psn' && target.creature.status === 'tox'))
    return 'already';
  if (target.creature.status !== null) return 'hasOther';
  if (statusTypeImmune(target, status)) return 'immune';
  if (move?.flags.includes('powder') && hasType(target, 'grass')) return 'immune';
  if (status === 'slp') {
    const vigil = source ? defenderAbility(target, source, 'statusImmunity') : null;
    if (vigil?.status === 'slp' || (!source && target.ability === 'eternal_vigil')) return 'immune';
  }
  if (source && source !== target && target.volatile.substitute > 0) return 'substitute';
  return null;
}

/** Inflige le statut (sans vérification). */
export function inflictStatus(target: Battler, status: MajorStatus, rng: Rng): void {
  target.creature.status = status;
  if (status === 'slp') target.creature.sleepTurns = rng.int(SLEEP_MIN_TURNS, SLEEP_MAX_TURNS);
  if (status === 'tox') target.volatile.toxicCounter = 1;
}

export function cureStatus(b: Battler): void {
  b.creature.status = null;
  b.creature.sleepTurns = 0;
  b.volatile.toxicCounter = 0;
}

/** Dégâts de statut en fin de tour (0 si aucun). Fait avancer le compteur du poison grave. */
export function statusDamage(b: Battler): number {
  const max = battlerMaxHp(b);
  switch (b.creature.status) {
    case 'brn':
      return Math.max(1, Math.floor(max / 16));
    case 'psn':
      return Math.max(1, Math.floor(max / 8));
    case 'tox': {
      const n = Math.max(1, b.volatile.toxicCounter);
      b.volatile.toxicCounter = Math.min(15, n + 1);
      return Math.max(1, Math.floor((max * n) / 16));
    }
    default:
      return 0;
  }
}

export const STATUS_HURT: Partial<Record<MajorStatus, (name: string) => string>> = {
  brn: (n) => `${n} souffre de sa brûlure !`,
  psn: (n) => `${n} souffre du poison !`,
  tox: (n) => `${n} souffre du poison !`,
};
