/**
 * PC de stockage : 12 boîtes de 30 places (360 places pour 151 espèces).
 * Une place vide vaut null.
 */
import type { CreatureInstance } from '../core/creature/instance';

export const PC_BOXES = 12;
export const PC_BOX_SIZE = 30;

export interface PcBox {
  name: string;
  slots: (CreatureInstance | null)[];
}

export interface PcStorage {
  boxes: PcBox[];
  /** Boîte affichée en premier et remplie en priorité. */
  current: number;
}

export interface PcPosition {
  box: number;
  slot: number;
}

export function createPcStorage(): PcStorage {
  return {
    boxes: Array.from({ length: PC_BOXES }, (_, i) => ({
      name: `Boîte ${i + 1}`,
      slots: Array.from({ length: PC_BOX_SIZE }, () => null),
    })),
    current: 0,
  };
}

/** Première place libre, en commençant par la boîte courante. */
export function findFreeSlot(pc: PcStorage): PcPosition | null {
  for (let i = 0; i < pc.boxes.length; i++) {
    const box = (pc.current + i) % pc.boxes.length;
    const slot = pc.boxes[box]?.slots.indexOf(null) ?? -1;
    if (slot >= 0) return { box, slot };
  }
  return null;
}

/** Dépose une créature dans la première place libre. Retourne sa position, ou null si le PC est plein. */
export function deposit(pc: PcStorage, creature: CreatureInstance): PcPosition | null {
  const position = findFreeSlot(pc);
  if (!position) return null;
  const box = pc.boxes[position.box];
  if (box) box.slots[position.slot] = creature;
  return position;
}

/** Retire la créature d'une place et la retourne (null si la place est vide). */
export function withdraw(pc: PcStorage, position: PcPosition): CreatureInstance | null {
  const box = pc.boxes[position.box];
  const creature = box?.slots[position.slot] ?? null;
  if (box && creature) box.slots[position.slot] = null;
  return creature;
}

export function countStored(pc: PcStorage): number {
  return pc.boxes.reduce((n, box) => n + box.slots.filter((s) => s !== null).length, 0);
}

export function allStored(pc: PcStorage): CreatureInstance[] {
  return pc.boxes.flatMap((box) => box.slots.filter((s): s is CreatureInstance => s !== null));
}
