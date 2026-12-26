/**
 * Ce qu'on peut faire d'un objet depuis le sac, hors combat et en combat.
 *
 * Hors combat : soins et améliorations sur une créature, Super Bonbon, objets d'évolution,
 * DT/DE (apprendre), Gemmes (faire tenir). Sphères, objets de combat, objets clés et fossiles :
 * « Ce n'est pas le moment d'utiliser ça ! » (les objets clés s'utiliseront sur la carte en phase 6).
 * En combat : Sphères, soins (PV, statut, K.O., PP) et objets de combat.
 */
import { getItem } from '../../data';
import type { ItemData } from '../../data/schema';
import { findItemEvolution } from '../creature/evolution';
import type { CreatureInstance } from '../creature/instance';
import { expToNextLevel, gainExperience, type ExperienceResult } from '../creature/progression';
import { LEVEL_MAX } from '../stats/stats';
import { canHold } from './held';
import { hasEffectOn, isMedicine } from './item-effects';
import { COMPATIBILITY_LABELS, machineCompatibility } from './machines';

export const NOT_NOW = "Ce n'est pas le moment d'utiliser ça !";
export const NO_EFFECT = "Ça n'aura aucun effet.";

export type FieldUse =
  /** Soin ou amélioration donné à une créature de l'équipe. */
  | 'creature'
  | 'rareCandy'
  | 'evolution'
  /** DT ou DE : apprendre l'attaque. */
  | 'machine'
  /** Gemme d'Éveil : faire tenir. */
  | 'hold'
  | 'notNow';

export function fieldUse(itemId: string): FieldUse {
  const item = getItem(itemId);
  if (canHold(itemId)) return 'hold';
  switch (item.category) {
    case 'medicine':
    case 'vitamin':
      return item.effect?.kind === 'levelUp' ? 'rareCandy' : 'creature';
    case 'evolution':
      return 'evolution';
    case 'machine':
      return 'machine';
    default:
      return 'notNow';
  }
}

export type BattleUse = 'party' | 'active' | 'foe' | 'none';

/** Usage d'un objet en combat : sur une créature de l'équipe, sur la créature active, ou une Sphère. */
export function battleUse(item: ItemData): BattleUse {
  if (item.effect?.kind === 'ball') return 'foe';
  if (isMedicine(item.effect)) return 'party';
  if (item.category === 'battle') return 'active';
  return 'none';
}

export function usableInBattle(item: ItemData): boolean {
  return battleUse(item) !== 'none';
}

/**
 * Mention affichée à côté d'une créature quand on choisit la cible
 * (« APTE » pour une DT, « POSSIBLE » pour une pierre). Null : la liste affiche les PV.
 */
export function targetNote(itemId: string, creature: CreatureInstance): string | null {
  switch (fieldUse(itemId)) {
    case 'machine':
      return COMPATIBILITY_LABELS[machineCompatibility(creature, itemId)];
    case 'evolution':
      return findItemEvolution(creature, itemId) ? 'POSSIBLE' : 'IMPOSSIBLE';
    default:
      return null;
  }
}

/** L'objet peut-il être utilisé hors combat sur cette créature ? */
export function fieldUsableOn(itemId: string, creature: CreatureInstance): boolean {
  switch (fieldUse(itemId)) {
    case 'creature':
      return hasEffectOn(itemId, creature);
    case 'rareCandy':
      return creature.level < LEVEL_MAX;
    case 'evolution':
      return findItemEvolution(creature, itemId) !== null;
    case 'machine':
      return machineCompatibility(creature, itemId) === 'able';
    case 'hold':
      return creature.heldItem !== itemId;
    case 'notNow':
      return false;
  }
}

/** Super Bonbon : exactement un niveau de plus (null au niveau 100). */
export function useRareCandy(creature: CreatureInstance): ExperienceResult | null {
  if (creature.level >= LEVEL_MAX) return null;
  return gainExperience(creature, expToNextLevel(creature));
}
