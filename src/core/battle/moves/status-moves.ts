/**
 * Attaques de statut (sans dégâts) : statuts, confusion, stats, soins, écrans, météo,
 * Leurre, Reflet Vivant, Imitation, Verrou, Mue Chromatique, Clameur, Saut Prismatique…
 */
import { getCreature, getMove } from '../../../data';
import type { MoveData, TypeId } from '../../../data/schema';
import { typeEffectiveness } from '../../types/chart';
import { maxPp, type MoveSlot } from '../../creature/move-slot';
import { battlerBaseStats, battlerMaxHp, battlerSpecies, defenderAbility, hasType } from '../battler';
import type { BattleCore } from '../core';
import { emptyStages } from '../stages';
import {
  REST_SLEEP_TURNS,
  STATUS_ALREADY,
  STATUS_INFLICTED,
  statusBlockReason,
} from '../status';
import type { Battler } from '../types';
import { CONFUSION_MAX_TURNS, CONFUSION_MIN_TURNS, checkAccuracy, missMessage } from './checks';
import { ofName } from '../../french';

export const SCREEN_TURNS = 5;
export const MIST_TURNS = 5;
export const DISABLE_TURNS = 4;
/** PP d'une attaque copiée par Imitation ou Reflet Vivant. */
export const COPIED_MOVE_PP = 5;

/** Attaques que l'on ne peut ni imiter ni renvoyer. */
const UNCOPYABLE = new Set(['desperate_struggle', 'imitate', 'mirror_echo', 'whim', 'living_reflection']);

function fail(core: BattleCore): void {
  core.say('Mais cela échoue !');
}

/** Vérifie la cible d'une attaque de statut offensive : présence, précision, Leurre. */
function reachTarget(core: BattleCore, user: Battler, target: Battler, move: MoveData, bypassSub = false): boolean {
  if (core.isFainted(target)) {
    core.say("Mais il n'y a pas de cible…");
    return false;
  }
  const check = checkAccuracy(core, user, target, move);
  if (check !== 'hit') {
    core.say(missMessage(core, user, target, check));
    return false;
  }
  if (!bypassSub && target.volatile.substitute > 0 && !move.flags.includes('sound')) {
    fail(core);
    return false;
  }
  return true;
}

/** Copie d'un emplacement d'attaque propre au combat. */
function copiedSlot(moveId: string): MoveSlot {
  return { id: moveId, pp: Math.min(COPIED_MOVE_PP, maxPp(moveId, 0)), ppUps: 0 };
}

/**
 * Déroule une attaque de statut. `slotIndex` : emplacement utilisé (pour Imitation).
 * Retourne l'identifiant d'une attaque appelée (Caprice, Écho Inversé), sinon null.
 */
