/**
 * Sac : identifiant d'objet → quantité (GameState.bag).
 * Une quantité nulle n'est jamais gardée : l'entrée disparaît.
 * 999 exemplaires au plus par objet (valeur nouvelle, phase 5).
 */
export type Bag = Record<string, number>;

export const MAX_STACK = 999;

export function countOf(bag: Bag, itemId: string): number {
  return bag[itemId] ?? 0;
}

/** Place restante pour cet objet. */
export function roomFor(bag: Bag, itemId: string): number {
  return Math.max(0, MAX_STACK - countOf(bag, itemId));
}

/** Ajoute des exemplaires (dans la limite de 999). Retourne le nombre réellement ajouté. */
export function addItem(bag: Bag, itemId: string, quantity = 1): number {
  const added = Math.max(0, Math.min(Math.floor(quantity), roomFor(bag, itemId)));
  if (added > 0) bag[itemId] = countOf(bag, itemId) + added;
  return added;
}

/** Retire des exemplaires. Retourne faux (sans rien changer) s'il n'y en a pas assez. */
export function removeItem(bag: Bag, itemId: string, quantity = 1): boolean {
  const count = countOf(bag, itemId);
  const n = Math.floor(quantity);
  if (n <= 0 || count < n) return false;
  if (count === n) delete bag[itemId];
  else bag[itemId] = count - n;
  return true;
}

/** Consomme un exemplaire. Retourne faux s'il n'y en a plus. */
export function consumeItem(bag: Bag, itemId: string): boolean {
  return removeItem(bag, itemId, 1);
}
