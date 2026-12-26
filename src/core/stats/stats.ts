/**
 * Calcul des stats (formule de la génération 3 et suivantes), IV et EV.
 *
 *   PV     = floor(((2 × Base + IV + floor(EV / 4)) × Niveau) / 100) + Niveau + 10
 *   Autres = floor((floor(((2 × Base + IV + floor(EV / 4)) × Niveau) / 100) + 5) × Nature)
 */
import { STAT_KEYS, type NatureData, type StatBlock, type StatKey } from '../../data/schema';
import type { Rng } from '../rng';
import { natureTenths } from './natures';

export const IV_MAX = 31;
export const EV_MAX_PER_STAT = 252;
export const EV_MAX_TOTAL = 510;
export const LEVEL_MIN = 1;
export const LEVEL_MAX = 100;

export function zeroStats(): StatBlock {
  return { hp: 0, atk: 0, def: 0, spa: 0, spd: 0, spe: 0 };
}

export function mapStats(f: (key: StatKey) => number): StatBlock {
  return { hp: f('hp'), atk: f('atk'), def: f('def'), spa: f('spa'), spd: f('spd'), spe: f('spe') };
}

export function sumStats(block: StatBlock): number {
  return STAT_KEYS.reduce((sum, k) => sum + block[k], 0);
}

/** PV maximum. */
export function calcHp(base: number, iv: number, ev: number, level: number): number {
  return Math.floor(((2 * base + iv + Math.floor(ev / 4)) * level) / 100) + level + 10;
}

/** Attaque, Défense, Attaque Spéciale, Défense Spéciale ou Vitesse. */
export function calcOtherStat(base: number, iv: number, ev: number, level: number, tenths: 9 | 10 | 11): number {
  const raw = Math.floor(((2 * base + iv + Math.floor(ev / 4)) * level) / 100) + 5;
  return Math.floor((raw * tenths) / 10);
}

export function calcStats(base: StatBlock, ivs: StatBlock, evs: StatBlock, level: number, nature: NatureData): StatBlock {
  return mapStats((k) =>
    k === 'hp'
      ? calcHp(base.hp, ivs.hp, evs.hp, level)
      : calcOtherStat(base[k], ivs[k], evs[k], level, natureTenths(nature, k)),
  );
}

/** Six IV tirés au hasard entre 0 et 31. */
export function randomIvs(rng: Rng): StatBlock {
  return mapStats(() => rng.int(0, IV_MAX));
}

/**
 * Ajoute des EV en respectant les plafonds (252 par stat, 510 au total).
 * Les stats sont traitées dans l'ordre PV, Atq, Déf, AtqSpé, DéfSpé, Vit.
 * Retourne les nouveaux EV et ceux réellement gagnés.
 */
export function addEvs(current: StatBlock, gain: Partial<StatBlock>): { evs: StatBlock; gained: StatBlock } {
  const evs = { ...current };
  const gained = zeroStats();
  let total = sumStats(evs);
  for (const k of STAT_KEYS) {
    const wanted = Math.max(0, gain[k] ?? 0);
    const room = Math.min(EV_MAX_PER_STAT - evs[k], EV_MAX_TOTAL - total);
    const added = Math.max(0, Math.min(wanted, room));
    evs[k] += added;
    gained[k] = added;
    total += added;
  }
  return { evs, gained };
}

export function isValidIvs(ivs: StatBlock): boolean {
  return STAT_KEYS.every((k) => Number.isInteger(ivs[k]) && ivs[k] >= 0 && ivs[k] <= IV_MAX);
}

export function isValidEvs(evs: StatBlock): boolean {
  return (
    STAT_KEYS.every((k) => Number.isInteger(evs[k]) && evs[k] >= 0 && evs[k] <= EV_MAX_PER_STAT) &&
    sumStats(evs) <= EV_MAX_TOTAL
  );
}
