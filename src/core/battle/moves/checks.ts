/**
 * Vérifications avant d'agir (recharge, sommeil, gel, peur, confusion, paralysie)
 * et test de précision.
 */
import type { MoveData } from '../../../data/schema';
import { typeEffectiveness } from '../../types/chart';
import { hasAbilityKind } from '../battler';
import type { BattleCore } from '../core';
import { confusionDamage } from '../damage';
import { accuracyStageMultiplier } from '../stages';
import { FULL_PARALYSIS_CHANCE, THAW_CHANCE } from '../status';
import type { Battler } from '../types';
import { weatherAccuracy } from '../weather';

export const CONFUSION_SELF_HIT_CHANCE = 100 / 3;
export const CONFUSION_MIN_TURNS = 2;
export const CONFUSION_MAX_TURNS = 5;

/** Annule les actions sur plusieurs tours quand la créature est empêchée d'agir. */
export function interruptMultiTurn(b: Battler): void {
  b.volatile.charging = null;
  b.volatile.rampage = null;
  b.volatile.bide = null;
}

/**
 * Retourne vrai si la créature peut agir ce tour. Produit les messages correspondants.
 */
export function canAct(core: BattleCore, b: Battler): boolean {
  const name = core.name(b);
  const v = b.volatile;

  if (v.recharge) {
    v.recharge = false;
    core.say(`${name} doit se reposer !`);
    return false;
  }

  if (b.creature.status === 'slp') {
    if (b.creature.sleepTurns > 0) {
      b.creature.sleepTurns -= 1;
      core.say(`${name} dort profondément.`);
      interruptMultiTurn(b);
      return false;
    }
    b.creature.status = null;
    core.setStatusView(b);
    core.say(`${name} se réveille !`);
  }

  if (b.creature.status === 'frz') {
    if (core.rng.chance(THAW_CHANCE)) {
      b.creature.status = null;
      core.setStatusView(b);
      core.say(`${name} dégèle !`);
    } else {
      core.say(`${name} est gelé !`);
      interruptMultiTurn(b);
      return false;
    }
  }

  if (v.flinch) {
    core.say(`${name} a peur ! Il ne peut pas attaquer.`);
    const boost = hasAbilityKind(b, core.foeOf(b), 'boostOnFlinch');
    if (boost) core.changeStages(b, { [boost.stat]: boost.stages }, false);
    interruptMultiTurn(b);
    return false;
  }

  if (v.confusion > 0) {
    v.confusion -= 1;
    if (v.confusion === 0) {
      core.say(`${name} n'est plus confus !`);
    } else {
      core.say(`${name} est confus !`);
      if (core.rng.chance(CONFUSION_SELF_HIT_CHANCE)) {
        core.say('Il se blesse dans sa confusion !');
        core.emit({ kind: 'anim', side: b.side, anim: 'hit' });
        core.loseHp(b, confusionDamage(b));
        interruptMultiTurn(b);
        return false;
      }
    }
  }

  if (b.creature.status === 'par' && core.rng.chance(FULL_PARALYSIS_CHANCE)) {
    core.say(`${name} est paralysé ! Il ne peut pas attaquer !`);
    interruptMultiTurn(b);
    return false;
  }

  return true;
}

export type HitCheck = 'hit' | 'miss' | 'invulnerable' | 'immune' | 'fail';

/** Visée Parfaite : toutes les attaques lancées par ou contre le porteur touchent. */
export function sureHit(user: Battler, target: Battler): boolean {
  return hasAbilityKind(user, target, 'alwaysHit') !== null || hasAbilityKind(target, user, 'alwaysHit') !== null;
}

/**
 * Test de précision. K.O. en un coup : échoue si la cible a un niveau plus élevé ;
 * précision = 30 + (niveau du lanceur − niveau de la cible), sans stages.
 */
export function checkAccuracy(core: BattleCore, user: Battler, target: Battler, move: MoveData): HitCheck {
  const charging = target.volatile.charging;
  const sure = sureHit(user, target);
  if (charging?.invulnerable && !sure) return 'invulnerable';
  if (move.effect?.kind === 'ohko') {
    if (target.creature.level > user.creature.level) return 'fail';
    if (sure) return 'hit';
    const accuracy = 30 + (user.creature.level - target.creature.level);
    return core.rng.int(1, 100) <= accuracy ? 'hit' : 'miss';
  }
  if (sure) return 'hit';
  const fromWeather = weatherAccuracy(move.weatherAccuracy, core.currentWeather());
  const accuracy = fromWeather === undefined ? move.accuracy : fromWeather;
  if (accuracy === null) return 'hit';
  const stage = user.stages.acc - target.stages.eva;
  const threshold = Math.floor(accuracy * accuracyStageMultiplier(stage));
  return core.rng.int(1, 100) <= threshold ? 'hit' : 'miss';
}

/** Message d'échec de la précision. */
export function missMessage(core: BattleCore, user: Battler, target: Battler, check: HitCheck): string {
  switch (check) {
    case 'miss':
    case 'invulnerable':
      return `${core.name(target)} évite l'attaque !`;
    case 'immune':
      return `Ça n'affecte pas ${core.name(target)}…`;
    default:
      return 'Mais cela échoue !';
  }
}

/** Vrai si le type de l'attaque n'a aucun effet sur la cible. */
export function typeImmune(moveType: MoveData['type'] | null, target: Battler): boolean {
  return moveType !== null && typeEffectiveness(moveType, target.types) === 0;
}
