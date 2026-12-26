/**
 * Attaques qui infligent des dégâts : précision, calcul, Leurre, coups multiples,
 * Duo Maternel, puis effets secondaires (statut, peur, confusion, stats, contrecoup, drain…).
 */
import type { MajorStatus, MoveData, TypeId } from '../../../data/schema';
import { effectivenessMessage } from '../../types/messages';
import { battlerMaxHp, hasAbilityKind } from '../battler';
import type { BattleCore } from '../core';
import { calcDamage, moveTypeFor } from '../damage';
import { statusBlockReason } from '../status';
import type { Battler } from '../types';
import {
  CONFUSION_MAX_TURNS,
  CONFUSION_MIN_TURNS,
  checkAccuracy,
  missMessage,
  typeImmune,
} from './checks';
import { ofName } from '../../french';

export const MULTI_HIT_WEIGHTS: ReadonlyArray<[number, number]> = [
  [2, 35],
  [3, 35],
  [4, 15],
  [5, 15],
];
export const TRAP_MIN_TURNS = 4;
export const TRAP_MAX_TURNS = 5;
export const PAY_DAY_PER_LEVEL = 5;
export const CRASH_FRACTION = 0.5;
export const STRUGGLE_RECOIL = 0.25;

/** Nombre de coups d'une attaque à coups multiples (2 à 5 : 35/35/15/15 %). */
export function rollHitCount(core: BattleCore, min: number, max: number): number {
  if (min === max) return min;
  const roll = core.rng.int(1, 100);
  let acc = 0;
  for (const [hits, weight] of MULTI_HIT_WEIGHTS) {
    if (hits < min || hits > max) continue;
    acc += weight;
    if (roll <= acc) return hits;
  }
  return max;
}

export interface HitResult {
  dealt: number;
  toSubstitute: boolean;
}

/**
 * Applique des dégâts d'attaque à la cible : le Leurre encaisse d'abord (sauf attaques sonores).
 * Suit les dégâts pour Retour de Bâton et Riposte Lente, et la Rancœur de la cible.
 */
export function applyMoveDamage(
  core: BattleCore,
  user: Battler,
  target: Battler,
  move: MoveData,
  amount: number,
  moveType: TypeId | null,
): HitResult {
  const tv = target.volatile;
  core.emit({ kind: 'anim', side: target.side, anim: 'hit', type: moveType, move: move.id });
  if (tv.substitute > 0 && user !== target && !move.flags.includes('sound')) {
    const dealt = Math.min(tv.substitute, amount);
    tv.substitute -= dealt;
    core.say('Le Leurre encaisse les dégâts à sa place !');
    if (tv.substitute <= 0) {
      tv.substitute = 0;
      core.say(`Le Leurre ${ofName(core.name(target))} disparaît !`);
    }
    return { dealt, toSubstitute: true };
  }
  const dealt = core.loseHp(target, amount);
  if (move.category === 'physical') tv.physicalDamageThisTurn += dealt;
  if (tv.bide) tv.bide.damage += dealt;
  if (dealt > 0 && user !== target) tv.hitThisTurn = true;
  if (moveType === 'fire' && target.creature.status === 'frz' && !core.isFainted(target)) {
    target.creature.status = null;
    core.setStatusView(target);
    core.say(`${core.name(target)} dégèle !`);
  }
  if (tv.rage && dealt > 0 && !core.isFainted(target)) {
    core.say(`${core.name(target)} enrage !`);
    core.changeStages(target, { atk: 1 }, false);
  }
  return { dealt, toSubstitute: false };
}

/** Le lanceur se blesse en ratant (Envolée Martiale, Genou Céleste). */
function crash(core: BattleCore, user: Battler): void {
  core.say(`${core.name(user)} rate son coup et se blesse !`);
  core.loseHp(user, Math.max(1, Math.floor(battlerMaxHp(user) * CRASH_FRACTION)));
}

/** Dégâts « fixes » qui ne dépendent pas de la formule (null : attaque normale). */
function fixedAmount(core: BattleCore, user: Battler, target: Battler, move: MoveData): number | null {
  const e = move.effect;
  switch (e?.kind) {
    case 'fixedDamage':
      return e.amount;
    case 'levelDamage':
      return user.creature.level;
    case 'randomLevelDamage':
      return Math.max(1, Math.floor((user.creature.level * core.rng.int(50, 150)) / 100));
    case 'halveHp':
      return Math.max(1, Math.floor(target.creature.hp / 2));
    case 'ohko':
      return target.volatile.substitute > 0 ? target.volatile.substitute : target.creature.hp;
    case 'counter':
      return user.volatile.physicalDamageThisTurn * 2;
    default:
      return null;
  }
}

/** Duo Maternel s'applique aux attaques à un seul coup qui ont une puissance. */
function parentalHitApplies(user: Battler, target: Battler, move: MoveData): number | null {
  const parental = hasAbilityKind(user, target, 'parentalHit');
  if (!parental || move.power === null) return null;
  const kind = move.effect?.kind;
  if (kind === 'multiHit' || kind === 'selfDestruct' || kind === 'struggle' || kind === 'charge') return null;
  return parental.secondHitMultiplier;
}

/**
 * Déroule une attaque offensive contre la cible.
 * Retourne vrai si l'attaque a touché.
 */
