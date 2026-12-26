/**
 * Objets en combat : Sphères, soins (PV, statut, K.O., PP) et objets de combat (Attaque +…).
 * Les effets sur une créature viennent de core/inventory (les mêmes hors combat).
 *
 * Objets de combat (phase 5) : sur la créature active, jusqu'à ce qu'elle quitte le terrain.
 * Attaque +, Défense +, Vitesse +, Spécial + : +1 stage ; Muscle + : comme Puissance (critiques) ;
 * Défense Spé : 5 tours de Voile Givré pour le camp.
 */
import { getItem, hasItem } from '../../data';
import type { ItemData } from '../../data/schema';
import { battleUse, type BattleUse } from '../inventory/field-use';
import { hasEffectOn } from '../inventory/item-effects';
import type { CreatureInstance } from '../creature/instance';
import { STAGE_MAX } from './stages';
import type { Battler, SideState } from './types';

export type ItemTarget = BattleUse;

/** Sur qui s'utilise l'objet en combat. */
export function itemTarget(item: ItemData): ItemTarget {
  return battleUse(item);
}

/** Objets utilisables en combat. */
export function isBattleItem(itemId: string): boolean {
  return hasItem(itemId) && itemTarget(getItem(itemId)) !== 'none';
}

/**
 * Un soin aurait-il un effet sur cette créature ? `confused` : c'est la créature active et elle est
 * confuse (Guérison et Total Soin la soignent aussi). `moveIndex` : attaque visée par une Huile.
 */
export function itemHasEffect(itemId: string, creature: CreatureInstance, confused = false, moveIndex?: number): boolean {
  return hasEffectOn(itemId, creature, { confused, moveIndex });
}

/** Un objet de combat aurait-il un effet sur la créature active ? */
export function battleItemHasEffect(itemId: string, b: Battler, side: SideState): boolean {
  const e = getItem(itemId).effect;
  if (b.creature.hp <= 0) return false;
  switch (e?.kind) {
    case 'battleStat':
      return b.stages[e.stat] < STAGE_MAX;
    case 'critBoost':
      return !b.volatile.focusEnergy;
    case 'guard':
      return side.mist === 0;
    default:
      return false;
  }
}
