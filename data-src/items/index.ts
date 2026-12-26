/**
 * Tous les objets écrits à la main, dans l'ordre d'affichage du sac.
 * Les Gemmes d'Éveil (awakenings.ts) et les DT/DE (machines.ts) sont générés à partir de leurs sources.
 */
import { BALLS_SRC } from './balls';
import { BATTLE_BOOSTS_SRC, VITAMINS_SRC } from './boosts';
import type { ItemSrc } from './define';
import { EVOLUTION_ITEMS_SRC } from './evolution';
import { FOSSILS_SRC, KEY_ITEMS_SRC } from './key-items';
import { MEDICINE_SRC } from './medicine';

export type { EvolutionItemId } from './evolution';
export type { ItemSrc } from './define';

/** Poche « Objets » : soins, objets de combat, améliorations, puis objets d'évolution. */
export const POCKET_ITEMS_SRC: readonly ItemSrc[] = [...MEDICINE_SRC, ...BATTLE_BOOSTS_SRC, ...VITAMINS_SRC, ...EVOLUTION_ITEMS_SRC];
export { BALLS_SRC, FOSSILS_SRC, KEY_ITEMS_SRC };
