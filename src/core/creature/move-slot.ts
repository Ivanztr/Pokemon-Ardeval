/** Emplacement d'attaque d'une créature : attaque, PP restants, PP Plus. */
import { getMove } from '../../data';

export const MAX_MOVES = 4;
export const MAX_PP_UPS = 3;

export interface MoveSlot {
  id: string;
  pp: number;
  /** PP Plus utilisés (0 à 3), chacun ajoute 20 % des PP de base. */
  ppUps: number;
}

/** PP maximum d'une attaque selon les PP Plus. */
export function maxPp(moveId: string, ppUps: number): number {
  const base = getMove(moveId).pp;
  return base + Math.floor((base * Math.min(ppUps, MAX_PP_UPS)) / 5);
}

export function newMoveSlot(moveId: string): MoveSlot {
  return { id: moveId, pp: maxPp(moveId, 0), ppUps: 0 };
}
