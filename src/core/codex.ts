/**
 * Codex : statut des 151 entrées, compteurs, et lieux où vit chaque Pokémon
 * (calculés à partir des tables de rencontres, jamais recopiés).
 */
import { CREATURES, ENCOUNTERS, getCreature } from '../data';
import type { EncounterTableMethod } from '../data/schema';

export type CodexStatus = 'unknown' | 'seen' | 'caught';

export interface CodexState {
  seen: readonly number[];
  caught: readonly number[];
}

export function codexStatus(codex: CodexState, species: number): CodexStatus {
  if (codex.caught.includes(species)) return 'caught';
  return codex.seen.includes(species) ? 'seen' : 'unknown';
}

export function codexCounts(codex: CodexState): { seen: number; caught: number; total: number } {
  return { seen: codex.seen.length, caught: codex.caught.length, total: CREATURES.length };
}

export type HabitatMethod = EncounterTableMethod | 'static';

export const METHOD_LABELS: Record<HabitatMethod, string> = {
  grass: 'Hautes herbes',
  cave: 'Grotte',
  surf: 'Déferlante',
  old: 'Canne',
  good: 'Super Canne',
  super: 'Méga Canne',
  safari: 'Safari',
  static: 'Unique',
};

export interface Habitat {
  /** Identifiant de la zone de rencontres. */
  zone: string;
  name: string;
  method: HabitatMethod;
  min: number;
  max: number;
}

/** Tous les endroits où le Pokémon se rencontre à l'état sauvage, dans l'ordre des zones. */
export function habitatsOf(species: number): Habitat[] {
  const out: Habitat[] = [];
  for (const zone of ENCOUNTERS) {
    for (const [method, slots] of Object.entries(zone.tables) as Array<[EncounterTableMethod, Array<{ species: number; min: number; max: number }>]>) {
      const mine = slots.filter((s) => s.species === species);
      if (mine.length === 0) continue;
      out.push({
        zone: zone.id,
        name: zone.name,
        method,
        min: Math.min(...mine.map((s) => s.min)),
        max: Math.max(...mine.map((s) => s.max)),
      });
    }
    for (const s of zone.statics) {
      if (s.species === species) out.push({ zone: zone.id, name: zone.name, method: 'static', min: s.level, max: s.level });
    }
  }
  return out;
}

/** Phrase affichée quand le Pokémon ne vit nulle part à l'état sauvage. */
export function noHabitatHint(species: number): string {
  const from = getCreature(species).evolvesFrom;
  return from === null ? 'Aucun habitat connu.' : `Aucun habitat connu : forme évoluée de ${getCreature(from).name.fr}.`;
}

/** Entrée connue suivante (`delta` = 1) ou précédente (−1), avec bouclage ; la même s'il n'y en a pas d'autre. */
export function nextKnown(codex: CodexState, from: number, delta: 1 | -1): number {
  const total = CREATURES.length;
  for (let i = 1; i <= total; i++) {
    const id = ((((from - 1 + delta * i) % total) + total) % total) + 1;
    if (codexStatus(codex, id) !== 'unknown') return id;
  }
  return from;
}
