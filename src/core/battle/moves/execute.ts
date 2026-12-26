/**
 * Point d'entrée d'une attaque : annonce, PP, attaques en deux tours, déchaînement,
 * Riposte Lente, puis dégâts ou effet de statut. Caprice et Écho Inversé appellent une autre attaque.
 */
import { getMove } from '../../../data';
import type { MoveData } from '../../../data/schema';
import type { BattleCore } from '../core';
import type { Battler } from '../types';
import { CONFUSION_MAX_TURNS, CONFUSION_MIN_TURNS } from './checks';
import { applyMoveDamage, useDamagingMove } from './damaging';
import { useStatusMove } from './status-moves';

export const STRUGGLE_ID = 'desperate_struggle';
export const RAMPAGE_MIN_TURNS = 2;
export const RAMPAGE_MAX_TURNS = 3;
export const BIDE_TURNS = 2;

export interface MoveRequest {
  moveId: string;
  /** Emplacement utilisé (null : attaque imposée ou appelée). */
  slotIndex: number | null;
  /** Suite d'une action sur plusieurs tours ou Lutte Désespérée : aucun PP retiré. */
  forced: boolean;
  /** Appelée par Caprice ou Écho Inversé. */
  called?: boolean;
}

/** Message du tour de préparation des attaques en deux tours. */
const CHARGE_MESSAGES: Record<string, (name: string) => string> = {
  focused_assault: (n) => `${n} se ramasse sur lui-même !`,
  chloro_beam: (n) => `${n} absorbe la lumière !`,
  burrow: (n) => `${n} s'enfonce dans le sol !`,
  sky_plunge: (n) => `${n} prend de la hauteur !`,
  take_flight: (n) => `${n} s'envole très haut !`,
};

function chargeMessage(move: MoveData, name: string): string {
  return CHARGE_MESSAGES[move.id]?.(name) ?? `${name} se prépare !`;
}

/** Riposte Lente : encaisse 2 tours, puis rend le double des dégâts subis. */
function continueBide(core: BattleCore, user: Battler, move: MoveData): void {
  const bide = user.volatile.bide;
  if (!bide) return;
  bide.turns -= 1;
  if (bide.turns > 0) {
    core.say(`${core.name(user)} encaisse les coups !`);
    return;
  }
  user.volatile.bide = null;
  core.say(`${core.name(user)} libère son énergie !`);
  const target = core.foeOf(user);
  if (bide.damage <= 0 || core.isFainted(target)) {
    core.say('Mais cela échoue !');
    return;
  }
  applyMoveDamage(core, user, target, move, bide.damage * 2, null);
}

export function executeMove(core: BattleCore, user: Battler, request: MoveRequest): void {
  const move = getMove(request.moveId);
  const name = core.name(user);
  const v = user.volatile;
  const target = core.foeOf(user);

  if (request.forced && v.bide && move.effect?.kind === 'bide') {
    continueBide(core, user, move);
    return;
  }

  if (!request.called && v.disabled?.moveId === move.id) {
    core.say(`${name} ne peut pas utiliser ${move.name} : elle est bloquée !`);
    return;
  }

  core.say(`${name} utilise ${move.name} !`);
  core.emit({ kind: 'anim', side: user.side, anim: 'attack', type: move.type, move: move.id });

  if (!request.forced && !request.called && request.slotIndex !== null) {
    const slot = user.moves[request.slotIndex];
    if (slot) slot.pp = Math.max(0, slot.pp - 1);
  }
  user.lastMove = move.id;

  const e = move.effect;

  if (e?.kind === 'charge') {
    if (v.charging?.moveId === move.id) {
      v.charging = null;
    } else if (!(e.skipIn && core.currentWeather() === e.skipIn)) {
      v.charging = { moveId: move.id, invulnerable: e.invulnerable ?? null };
      core.say(chargeMessage(move, name));
      if (e.boostOnCharge) core.changeStages(user, e.boostOnCharge, false);
      return;
    }
  }

  if (e?.kind === 'bide') {
    v.bide = { moveId: move.id, turns: BIDE_TURNS, damage: 0 };
    core.say(`${name} encaisse les coups !`);
    return;
  }

  if (e?.kind === 'rampage' && !v.rampage) {
    v.rampage = { moveId: move.id, turns: core.rng.int(RAMPAGE_MIN_TURNS, RAMPAGE_MAX_TURNS) };
  }

  if (move.category === 'status') {
    const called = useStatusMove(core, user, target, move, request.slotIndex);
    if (called && !core.isOver) executeMove(core, user, { moveId: called, slotIndex: null, forced: false, called: true });
  } else {
    useDamagingMove(core, user, target, move);
  }

  if (v.rampage && v.rampage.moveId === move.id && user.volatile === v) {
    v.rampage.turns -= 1;
    if (v.rampage.turns <= 0) {
      v.rampage = null;
      if (!core.isFainted(user) && v.confusion === 0) {
        v.confusion = core.rng.int(CONFUSION_MIN_TURNS, CONFUSION_MAX_TURNS);
        core.say(`${name} est épuisé et devient confus !`);
      }
    }
  }
}

/** Attaque imposée par une action sur plusieurs tours (null : action libre). */
export function forcedMoveId(user: Battler): string | null {
  const v = user.volatile;
  if (v.recharge) return user.lastMove ?? STRUGGLE_ID;
  if (v.charging) return v.charging.moveId;
  if (v.bide) return v.bide.moveId;
  if (v.rampage) return v.rampage.moveId;
  if (v.rage) return v.rage;
  return null;
}

/** Emplacements utilisables (PP restants, non bloqués). */
export function usableSlots(user: Battler): number[] {
  return user.moves
    .map((slot, i) => (slot.pp > 0 && user.volatile.disabled?.moveId !== slot.id ? i : -1))
    .filter((i) => i >= 0);
}