export function useDamagingMove(core: BattleCore, user: Battler, target: Battler, move: MoveData): boolean {
  const e = move.effect;
  if (core.isFainted(target)) {
    core.say("Mais il n'y a pas de cible…");
    if (e?.kind === 'selfDestruct') core.loseHp(user, user.creature.hp);
    return false;
  }
  if (e?.kind === 'drain' && e.requiresSleepingTarget && target.creature.status !== 'slp') {
    core.say('Mais cela échoue !');
    return false;
  }

  const moveType = moveTypeFor(user, target, move);
  let check = checkAccuracy(core, user, target, move);
  if (check === 'hit' && typeImmune(moveType, target)) check = 'immune';
  if (check !== 'hit') {
    core.say(missMessage(core, user, target, check));
    if (e?.kind === 'crashOnMiss') crash(core, user);
    if (e?.kind === 'selfDestruct') core.loseHp(user, user.creature.hp);
    return false;
  }

  const fixed = fixedAmount(core, user, target, move);
  if (fixed !== null && fixed <= 0) {
    core.say('Mais cela échoue !');
    return false;
  }

  let total = 0;
  let anySub = false;
  let effectiveness = 1;

  if (fixed !== null) {
    const hit = applyMoveDamage(core, user, target, move, fixed, moveType);
    total += hit.dealt;
    anySub ||= hit.toSubstitute;
    if (e?.kind === 'ohko' && !hit.toSubstitute) core.say('K.O. en un coup !');
  } else {
    const hits = e?.kind === 'multiHit' ? rollHitCount(core, e.min, e.max) : 1;
    let landed = 0;
    for (let i = 0; i < hits; i += 1) {
      if (core.isFainted(target)) break;
      const result = calcDamage({
        attacker: user,
        defender: target,
        move,
        weather: core.currentWeather(),
        screens: core.side(target.side).screens,
        rng: core.rng,
      });
      effectiveness = result.effectiveness;
      const hit = applyMoveDamage(core, user, target, move, result.damage, moveType);
      total += hit.dealt;
      anySub ||= hit.toSubstitute;
      landed += 1;
      if (result.crit) core.say('Coup critique !');
    }
    const parental = parentalHitApplies(user, target, move);
    if (parental !== null && !core.isFainted(target)) {
      const second = calcDamage({
        attacker: user,
        defender: target,
        move,
        weather: core.currentWeather(),
        screens: core.side(target.side).screens,
        rng: core.rng,
        power: Math.max(1, Math.floor((move.power ?? 0) * parental)),
      });
      core.say(`Le petit ${ofName(core.name(user))} frappe aussi !`);
      const hit = applyMoveDamage(core, user, target, move, second.damage, moveType);
      total += hit.dealt;
      anySub ||= hit.toSubstitute;
      if (second.crit) core.say('Coup critique !');
    }
    const message = effectivenessMessage(effectiveness);
    if (message) core.say(message);
    if (e?.kind === 'multiHit') core.say(`Touché ${landed} fois !`);
  }

  applySecondaryEffects(core, user, target, move, total, anySub);
  return true;
}

/** Effets qui suivent les dégâts. */
function applySecondaryEffects(
  core: BattleCore,
  user: Battler,
  target: Battler,
  move: MoveData,
  total: number,
  toSubstitute: boolean,
): void {
  const e = move.effect;
  if (!e) return;
  const targetOk = !core.isFainted(target) && !toSubstitute;
  const rolls = (): boolean => move.effectChance === null || core.rng.chance(move.effectChance);

  switch (e.kind) {
    case 'status':
      if (targetOk && rolls() && statusBlockReason(target, e.status, user, move) === null)
        core.applyStatus(target, e.status);
      break;
    case 'triStatus':
      if (targetOk && rolls()) {
        const status = core.rng.pick<MajorStatus>(['brn', 'frz', 'par']);
        if (statusBlockReason(target, status, user, move) === null) core.applyStatus(target, status);
      }
      break;
    case 'flinch':
      if (targetOk && rolls() && !target.actedThisTurn) target.volatile.flinch = true;
      break;
    case 'confuse':
      if (targetOk && rolls() && target.volatile.confusion === 0) {
        target.volatile.confusion = core.rng.int(CONFUSION_MIN_TURNS, CONFUSION_MAX_TURNS);
        core.say(`${core.name(target)} devient confus !`);
      }
      break;
    case 'statChange':
      if (e.target === 'self') {
        if (!core.isFainted(user) && rolls()) core.changeStages(user, e.changes, false);
      } else if (targetOk && rolls()) {
        core.changeStages(target, e.changes, true, true);
      }
      break;
    case 'recoil':
      if (total > 0) {
        core.loseHp(user, Math.max(1, Math.floor(total * e.fraction)));
        core.say(`${core.name(user)} est blessé par le contrecoup !`);
      }
      break;
    case 'drain':
      if (total > 0 && core.gainHp(user, Math.max(1, Math.floor(total * e.fraction))) > 0)
        core.say(`L'énergie ${ofName(core.name(target))} est drainée !`);
      break;
    case 'trap':
      if (targetOk && !target.volatile.trap) {
        target.volatile.trap = {
          turns: core.rng.int(TRAP_MIN_TURNS, TRAP_MAX_TURNS),
          moveId: move.id,
          sourceUid: user.creature.uid,
        };
        core.say(`${core.name(target)} est pris au piège par ${move.name} !`);
      }
      break;
    case 'recharge':
      user.volatile.recharge = true;
      break;
    case 'payDay': {
      core.payDay += PAY_DAY_PER_LEVEL * user.creature.level;
      core.say('Des pièces sont éparpillées partout !');
      break;
    }
    case 'rage':
      user.volatile.rage = move.id;
      break;
    case 'struggle':
      core.loseHp(user, Math.max(1, Math.floor(battlerMaxHp(user) * STRUGGLE_RECOIL)));
      core.say(`${core.name(user)} est blessé par le contrecoup !`);
      break;
    case 'selfDestruct':
      core.loseHp(user, user.creature.hp);
      break;
    default:
      break;
  }
}
