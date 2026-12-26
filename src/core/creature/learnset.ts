/** Attaques apprises par niveau, et apprentissage avec oubli d'une attaque. */
import type { CreatureData } from '../../data/schema';
import { MAX_MOVES, newMoveSlot, type MoveSlot } from './move-slot';

/** Ce dont l'apprentissage a besoin : la liste des attaques connues. */
export interface HasMoves {
  moves: MoveSlot[];
}

/** Attaques que l'espèce apprend exactement à ce niveau. */
export function movesLearnedAt(species: CreatureData, level: number): string[] {
  return species.learnset.filter((e) => e.level === level).map((e) => e.move);
}

/**
 * Attaques d'une créature sauvage ou reçue : les 4 dernières apprises jusqu'à son niveau,
 * dans l'ordre d'apprentissage.
 */
export function defaultMoves(species: CreatureData, level: number): string[] {
  const learned: string[] = [];
  for (const entry of species.learnset) {
    if (entry.level > level) break;
    const existing = learned.indexOf(entry.move);
    if (existing >= 0) learned.splice(existing, 1);
    learned.push(entry.move);
  }
  return learned.slice(-MAX_MOVES);
}

export function knowsMove(creature: HasMoves, moveId: string): boolean {
  return creature.moves.some((m) => m.id === moveId);
}

export type LearnOutcome =
  | { kind: 'learned'; forgotten: string | null }
  | { kind: 'alreadyKnown' }
  /** 4 attaques déjà connues et aucune à oublier choisie : il faut demander au joueur. */
  | { kind: 'needsChoice' };

/**
 * Apprend une attaque. Avec 4 attaques connues, `replaceIndex` désigne celle à oublier ;
 * sans lui, rien ne change et le résultat demande un choix.
 */
export function learnMove(creature: HasMoves, moveId: string, replaceIndex?: number): LearnOutcome {
  if (knowsMove(creature, moveId)) return { kind: 'alreadyKnown' };
  if (creature.moves.length < MAX_MOVES) {
    creature.moves.push(newMoveSlot(moveId));
    return { kind: 'learned', forgotten: null };
  }
  if (replaceIndex === undefined || replaceIndex < 0 || replaceIndex >= creature.moves.length) {
    return { kind: 'needsChoice' };
  }
  const forgotten = creature.moves[replaceIndex]?.id ?? null;
  creature.moves[replaceIndex] = newMoveSlot(moveId);
  return { kind: 'learned', forgotten };
}
