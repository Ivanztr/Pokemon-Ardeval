/** Choisit l'effet d'une attaque : son type, sa catégorie, et quelques cas à part (sons, pièces, implosion…). */
import { getMove } from '../../../data';
import type { MoveData, TypeId } from '../../../data/schema';
import { EXPLOSION, PLAIN_HIT, TYPE_FX, drawCoins, drawNotes, type FxScript } from './styles';

/** Une attaque de statut vise-t-elle l'adversaire ? */
export function aimsAtFoe(move: MoveData): boolean {
  const e = move.effect;
  if (!e) return false;
  if (e.kind === 'statChange') return e.target !== 'self';
  return ['status', 'confuse', 'leechSeed', 'disable', 'roar', 'mimic', 'transform'].includes(e.kind);
}

const withExtra = (base: FxScript, extra: FxScript['draw']): FxScript => ({
  ...base,
  draw(p, t, s) {
    base.draw(p, t, s);
    extra(p, t, s);
  },
});

/** Effet au moment où l'attaque touche. `type` : type réellement subi (un talent peut le changer). */
export function impactFx(moveId: string | undefined, type: TypeId | null | undefined): FxScript {
  if (!moveId) return type ? TYPE_FX[type].physical : PLAIN_HIT;
  const move = getMove(moveId);
  if (move.effect?.kind === 'selfDestruct') return EXPLOSION;
  const base = TYPE_FX[type ?? move.type][move.category === 'status' ? 'physical' : move.category];
  if (move.flags.includes('sound')) return withExtra(base, drawNotes);
  if (move.effect?.kind === 'payDay') return withExtra(base, drawCoins);
  return base;
}

/** Effet d'une attaque de statut. */
export function statusFx(moveId: string): FxScript {
  const move = getMove(moveId);
  const base = TYPE_FX[move.type].status;
  return move.flags.includes('sound') ? withExtra(base, drawNotes) : base;
}

/** L'attaque rend-elle des PV à son lanceur ? */
export const drains = (moveId: string | undefined): boolean => moveId !== undefined && getMove(moveId).effect?.kind === 'drain';
