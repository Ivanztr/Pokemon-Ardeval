/**
 * Conséquences d'un combat sur la partie : Codex, capture, argent, défaite.
 * Les PV, statuts, PP, XP, EV et l'Amitié ont déjà été modifiés par le moteur.
 *
 * Défaite : la moitié de l'argent est perdue, l'équipe est soignée et le joueur revient au dernier
 * Centre de Soins (ou au refuge du Mont Zénith). Un duel amical perdu n'a aucune conséquence.
 * Un combat de démonstration (Tour Aurore) ne change rien d'autre que le Codex.
 */
import type { BattleResult, BattleRules } from '../core/battle/types';
import { healFully } from '../core/creature/instance';
import { addMoney, moneyLostOnDefeat } from '../core/money';
import { registerSeen, takeUid, type GameState } from './game-state';
import { addCreature, type AddResult } from './party';

export interface OutcomeSummary {
  moneyGained: number;
  moneyLost: number;
  /** Où est allée la créature capturée. */
  caughtTo: AddResult | null;
  returnTo: BattleRules['defeatReturn'] | null;
}

export function applyBattleResult(
  state: GameState,
  result: BattleResult,
  rules: BattleRules,
  place = '',
): OutcomeSummary {
  for (const species of result.seen) registerSeen(state, species);
  const summary: OutcomeSummary = { moneyGained: 0, moneyLost: 0, caughtTo: null, returnTo: null };

  if (rules.exhibition) return summary;

  if (result.outcome === 'caught' && result.caught) {
    const creature = result.caught;
    creature.uid = takeUid(state);
    creature.ot = { name: state.player.name, id: state.player.trainerId };
    creature.met = { level: creature.level, place };
    summary.caughtTo = addCreature(state, creature);
  }

  if (result.outcome === 'lose' && rules.friendly) {
    for (const creature of state.party) healFully(creature);
    return summary;
  }

  if (result.outcome === 'lose') {
    summary.moneyLost = moneyLostOnDefeat(state.player.money);
    state.player.money -= summary.moneyLost;
    for (const creature of state.party) healFully(creature);
    summary.returnTo = rules.defeatReturn;
    return summary;
  }

  summary.moneyGained = addMoney(state.player, result.prizeMoney + result.payDay);
  return summary;
}
