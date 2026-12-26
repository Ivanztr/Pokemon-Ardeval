/**
 * IA de l'adversaire.
 *  - sauvage  : attaque utilisable au hasard ;
 *  - dresseur : attaque la plus efficace (dégâts attendus × précision, bonus si K.O.),
 *               avec un peu d'aléatoire (score ×0,8 à ×1,2, et 10 % de choix au hasard) ;
 *  - champion : comme un dresseur, avec moins d'aléatoire ; utilise ses objets de soin sous 25 %
 *               de PV et déclenche l'Éveil dès que la créature à Gemme est sur le terrain ;
 *  - parfaite : anticipe, change de créature et ne laisse rien au hasard (Orion, voir ai-perfect.ts).
 * Les dresseurs envoient leurs créatures dans l'ordre de leur équipe, sauf Orion.
 */
import { getItem, getMove } from '../../data';
import type { MoveData } from '../../data/schema';
import { typeEffectiveness } from '../types/chart';
import { choosePerfectAction, choosePerfectReplacement } from './ai-perfect';
import { awakenOption, awakeningForAmplifier } from './awakening';
import { battlerMaxHp, hasType } from './battler';
import type { BattleCore } from './core';
import { calcDamage, moveTypeFor } from './damage';
import { itemHasEffect } from './items';
import { STRUGGLE_ID, forcedMoveId, usableSlots } from './moves/execute';
import { statusBlockReason } from './status';
import type { BattleAction, Battler } from './types';
import { weatherAccuracy } from './weather';

export const AI_HEAL_THRESHOLD = 0.25;
export const AI_RANDOM_PICK_CHANCE = 10;

/** Soins essayés par l'IA, du plus fort au plus faible. */
const HEAL_PRIORITY = ['full_restore', 'max_potion', 'hyper_potion', 'super_potion', 'potion'];

/** Dégâts attendus d'une attaque (sans critique, facteur aléatoire moyen). */
export function expectedDamage(core: BattleCore, user: Battler, target: Battler, move: MoveData): number {
  const e = move.effect;
  const moveType = moveTypeFor(user, target, move);
  if (moveType && typeEffectiveness(moveType, target.types) === 0) return 0;
  switch (e?.kind) {
    case 'fixedDamage':
      return e.amount;
    case 'levelDamage':
      return user.creature.level;
    case 'randomLevelDamage':
      return user.creature.level;
    case 'halveHp':
      return Math.floor(target.creature.hp / 2);
    case 'ohko':
      return target.creature.level > user.creature.level ? 0 : target.creature.hp;
    case 'counter':
    case 'bide':
      return 0;
    default:
      break;
  }
  if (move.power === null) return 0;
  const result = calcDamage({
    attacker: user,
    defender: target,
    move,
    weather: core.currentWeather(),
    screens: core.side(target.side).screens,
    rng: core.rng,
    crit: false,
    averageRoll: true,
  });
  const hits = e?.kind === 'multiHit' ? (e.min + e.max) / 2 : 1;
  return result.damage * hits;
}

export function hitChance(core: BattleCore, user: Battler, target: Battler, move: MoveData): number {
  if (move.effect?.kind === 'ohko') return Math.max(0, 30 + user.creature.level - target.creature.level) / 100;
  const fromWeather = weatherAccuracy(move.weatherAccuracy, core.currentWeather());
  const accuracy = fromWeather === undefined ? move.accuracy : fromWeather;
  return accuracy === null ? 1 : accuracy / 100;
}

/** Score d'une attaque de statut (0 : inutile). */
function statusScore(core: BattleCore, user: Battler, target: Battler, move: MoveData): number {
  const e = move.effect;
  const hpFraction = user.creature.hp / battlerMaxHp(user);
  switch (e?.kind) {
    case 'status':
      if (move.type === 'electric' && typeEffectiveness('electric', target.types) === 0) return 0;
      if (statusBlockReason(target, e.status, user, move) !== null) return 0;
      return e.status === 'slp' ? 0.45 : e.status === 'tox' ? 0.4 : 0.35;
    case 'confuse':
      return target.volatile.confusion > 0 || target.volatile.substitute > 0 ? 0 : 0.25;
    case 'statChange': {
      const entries = Object.entries(e.changes) as Array<[keyof Battler['stages'], number]>;
      if (e.target === 'self') {
        const room = entries.some(([stat, d]) => (d > 0 ? user.stages[stat] < 2 : false));
        return room ? (hpFraction < 0.4 ? 0.12 : 0.3) : 0.03;
      }
      if (core.side(target.side).mist > 0 || target.volatile.substitute > 0) return 0;
      const room = entries.some(([stat]) => target.stages[stat] > -2);
      return room ? 0.15 : 0.02;
    }
    case 'heal':
    case 'rest':
      return hpFraction < 0.25 ? 0.8 : hpFraction < 0.5 ? 0.6 : 0;
    case 'leechSeed':
      return target.volatile.leechSeed || hasType(target, 'grass') ? 0 : 0.3;
    case 'screen':
      return core.side(user.side).screens[e.screen] > 0 ? 0 : 0.2;
    case 'mist':
      return core.side(user.side).mist > 0 ? 0 : 0.12;
    case 'focusEnergy':
      return user.volatile.focusEnergy ? 0 : 0.1;
    case 'substitute':
      return user.volatile.substitute > 0 || hpFraction <= 0.3 ? 0 : 0.15;
    case 'weather': {
      if (core.currentWeather() === e.weather) return 0;
      const helps =
        (e.weather === 'sun' && hasType(user, 'fire')) ||
        (e.weather === 'rain' && hasType(user, 'water')) ||
        (e.weather === 'sand' && hasType(user, 'rock')) ||
        (e.weather === 'hail' && hasType(user, 'ice'));
      return helps ? 0.3 : 0.1;
    }
    case 'haze': {
      const foeBoosts = Object.values(target.stages).reduce((s, v) => s + Math.max(0, v), 0);
      const ownDrops = Object.values(user.stages).reduce((s, v) => s + Math.max(0, -v), 0);
      return foeBoosts + ownDrops >= 2 ? 0.4 : 0;
    }
    case 'disable':
      return target.lastMove && !target.volatile.disabled ? 0.15 : 0;
    case 'roar':
    case 'teleport':
      return core.isWild ? 0.05 : 0;
    case 'transform':
      return user.transformed ? 0 : 0.3;
    case 'mimic':
      return target.lastMove ? 0.1 : 0;
    case 'conversion':
      return 0.08;
    case 'bide':
      return hpFraction > 0.6 ? 0.15 : 0.05;
    default:
      return 0.1;
  }
}

