/** Natures : effet sur les stats et tirage au hasard. */
import { NATURES, getNature } from '../../data';
import type { NatureData, StatKey } from '../../data/schema';
import type { Rng } from '../rng';

/**
 * Multiplicateur de nature exprimé en dixièmes (11, 10 ou 9), pour calculer en entiers :
 * floor(x × 11 / 10) évite les erreurs d'arrondi des flottants (x × 1,1).
 */
export function natureTenths(nature: NatureData, stat: StatKey): 9 | 10 | 11 {
  if (stat === 'hp') return 10;
  if (nature.up === stat) return 11;
  if (nature.down === stat) return 9;
  return 10;
}

/** Multiplicateur de nature sous forme décimale (1,1 / 1 / 0,9), pour l'affichage. */
export function natureMultiplier(nature: NatureData, stat: StatKey): number {
  return natureTenths(nature, stat) / 10;
}

export function randomNatureId(rng: Rng): string {
  return rng.pick(NATURES).id;
}

export function natureName(id: string): string {
  return getNature(id).name;
}