export function useStatusMove(
  core: BattleCore,
  user: Battler,
  target: Battler,
  move: MoveData,
  slotIndex: number | null,
): string | null {
  const e = move.effect;
  const userName = core.name(user);
  const targetName = core.name(target);
  if (!e) {
    fail(core);
    return null;
  }

  switch (e.kind) {
    case 'status': {
      if (core.isFainted(target)) {
        core.say("Mais il n'y a pas de cible…");
        return null;
      }
      // Comme dans la série, une attaque de statut Électrique n'affecte pas le type Sol.
      if (move.type === 'electric' && typeEffectiveness(move.type, target.types) === 0) {
        core.say(`Ça n'affecte pas ${targetName}…`);
        return null;
      }
      if (!reachTarget(core, user, target, move)) return null;
      const reason = statusBlockReason(target, e.status, user, move);
      if (reason === 'already') core.say(STATUS_ALREADY[e.status](targetName));
      else if (reason === 'immune') core.say(`Ça n'affecte pas ${targetName}…`);
      else if (reason !== null) fail(core);
      else core.applyStatus(target, e.status);
      return null;
    }

    case 'confuse': {
      if (!reachTarget(core, user, target, move)) return null;
      if (target.volatile.confusion > 0) {
        core.say(`${targetName} est déjà confus !`);
        return null;
      }
      target.volatile.confusion = core.rng.int(CONFUSION_MIN_TURNS, CONFUSION_MAX_TURNS);
      core.emit({ kind: 'anim', side: target.side, anim: 'status' });
      core.say(`${targetName} devient confus !`);
      return null;
    }

    case 'statChange': {
      if (e.target === 'self') {
        core.changeStages(user, e.changes, false);
        return null;
      }
      if (!reachTarget(core, user, target, move)) return null;
      core.changeStages(target, e.changes, true);
      return null;
    }

    case 'heal': {
      const max = battlerMaxHp(user);
      if (user.creature.hp >= max) {
        core.say(`Les PV ${ofName(userName)} sont déjà au maximum !`);
        return null;
      }
      core.gainHp(user, Math.floor(max * e.fraction));
      core.say(`${userName} récupère des PV !`);
      return null;
    }

    case 'rest': {
      const max = battlerMaxHp(user);
      if (user.creature.hp >= max || user.creature.status === 'slp') {
        fail(core);
        return null;
      }
      if (defenderAbility(user, user, 'statusImmunity')?.status === 'slp') {
        fail(core);
        return null;
      }
      user.creature.status = 'slp';
      user.creature.sleepTurns = REST_SLEEP_TURNS;
      user.volatile.toxicCounter = 0;
      core.setStatusView(user);
      core.say(STATUS_INFLICTED.slp(userName));
      core.gainHp(user, max);
      core.say(`${userName} récupère tous ses PV !`);
      return null;
    }

    case 'leechSeed': {
      if (!reachTarget(core, user, target, move)) return null;
      if (hasType(target, 'grass')) {
        core.say(`Ça n'affecte pas ${targetName}…`);
        return null;
      }
      if (target.volatile.leechSeed) {
        fail(core);
        return null;
      }
      target.volatile.leechSeed = true;
      core.emit({ kind: 'anim', side: target.side, anim: 'status' });
      core.say(`${targetName} est infecté par la graine !`);
      return null;
    }

    case 'mist': {
      const side = core.side(user.side);
      if (side.mist > 0) {
        fail(core);
        return null;
      }
      side.mist = MIST_TURNS;
      core.say(`Un voile givré enveloppe l'équipe ${ofName(userName)} !`);
      return null;
    }

    case 'haze': {
      core.battlers.player.stages = emptyStages();
      core.battlers.foe.stages = emptyStages();
      core.say('Toutes les modifications de stats sont annulées !');
      return null;
    }

    case 'screen': {
      const side = core.side(user.side);
      if (side.screens[e.screen] > 0) {
        fail(core);
        return null;
      }
      side.screens[e.screen] = SCREEN_TURNS;
      core.say(
        e.screen === 'light'
          ? `${move.name} réduit les dégâts spéciaux subis par l'équipe ${ofName(userName)} !`
          : `${move.name} réduit les dégâts physiques subis par l'équipe ${ofName(userName)} !`,
      );
      return null;
    }

    case 'focusEnergy': {
      if (user.volatile.focusEnergy) {
        fail(core);
        return null;
      }
      user.volatile.focusEnergy = true;
      core.say(`${userName} se concentre profondément !`);
      return null;
    }

    case 'substitute': {
      if (user.volatile.substitute > 0) {
        core.say(`${userName} a déjà un Leurre !`);
        return null;
      }
      const cost = Math.floor(battlerMaxHp(user) / 4);
      if (user.creature.hp <= cost || cost < 1) {
        core.say(`${userName} est trop faible pour créer un Leurre !`);
        return null;
      }
      core.loseHp(user, cost);
      user.volatile.substitute = cost;
      core.say(`${userName} crée un Leurre !`);
      return null;
    }

    case 'transform': {
      if (core.isFainted(target) || user.transformed || target.transformed || target.volatile.substitute > 0) {
        fail(core);
        return null;
      }
      const stats = battlerBaseStats(target);
      user.transformed = { species: battlerSpecies(target), types: [...target.types], stats: { ...stats } };
      user.types = [...target.types];
      user.ability = target.ability;
      user.stages = { ...target.stages };
      user.moves = target.moves.map((slot) => copiedSlot(slot.id));
      core.emit({ kind: 'transform', view: core.view(user) });
      core.say(`${userName} se transforme en ${getCreature(battlerSpecies(target)).name.fr} !`);
      return null;
    }

    case 'mimic': {
      const last = target.lastMove;
      if (core.isFainted(target) || !last || UNCOPYABLE.has(last) || user.moves.some((m) => m.id === last)) {
        fail(core);
        return null;
      }
      if (slotIndex === null || slotIndex < 0 || slotIndex >= user.moves.length) {
        fail(core);
        return null;
      }
      if (user.moves === user.creature.moves) user.moves = [...user.creature.moves];
      user.moves[slotIndex] = copiedSlot(last);
      core.say(`${userName} apprend ${getMove(last).name} !`);
      return null;
    }

    case 'metronome': {
      const pool = core.metronomePool();
      return core.rng.pick(pool);
    }

    case 'mirrorMove': {
      const last = target.lastMove;
      if (!last || UNCOPYABLE.has(last)) {
        fail(core);
        return null;
      }
      return last;
    }

    case 'disable': {
      if (!reachTarget(core, user, target, move, true)) return null;
      const last = target.lastMove;
      const slot = last ? target.moves.find((m) => m.id === last) : undefined;
      if (!last || !slot || slot.pp <= 0 || target.volatile.disabled || last === 'desperate_struggle') {
        fail(core);
        return null;
      }
      target.volatile.disabled = { moveId: last, turns: DISABLE_TURNS };
      core.say(`${getMove(last).name} ${ofName(targetName)} est bloquée !`);
      return null;
    }

    case 'conversion': {
      const options = [
        ...new Set(
          user.moves
            .map((m) => getMove(m.id))
            .filter((m) => m.effect?.kind !== 'struggle')
            .map((m) => m.type)
            .filter((t) => !user.types.includes(t)),
        ),
      ] as TypeId[];
      if (options.length === 0) {
        fail(core);
        return null;
      }
      const type = core.rng.pick(options);
      user.types = [type];
      core.emit({ kind: 'transform', view: core.view(user) });
      core.say(`${userName} devient de type ${core.typeName(type)} !`);
      return null;
    }

    case 'roar': {
      if (!core.isWild || core.isFainted(target)) {
        fail(core);
        return null;
      }
      core.say(user.side === 'player' ? `${targetName} prend la fuite !` : `${core.name(user)} vous chasse du combat !`);
      core.end(user.side === 'player' ? 'foeFled' : 'flee');
      return null;
    }

    case 'teleport': {
      if (!core.isWild) {
        fail(core);
        return null;
      }
      core.say(`${userName} se téléporte et quitte le combat !`);
      core.end(user.side === 'player' ? 'flee' : 'foeFled');
      return null;
    }

    case 'weather': {
      if (!core.setWeather(e.weather, 'move')) fail(core);
      return null;
    }

    default:
      fail(core);
      return null;
  }
}