/** Score d'une attaque pour l'IA (environ 0 à 1,3). */
export function scoreMove(core: BattleCore, user: Battler, target: Battler, moveId: string): number {
  const move = getMove(moveId);
  if (move.category === 'status') return statusScore(core, user, target, move);
  const e = move.effect;
  if (e?.kind === 'counter') return user.creature.hp > battlerMaxHp(user) / 2 ? 0.15 : 0.05;
  if (e?.kind === 'bide') return 0.1;
  if (e?.kind === 'drain' && e.requiresSleepingTarget && target.creature.status !== 'slp') return 0;
  const hp = Math.max(1, target.volatile.substitute > 0 ? target.volatile.substitute : target.creature.hp);
  const damage = expectedDamage(core, user, target, move);
  if (damage <= 0) return 0;
  let score = Math.min(1, damage / hp) * hitChance(core, user, target, move);
  if (damage >= hp) score += 0.3;
  if (e?.kind === 'charge' && !(e.skipIn && core.currentWeather() === e.skipIn)) score *= 0.6;
  if (e?.kind === 'recharge' && damage < hp) score *= 0.8;
  if (e?.kind === 'selfDestruct') score *= user.creature.hp / battlerMaxHp(user) < 0.3 ? 1 : 0.3;
  if (e?.kind === 'crashOnMiss') score *= 0.9;
  return score;
}

/** Meilleur soin disponible pour la créature active du dresseur. */
function healChoice(core: BattleCore, b: Battler): string | null {
  if (b.creature.hp / battlerMaxHp(b) > AI_HEAL_THRESHOLD) return null;
  for (const itemId of HEAL_PRIORITY) {
    if ((core.foeItems.get(itemId) ?? 0) <= 0) continue;
    if (getItem(itemId).effect?.kind !== 'heal') continue;
    if (itemHasEffect(itemId, b.creature, b.volatile.confusion > 0)) return itemId;
  }
  return null;
}

/** L'adversaire veut-il déclencher l'Éveil ce tour ? */
export function foeWantsAwakening(core: BattleCore): boolean {
  const b = core.active('foe');
  const side = core.side('foe');
  if (side.awakeningUsed || b.awakening || b.transformed || !core.trainer) return false;
  if (side.hasAmplifier) return awakeningForAmplifier(b.creature) !== null;
  return awakenOption(core, b).ready;
}

/** Action de l'adversaire pour ce tour. */
export function chooseFoeAction(core: BattleCore): BattleAction {
  const b = core.active('foe');
  const target = core.active('player');
  const forced = forcedMoveId(b);
  if (forced) return { kind: 'forced', moveId: forced };
  const slots = usableSlots(b);
  if (slots.length === 0) return { kind: 'forced', moveId: STRUGGLE_ID };

  const ai = core.trainer?.ai ?? 'wild';
  if (ai === 'wild') return { kind: 'move', index: core.rng.pick(slots) };

  if (ai === 'champion') {
    const heal = healChoice(core, b);
    if (heal) return { kind: 'item', itemId: heal, targetUid: b.creature.uid };
  }

  const awaken = foeWantsAwakening(core);
  if (ai === 'trainer' && core.rng.chance(AI_RANDOM_PICK_CHANCE)) {
    return { kind: 'move', index: core.rng.pick(slots), awaken };
  }
  if (ai === 'perfect') return choosePerfectAction(core, awaken);
  const spread = ai === 'trainer' ? 0.2 : 0.1;
  let best = slots[0] as number;
  let bestScore = -Infinity;
  for (const index of slots) {
    const slot = b.moves[index];
    if (!slot) continue;
    const noise = 1 - spread + core.rng.next() * 2 * spread;
    const score = scoreMove(core, b, target, slot.id) * noise;
    if (score > bestScore) {
      bestScore = score;
      best = index;
    }
  }
  return { kind: 'move', index: best, awaken };
}

/** Prochaine créature envoyée par le dresseur (dans l'ordre de l'équipe ; la mieux placée pour Orion). */
export function chooseFoeReplacement(core: BattleCore): number | null {
  if (core.trainer?.ai === 'perfect') return choosePerfectReplacement(core);
  return core.ableIndices('foe')[0] ?? null;
}
