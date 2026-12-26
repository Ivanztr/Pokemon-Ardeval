/**
 * Rencontres sauvages : tirage dans les tables de l'onglet Rencontres du tableur
 * (taux en %, niveau entre le min et le max de la ligne).
 *
 * Chance de rencontre par pas (hautes herbes, grotte, surf) : 1 sur 10.
 * Pêche : ça mord 3 fois sur 4. Ces deux valeurs sont nouvelles (signalées).
 */
import type { EncounterSlot, EncounterTableMethod, EncounterZoneData } from '../../data/schema';
import type { Rng } from '../rng';

export const STEP_ENCOUNTER_PERCENT = 10;
export const FISHING_BITE_PERCENT = 75;

export type FishingRod = 'old_rod' | 'good_rod' | 'super_rod';

export const ROD_METHOD: Record<FishingRod, EncounterTableMethod> = {
  old_rod: 'old',
  good_rod: 'good',
  super_rod: 'super',
};

export interface WildPick {
  species: number;
  level: number;
}

/** Tire une ligne de la table selon les taux, puis un niveau entre min et max. */
export function pickSlot(slots: readonly EncounterSlot[], rng: Rng): WildPick | null {
  const total = slots.reduce((sum, s) => sum + s.rate, 0);
  if (total <= 0) return null;
  let roll = rng.int(1, total);
  for (const slot of slots) {
    roll -= slot.rate;
    if (roll <= 0) return { species: slot.species, level: rng.int(slot.min, slot.max) };
  }
  const last = slots[slots.length - 1];
  return last ? { species: last.species, level: last.max } : null;
}

export function hasTable(zone: EncounterZoneData | undefined, method: EncounterTableMethod): boolean {
  return (zone?.tables[method]?.length ?? 0) > 0;
}

/** Rencontre après un pas : null la plupart du temps. */
export function rollStepEncounter(zone: EncounterZoneData | undefined, method: EncounterTableMethod, rng: Rng): WildPick | null {
  const slots = zone?.tables[method];
  if (!slots || slots.length === 0) return null;
  if (!rng.chance(STEP_ENCOUNTER_PERCENT)) return null;
  return pickSlot(slots, rng);
}

export type FishingResult = { kind: 'noTable' } | { kind: 'nothing' } | { kind: 'bite'; pick: WildPick };

/** Pêche avec une canne face à l'eau. */
export function fish(zone: EncounterZoneData | undefined, rod: FishingRod, rng: Rng): FishingResult {
  const slots = zone?.tables[ROD_METHOD[rod]];
  if (!slots || slots.length === 0) return { kind: 'noTable' };
  if (!rng.chance(FISHING_BITE_PERCENT)) return { kind: 'nothing' };
  const pick = pickSlot(slots, rng);
  return pick ? { kind: 'bite', pick } : { kind: 'nothing' };
}
