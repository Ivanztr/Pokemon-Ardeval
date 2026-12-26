/**
 * IA parfaite (Orion, et lui seul) : aucun hasard dans ses choix.
 *
 *  - Elle anticipe : elle suppose que le joueur lancera son attaque la plus dangereuse contre la
 *    créature en place (elle ne lit pas l'ordre donné ce tour-ci).
 *  - Elle change de créature quand celle en place va tomber sans pouvoir frapper d'abord, ou ne peut
 *    presque rien faire, et qu'une autre encaisse bien l'attaque prévue et tient mieux le duel.
 *    Jamais deux fois en deux tours : elle ne se laisse pas promener.
 *  - Elle ne se renforce, ne se repose ou n'endort que si elle a le temps d'en profiter.
 *  - Après un K.O., elle envoie la créature la mieux placée, et garde celle qui s'éveille pour la fin
 *    si une autre fait aussi bien.
 */
import { getMove } from '../../data';
import type { MoveData } from '../../data/schema';
import { expectedDamage, hitChance, scoreMove } from './ai';
import { applyForm, awakenOption } from './awakening';
import { battlerMaxHp, createBattler, defenderAbility, effectiveSpeed } from './battler';
import type { BattleCore } from './core';
import { usableSlots } from './moves/execute';
import type { BattleAction, Battler } from './types';

/** Un K.O. « sûr » compte sur le plus mauvais tirage (0,85) plutôt que sur le tirage moyen (0,925). */
const LOW_ROLL = 0.85 / 0.925;
/** Une créature qui entre doit garder au moins cette part de ses PV après l'attaque prévue. */
const SWITCH_MIN_HP_LEFT = 0.45;
/** Avance nécessaire dans le duel pour justifier un changement (un tour perdu). */
const SWITCH_MARGIN = 0.45;
/** Tours pendant lesquels une créature qui vient d'entrer ne ressort pas. */
const SWITCH_COOLDOWN = 2;

/** Dernier tour où l'IA a changé de créature, par combat. */
const lastSwitch = new WeakMap<BattleCore, number>();

interface Threat {
  move: MoveData | null;
  /** Dégâts moyens attendus, précision non comprise. */
  damage: number;
}

const usableMoves = (b: Battler): MoveData[] => usableSlots(b).flatMap((i) => (b.moves[i] ? [getMove(b.moves[i]!.id)] : []));

/** L'attaque la plus dangereuse de `from` contre `to` (dégâts × précision). */
function strongest(core: BattleCore, from: Battler, to: Battler): Threat {
  let best: Threat = { move: null, damage: 0 };
  let bestValue = 0;
  for (const move of usableMoves(from)) {
    const damage = expectedDamage(core, from, to, move);
    const slow = move.effect?.kind === 'charge' || move.effect?.kind === 'recharge' ? 0.6 : 1;
    const value = Math.min(damage, to.creature.hp) * hitChance(core, from, to, move) * slow;
    if (value > bestValue) {
      bestValue = value;
      best = { move, damage };
    }
  }
  return best;
}

/** Qui agit le premier avec ces deux attaques ? (Égalité : on compte sur le pire.) */
function goesFirst(user: Battler, foe: Battler, move: MoveData, foeMove: MoveData | null): boolean {
  const priority = move.priority - (foeMove?.priority ?? 0);
  return priority !== 0 ? priority > 0 : effectiveSpeed(user) > effectiveSpeed(foe);
}

/** Créature du banc, telle qu'elle entrerait sur le terrain (forme Éveillée comprise). */
function benched(core: BattleCore, index: number): Battler | null {
  const side = core.side('foe');
  const creature = side.party[index];
  if (!creature) return null;
  const b = createBattler('foe', creature);
  if (side.awakened?.uid === creature.uid) applyForm(b, side.awakened.form, side.awakened.forced);
  return b;
}

/**
 * Valeur d'un duel, vue par `me` : part des PV adverses enlevée par coup, moins celle perdue,
 * avec un avantage à qui frappe d'abord et surtout à qui met K.O. le premier.
 */
export function duelValue(core: BattleCore, me: Battler, foe: Battler, hp = me.creature.hp): number {
  const mine = strongest(core, me, foe);
  const theirs = strongest(core, foe, me);
  const dealt = Math.min(1, mine.damage / Math.max(1, foe.creature.hp));
  const taken = Math.min(1, theirs.damage / Math.max(1, hp));
  const first = mine.move !== null && goesFirst(me, foe, mine.move, theirs.move);
  let value = dealt - taken + (first ? 0.1 : -0.1);
  if (first && dealt >= 1) value += 0.4;
  if (!first && taken >= 1) value -= 0.4;
  return value;
}

/** L'adversaire empêche-t-il le changement ? */
function trapped(b: Battler, foe: Battler): boolean {
  return b.volatile.trap !== null || defenderAbility(foe, b, 'trapFoe') !== null;
}

