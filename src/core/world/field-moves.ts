/**
 * Capacités de terrain (DE, ex-CS) : bible, « CS et badges ».
 * DE01 Fauchage (badge 2), DE02 Lueur (3), DE03 Déferlante (4), DE04 Poussée (5), DE05 Envol (6).
 * Sur la carte (phase 6), il faut le badge et une créature de l'équipe qui connaît l'attaque.
 */
import { MACHINES, getMove } from '../../data';
import type { FieldUse, MachineData } from '../../data/schema';
import type { CreatureInstance } from '../creature/instance';
import { knowsMove } from '../creature/learnset';
import { badgeName, hasBadge } from './badges';

export const FIELD_MACHINES: readonly MachineData[] = MACHINES.filter((m) => m.kind === 'field');

export function fieldMachine(use: FieldUse): MachineData {
  const machine = FIELD_MACHINES.find((m) => m.field?.use === use);
  if (!machine) throw new Error(`Aucune DE pour ${use}`);
  return machine;
}

export type FieldMoveCheck =
  | { ok: true; user: CreatureInstance; moveName: string }
  | { ok: false; reason: 'badge' | 'nobody'; message: string };

export interface FieldMoveContext {
  badges: readonly number[];
  party: readonly CreatureInstance[];
}

/** Peut-on utiliser cette capacité de terrain maintenant ? */
export function canUseFieldMove(ctx: FieldMoveContext, use: FieldUse): FieldMoveCheck {
  const machine = fieldMachine(use);
  const moveName = getMove(machine.move).name;
  const badge = machine.field?.badge ?? 0;
  if (!hasBadge(ctx.badges, badge)) {
    return { ok: false, reason: 'badge', message: `Il faut le ${badgeName(badge)} pour utiliser ${moveName} hors combat.` };
  }
  const user = ctx.party.find((c) => knowsMove(c, machine.move));
  if (!user) return { ok: false, reason: 'nobody', message: `Aucune créature de l'équipe ne connaît ${moveName}.` };
  return { ok: true, user, moveName };
}

/** Capacités de terrain qu'une créature connaît et que les badges permettent d'utiliser. */
export function fieldMovesOf(creature: CreatureInstance, badges: readonly number[]): MachineData[] {
  return FIELD_MACHINES.filter((m) => knowsMove(creature, m.move) && hasBadge(badges, m.field?.badge ?? 0));
}
