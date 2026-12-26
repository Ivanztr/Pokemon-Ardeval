/**
 * Progression : XP, montée de niveau, EV et récompenses d'un adversaire vaincu.
 *
 * À chaque niveau gagné : stats recalculées (les PV actuels montent d'autant que les PV max),
 * Amitié +5/+3/+2, puis attaques du niveau. Avec moins de 4 attaques connues, l'attaque est
 * apprise tout de suite ; sinon un événement `movePrompt` demande au joueur quoi oublier.
 * L'évolution éventuelle est proposée à la fin, une fois tous les niveaux gagnés.
 */
import { getCreature } from '../../data';
import type { Evolution, StatBlock } from '../../data/schema';
import { expForLevel, expYield, maxExp, sharedExp } from '../stats/experience';
import { applyFriendship } from '../stats/friendship';
import { LEVEL_MAX, addEvs } from '../stats/stats';
import { findLevelEvolution } from './evolution';
import { computeStats, isFainted, type CreatureInstance } from './instance';
import { knowsMove, learnMove, movesLearnedAt } from './learnset';
import type { ProgressEvent } from './progression-events';

export interface ExperienceResult {
  /** XP réellement ajoutée (plafonnée au niveau 100). */
  gained: number;
  levelsGained: number;
  events: ProgressEvent[];
  /** Évolution à proposer (si au moins un niveau a été gagné), sinon null. */
  evolution: Evolution | null;
}

/** Ajoute de l'XP et applique les montées de niveau. */
export function gainExperience(creature: CreatureInstance, amount: number): ExperienceResult {
  const species = getCreature(creature.species);
  const cap = maxExp(species.growthRate);
  const gained = Math.max(0, Math.min(Math.floor(amount), cap - creature.exp));
  creature.exp += gained;

  const events: ProgressEvent[] = [];
  let levelsGained = 0;
  while (creature.level < LEVEL_MAX && creature.exp >= expForLevel(species.growthRate, creature.level + 1)) {
    const before = computeStats(creature);
    creature.level += 1;
    levelsGained += 1;
    const after = computeStats(creature);
    if (creature.hp > 0) creature.hp += after.hp - before.hp;
    creature.friendship = applyFriendship(creature.friendship, 'levelUp');
    events.push({ kind: 'levelUp', level: creature.level, before, after });
    for (const move of movesLearnedAt(species, creature.level)) {
      if (knowsMove(creature, move)) continue;
      const outcome = learnMove(creature, move);
      events.push(outcome.kind === 'learned' ? { kind: 'moveLearned', move } : { kind: 'movePrompt', move });
    }
  }
  return {
    gained,
    levelsGained,
    events,
    evolution: levelsGained > 0 ? findLevelEvolution(creature) : null,
  };
}

/** XP nécessaire pour atteindre le niveau suivant (0 au niveau 100). */
export function expToNextLevel(creature: CreatureInstance): number {
  if (creature.level >= LEVEL_MAX) return 0;
  const species = getCreature(creature.species);
  return expForLevel(species.growthRate, creature.level + 1) - creature.exp;
}

export interface DefeatedFoe {
  species: number;
  level: number;
}

export interface DefeatReward {
  uid: number;
  exp: ExperienceResult;
  evsGained: StatBlock;
}

/**
 * Récompense des participants quand un adversaire tombe K.O. :
 * l'XP est partagée entre les participants encore debout, et chacun reçoit tous les EV de l'adversaire.
 */
export function rewardDefeat(
  participants: readonly CreatureInstance[],
  foe: DefeatedFoe,
  trainerBattle: boolean,
): DefeatReward[] {
  const standing = participants.filter((c) => !isFainted(c));
  const foeSpecies = getCreature(foe.species);
  const share = sharedExp(expYield(foeSpecies.baseXp, foe.level, trainerBattle), standing.length);
  return standing.map((creature) => {
    const { evs, gained } = addEvs(creature.evs, foeSpecies.evYield);
    creature.evs = evs;
    // Les nouveaux EV comptent tout de suite dans les stats ; les PV actuels ne changent pas.
    return { uid: creature.uid, evsGained: gained, exp: gainExperience(creature, share) };
  });
}
