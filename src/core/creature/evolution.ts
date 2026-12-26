/**
 * Évolutions : par niveau, par objet (pierres) et par lien (niveau 37 ou Câble de Lien,
 * qui remplace l'évolution par échange).
 *
 * Une évolution déclenchée par un niveau peut être annulée par le joueur (touche B) ;
 * elle sera proposée de nouveau à la prochaine montée de niveau. Une évolution par objet
 * ne s'annule pas : utiliser l'objet vaut accord.
 */
import { getCreature } from '../../data';
import type { Evolution, StatBlock } from '../../data/schema';
import { computeStats, type CreatureInstance } from './instance';
import { knowsMove, learnMove, movesLearnedAt } from './learnset';
import type { ProgressEvent } from './progression-events';

/** Évolution atteinte par le niveau actuel (niveau ou lien), sinon null. */
export function findLevelEvolution(creature: CreatureInstance): Evolution | null {
  const species = getCreature(creature.species);
  return (
    species.evolutions.find(
      (e) => (e.method === 'level' || e.method === 'bond') && creature.level >= e.level,
    ) ?? null
  );
}

/** Évolution déclenchée par un objet (pierre, Câble de Lien), sinon null. */
export function findItemEvolution(creature: CreatureInstance, itemId: string): Evolution | null {
  const species = getCreature(creature.species);
  return (
    species.evolutions.find(
      (e) => (e.method === 'item' || e.method === 'bond') && e.item === itemId,
    ) ?? null
  );
}

/** Objets d'évolution utilisables sur cette créature. */
export function evolutionItemsFor(creature: CreatureInstance): string[] {
  return getCreature(creature.species).evolutions.flatMap((e) =>
    e.method === 'item' || e.method === 'bond' ? [e.item] : [],
  );
}

export interface EvolutionResult {
  from: number;
  to: number;
  before: StatBlock;
  after: StatBlock;
  /** Attaques que la nouvelle espèce apprend au niveau actuel. */
  events: ProgressEvent[];
}

/**
 * Fait évoluer la créature. Les PV actuels augmentent de la hausse des PV max.
 * Le surnom est conservé ; sans surnom, le nom affiché devient celui de la nouvelle espèce.
 */
export function evolve(creature: CreatureInstance, to: number): EvolutionResult {
  const target = getCreature(to);
  const from = creature.species;
  if (!getCreature(from).evolutions.some((e) => e.to === to)) {
    throw new Error(`La créature n° ${from} n'évolue pas en n° ${to}`);
  }
  const before = computeStats(creature);
  creature.species = target.id;
  const after = computeStats(creature);
  if (creature.hp > 0) creature.hp = Math.min(after.hp, creature.hp + (after.hp - before.hp));

  const events: ProgressEvent[] = [];
  for (const move of movesLearnedAt(target, creature.level)) {
    if (knowsMove(creature, move)) continue;
    const outcome = learnMove(creature, move);
    events.push(outcome.kind === 'learned' ? { kind: 'moveLearned', move } : { kind: 'movePrompt', move });
  }
  return { from, to, before, after, events };
}