/** Meilleure créature à faire entrer face à l'attaque prévue, ou null si rester vaut mieux. */
function switchChoice(core: BattleCore, b: Battler, target: Battler, threat: Threat, canFinish: boolean): number | null {
  if (canFinish || trapped(b, target)) return null;
  if (core.turn - (lastSwitch.get(core) ?? -SWITCH_COOLDOWN) < SWITCH_COOLDOWN) return null;
  const mine = strongest(core, b, target);
  const doomed = threat.damage * LOW_ROLL >= b.creature.hp;
  const harmless = mine.damage < target.creature.hp * 0.2 && threat.damage > battlerMaxHp(b) * 0.2;
  if (!doomed && !harmless) return null;
  // Une créature presque K.O. sert mieux en encaissant un dernier coup qu'en offrant une entrée gratuite.
  if (b.creature.hp < battlerMaxHp(b) * 0.25) return null;
  const staying = duelValue(core, b, target);
  let best: number | null = null;
  let bestValue = staying + SWITCH_MARGIN;
  for (const index of core.ableIndices('foe')) {
    const candidate = benched(core, index);
    if (!candidate) continue;
    const entry = threat.move ? expectedDamage(core, target, candidate, threat.move) : 0;
    const left = candidate.creature.hp - entry;
    if (left < battlerMaxHp(candidate) * SWITCH_MIN_HP_LEFT) continue;
    const value = duelValue(core, candidate, target, left);
    if (value > bestValue) {
      bestValue = value;
      best = index;
    }
  }
  return best;
}

/** Score d'une attaque : celui de l'IA ordinaire, corrigé par ce que le joueur va faire. */
function perfectScore(core: BattleCore, b: Battler, target: Battler, move: MoveData, threat: Threat, bestHit: number): number {
  const base = scoreMove(core, b, target, move.id);
  if (base <= 0) return base;
  const hp = b.creature.hp;
  const max = battlerMaxHp(b);
  const first = goesFirst(b, target, move, threat.move);
  const doomed = threat.damage * LOW_ROLL >= hp;
  if (move.category !== 'status') {
    const damage = expectedDamage(core, b, target, move);
    const sure = damage * LOW_ROLL >= target.creature.hp;
    // Mettre K.O. avant d'être touché vaut mieux que tout ; à dégâts égaux, la précision tranche.
    let score = base + (sure && first ? 0.4 : 0);
    // Les dégâts de contrecoup et le repos forcé coûtent cher à qui doit durer.
    if (move.effect?.kind === 'recoil') score *= 0.93;
    if (move.effect?.kind === 'recharge' && !(sure && core.ableIndices('player').length === 0)) score *= 0.75;
    return score;
  }
  if (doomed && !first) return 0.01;
  switch (move.effect?.kind) {
    case 'rest':
      // Deux tours de sommeil : il faut survivre aux deux.
      return threat.damage * 2.2 < max && hp < max * 0.5 ? 1.05 : 0.01;
    case 'statChange': {
      if (move.effect.target !== 'self') return base;
      if (threat.damage * 2 >= hp || bestHit >= 1) return 0.02;
      const speedOnly = Object.keys(move.effect.changes).every((k) => k === 'spe');
      if (speedOnly) return effectiveSpeed(b) <= effectiveSpeed(target) && b.stages.spe < 2 ? 0.6 : 0.01;
      return b.stages.atk < 2 ? 0.65 : 0.01;
    }
    case 'status':
      // Endormir laisse deux à trois tours libres ; inutile si l'on peut déjà conclure.
      return bestHit >= 1 ? 0.05 : base * hitChance(core, b, target, move) * 1.4;
    default:
      return doomed ? base * 0.4 : base;
  }
}

/** Action de l'IA parfaite (la créature peut agir librement : rien ne lui est imposé). */
export function choosePerfectAction(core: BattleCore, awaken: boolean): BattleAction {
  const b = core.active('foe');
  const target = core.active('player');
  const threat = strongest(core, target, b);
  const slots = usableSlots(b);

  // S'il s'éveille ce tour, ses coups se jugent avec sa nouvelle forme.
  const form = awaken ? awakenOption(core, b).form : null;
  const user = form ? { ...b, types: [...b.types] } : b;
  if (form) applyForm(user, form, false);

  let best = slots[0] as number;
  let bestScore = -Infinity;
  let bestHit = 0;
  let canFinish = false;
  for (const index of slots) {
    const move = getMove(b.moves[index]!.id);
    const damage = expectedDamage(core, user, target, move);
    if (move.effect?.kind !== 'recharge' && move.effect?.kind !== 'charge') bestHit = Math.max(bestHit, damage / Math.max(1, target.creature.hp));
    if (damage * LOW_ROLL >= target.creature.hp && goesFirst(b, target, move, threat.move)) canFinish = true;
  }
  for (const index of slots) {
    const score = perfectScore(core, user, target, getMove(b.moves[index]!.id), threat, bestHit);
    if (score > bestScore) {
      bestScore = score;
      best = index;
    }
  }

  const partyIndex = switchChoice(core, b, target, threat, canFinish);
  if (partyIndex !== null) {
    lastSwitch.set(core, core.turn);
    return { kind: 'switch', partyIndex };
  }
  return { kind: 'move', index: best, awaken };
}

/** Créature envoyée après un K.O. : la mieux placée ; à valeur proche, celle qui s'éveille attend. */
export function choosePerfectReplacement(core: BattleCore): number | null {
  const target = core.active('player');
  const side = core.side('foe');
  let best: number | null = null;
  let bestValue = -Infinity;
  for (const index of core.ableIndices('foe')) {
    const candidate = benched(core, index);
    if (!candidate) continue;
    const keep = !side.awakeningUsed && side.hasBracelet && candidate.creature.heldItem !== null ? 0.3 : 0;
    const value = (core.isFainted(target) ? 0 : duelValue(core, candidate, target)) - keep;
    if (value > bestValue) {
      bestValue = value;
      best = index;
    }
  }
  return best;
}
