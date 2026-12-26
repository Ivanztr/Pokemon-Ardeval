/**
 * Choix d'attaques sans joueur : adversaires de la Tour Aurore et joueur simulé de l'équilibrage.
 */
import { getCreature, getMachine, getMove } from '../../data';
import type { TypeId } from '../../data/schema';
import { MAX_MOVES } from './move-slot';

/** Intérêt d'une attaque pour cette espèce : puissance attendue, avec le bonus de même type. */
export function moveValue(speciesId: number, moveId: string): number {
  const move = getMove(moveId);
  const species = getCreature(speciesId);
  if (move.category === 'status' || move.power === null) return move.effect?.kind === 'levelDamage' ? 45 : 8;
  const stat = move.category === 'physical' ? species.baseStats.atk : species.baseStats.spa;
  const stab = species.types.includes(move.type) ? 1.5 : 1;
  const slow = move.effect?.kind === 'charge' || move.effect?.kind === 'recharge' ? 0.6 : move.effect?.kind === 'selfDestruct' ? 0.2 : 1;
  const hits = move.effect?.kind === 'multiHit' ? 3 : 1;
  return move.power * hits * ((move.accuracy ?? 100) / 100) * stab * slow * (stat / 80);
}

/** Les meilleures attaques d'une liste, en évitant deux fois le même type (de la meilleure à la moins bonne). */
export function bestMovesAmong(speciesId: number, moveIds: Iterable<string>, count = MAX_MOVES): string[] {
  const ranked = [...new Set(moveIds)].map((id) => ({ id, value: moveValue(speciesId, id) }));
  const chosen: string[] = [];
  const seen = new Set<TypeId>();
  while (chosen.length < count && ranked.length > 0) {
    const worth = (m: { id: string; value: number }) => (seen.has(getMove(m.id).type) ? m.value * 0.4 : m.value);
    ranked.sort((a, b) => worth(b) - worth(a) || a.id.localeCompare(b.id));
    const next = ranked.shift()!;
    chosen.push(next.id);
    seen.add(getMove(next.id).type);
  }
  return chosen;
}

/** Les 4 meilleures attaques d'une espèce à ce niveau : apprises, ou données par une DT qu'elle accepte. */
export function bestMoves(speciesId: number, level: number, machines = true): string[] {
  const species = getCreature(speciesId);
  const known = species.learnset.filter((e) => e.level <= level).map((e) => e.move);
  const taught = machines ? species.machines.map((id) => getMachine(id).move) : [];
  return bestMovesAmong(speciesId, [...known, ...taught]);
}
