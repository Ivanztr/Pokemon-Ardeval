/**
 * Choix d'une attaque pour un objet qui vise une seule attaque (Huile, Huile Max, PP Plus).
 * Les attaques sur lesquelles l'objet n'aurait aucun effet sont grisées.
 */
import { getMove } from '../../data';
import type { CreatureInstance } from '../../core/creature/instance';
import { maxPp } from '../../core/creature/move-slot';
import { hasEffectOn } from '../../core/inventory/item-effects';
import type { BaseScene } from '../../scenes/base-scene';
import { Menu } from '../menu';

export async function chooseMoveFor(scene: BaseScene, creature: CreatureInstance, itemId: string, title: string): Promise<number | null> {
  const menu = new Menu(scene, scene.ui, {
    x: 84,
    y: 8,
    width: 156,
    title,
    depth: 970,
    items: creature.moves.map((slot, i) => ({
      label: getMove(slot.id).name,
      right: `${slot.pp}/${maxPp(slot.id, slot.ppUps)}`,
      disabled: !hasEffectOn(itemId, creature, { moveIndex: i }),
    })),
  });
  const index = await menu.choose();
  menu.destroy();
  return index;
}
