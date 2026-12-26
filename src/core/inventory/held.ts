/**
 * Objet tenu. Dans cette phase, seules les Gemmes d'Éveil se tiennent : la Gemme de l'espèce permet
 * l'Éveil Prisme (phase 4). Donner un objet renvoie l'ancien dans le sac.
 */
import { getItem } from '../../data';
import type { CreatureInstance } from '../creature/instance';
import { addItem, countOf, removeItem, type Bag } from './bag';

export function canHold(itemId: string): boolean {
  return getItem(itemId).category === 'awakening_gem';
}

export type GiveResult =
  | { kind: 'given'; previous: string | null }
  | { kind: 'alreadyHeld' }
  | { kind: 'cannotHold' }
  | { kind: 'missing' };

/** Fait tenir un objet du sac. L'objet tenu avant revient dans le sac. */
export function giveHeldItem(bag: Bag, creature: CreatureInstance, itemId: string): GiveResult {
  if (!canHold(itemId)) return { kind: 'cannotHold' };
  if (creature.heldItem === itemId) return { kind: 'alreadyHeld' };
  if (countOf(bag, itemId) <= 0) return { kind: 'missing' };
  removeItem(bag, itemId, 1);
  const previous = creature.heldItem;
  if (previous) addItem(bag, previous, 1);
  creature.heldItem = itemId;
  return { kind: 'given', previous };
}

/** Reprend l'objet tenu et le range dans le sac. Retourne son identifiant, ou null. */
export function takeHeldItem(bag: Bag, creature: CreatureInstance): string | null {
  const held = creature.heldItem;
  if (!held) return null;
  addItem(bag, held, 1);
  creature.heldItem = null;
  return held;
}
