/**
 * Forme d'un objet dans les sources : la poche du sac est déduite de la catégorie
 * au moment de la génération (scripts/lib/derive.ts).
 */
import type { ItemData } from '../../src/data/schema';

export type ItemSrc = Omit<ItemData, 'pocket'>;

/** Prix d'un objet qu'aucune boutique ne vend et qu'on ne peut pas revendre. */
export const NOT_FOR_SALE = 0;
