/**
 * Poches du sac (cahier des charges, phase 5) : Objets, Balls, CT/CS, Méga-Gemmes, Objets rares,
 * renommées Objets, Sphères, DT/DE, Gemmes d'Éveil, Objets rares.
 * La poche d'un objet vient de ses données : la sauvegarde garde un simple compteur par objet.
 * Les objets apparaissent dans l'ordre des données (soins, combat, améliorations, évolution…).
 */
import { ITEMS, getItem } from '../../data';
import { BAG_POCKETS, type BagPocket, type ItemData } from '../../data/schema';
import { countOf, type Bag } from './bag';

export const POCKET_NAMES: Record<BagPocket, string> = {
  items: 'Objets',
  balls: 'Sphères',
  machines: 'DT/DE',
  gems: "Gemmes d'Éveil",
  key: 'Objets rares',
};

export { BAG_POCKETS };

export interface BagEntry {
  item: ItemData;
  count: number;
}

export function pocketOf(itemId: string): BagPocket {
  return getItem(itemId).pocket;
}

/** Les quantités ne s'affichent que pour les objets qu'on accumule. */
export function showsCount(pocket: BagPocket): boolean {
  return pocket === 'items' || pocket === 'balls';
}

/** Contenu d'une poche, dans l'ordre des données. `filter` : objets à garder (sac de combat). */
export function pocketEntries(bag: Bag, pocket: BagPocket, filter?: (item: ItemData) => boolean): BagEntry[] {
  return ITEMS.filter((item) => item.pocket === pocket && countOf(bag, item.id) > 0 && (!filter || filter(item))).map(
    (item) => ({ item, count: countOf(bag, item.id) }),
  );
}

/** Nombre d'objets différents dans le sac (objets inconnus ignorés). */
export function distinctItems(bag: Bag): number {
  return ITEMS.filter((item) => countOf(bag, item.id) > 0).length;
}
