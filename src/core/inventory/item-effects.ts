/**
 * Effet d'un objet sur une créature, en combat comme hors combat :
 * soins (PV, statut, K.O.), PP (Huile, Élixir), EV (PV Plus… Zinc) et PP Plus.
 * Le Super Bonbon (montée de niveau) passe par `useRareCandy` (field-use.ts) ; les objets de combat
 * (Attaque +…) par le moteur de combat, qui seul connaît les stages.
 *
 * Un soin réussi (PV, statut, K.O.) donne de l'Amitié comme un soin au Centre (événement « heal »).
 */
import { getItem, getMove } from '../../data';
import type { ItemEffect, MajorStatus, StatKey } from '../../data/schema';
import { MAX_PP_UPS, maxPp } from '../creature/move-slot';
import { maxHp, type CreatureInstance } from '../creature/instance';
import { applyFriendship } from '../stats/friendship';
import { addEvs } from '../stats/stats';
import { ofName } from '../french';

export interface ItemUseOptions {
  /** Attaque visée (Huile, Huile Max, PP Plus). */
  moveIndex?: number;
  /** En combat : la créature est active et confuse (Guérison et Total Soin la soignent). */
  confused?: boolean;
}

export interface ItemUseResult {
  /** Faux si l'objet n'a eu aucun effet (il ne doit alors pas être consommé). */
  used: boolean;
  hpGained: number;
  curedStatus: MajorStatus | null;
  curedConfusion: boolean;
  revived: boolean;
  ppRestored: number;
  evGained: number;
  messages: string[];
}

const STATUS_CURED: Record<MajorStatus, (name: string) => string> = {
  psn: (n) => `${n} n'est plus empoisonné !`,
  tox: (n) => `${n} n'est plus empoisonné !`,
  par: (n) => `${n} n'est plus paralysé !`,
  brn: (n) => `${n} n'est plus brûlé !`,
  frz: (n) => `${n} est dégelé !`,
  slp: (n) => `${n} se réveille !`,
};

/** Noms des stats dans les messages des améliorations. */
const EV_MESSAGES: Record<StatKey, string> = {
  hp: 'Les PV',
  atk: "L'Attaque",
  def: 'La Défense',
  spa: "L'Attaque Spéciale",
  spd: 'La Défense Spéciale',
  spe: 'La Vitesse',
};

const emptyResult = (): ItemUseResult => ({
  used: false,
  hpGained: 0,
  curedStatus: null,
  curedConfusion: false,
  revived: false,
  ppRestored: 0,
  evGained: 0,
  messages: [],
});

/** L'objet demande-t-il de choisir une attaque (Huile, Huile Max, PP Plus) ? */
export function needsMoveChoice(itemId: string): boolean {
  const e = getItem(itemId).effect;
  return (e?.kind === 'pp' && !e.allMoves) || e?.kind === 'ppUp';
}

/** Soin, statut ou K.O. : les objets qui se donnent à une créature de l'équipe en combat. */
export function isMedicine(effect: ItemEffect | null): boolean {
  return effect?.kind === 'heal' || effect?.kind === 'cure' || effect?.kind === 'revive' || effect?.kind === 'pp';
}

function cures(effect: Extract<ItemEffect, { kind: 'cure' }>, status: MajorStatus | null): boolean {
  if (status === null) return false;
  return effect.statuses === 'all' || effect.statuses.includes(status);
}

function slotMissingPp(creature: CreatureInstance, index: number): boolean {
  const slot = creature.moves[index];
  return slot !== undefined && slot.pp < maxPp(slot.id, slot.ppUps);
}

function slotCanPpUp(creature: CreatureInstance, index: number): boolean {
  const slot = creature.moves[index];
  return slot !== undefined && slot.ppUps < MAX_PP_UPS;
}

const anySlot = (creature: CreatureInstance, test: (c: CreatureInstance, i: number) => boolean) =>
  creature.moves.some((_, i) => test(creature, i));

/**
 * L'objet aurait-il un effet sur cette créature ? Pour un objet à attaque (Huile, PP Plus) sans
 * `moveIndex`, il suffit qu'une attaque en profite.
 */
export function hasEffectOn(itemId: string, creature: CreatureInstance, options: ItemUseOptions = {}): boolean {
  const e = getItem(itemId).effect;
  if (!e) return false;
  const alive = creature.hp > 0;
  switch (e.kind) {
    case 'heal':
      return alive && (creature.hp < maxHp(creature) || (e.cureStatus && (creature.status !== null || !!options.confused)));
    case 'cure':
      return alive && (cures(e, creature.status) || (e.statuses === 'all' && !!options.confused));
    case 'revive':
      return !alive;
    case 'pp':
      // Comme dans les jeux récents, une créature K.O. peut recevoir des PP.
      if (e.allMoves || options.moveIndex === undefined) return anySlot(creature, slotMissingPp);
      return slotMissingPp(creature, options.moveIndex);
    case 'ppUp':
      if (options.moveIndex === undefined) return anySlot(creature, slotCanPpUp);
      return slotCanPpUp(creature, options.moveIndex);
    case 'ev':
      return addEvs(creature.evs, { [e.stat]: e.amount }).gained[e.stat] > 0;
    case 'levelUp':
    case 'ball':
    case 'battleStat':
    case 'critBoost':
    case 'guard':
      return false;
  }
}

/** Rend des PP à un emplacement. Retourne les PP rendus. */
function restorePp(creature: CreatureInstance, index: number, amount: number | 'full'): number {
  const slot = creature.moves[index];
  if (!slot) return 0;
  const max = maxPp(slot.id, slot.ppUps);
  const before = slot.pp;
  slot.pp = amount === 'full' ? max : Math.min(max, slot.pp + amount);
  return slot.pp - before;
}

/**
 * Applique l'objet à la créature. `name` : nom à employer dans les messages
 * (« Rondoudou », « Rondoudou ennemi »). Sans effet, rien ne change et `used` vaut faux.
 */
export function applyItemToCreature(
  itemId: string,
  creature: CreatureInstance,
  name: string,
  options: ItemUseOptions = {},
): ItemUseResult {
  const result = emptyResult();
  const e = getItem(itemId).effect;
  if (!e || !hasEffectOn(itemId, creature, options)) return result;
  const say = (text: string) => result.messages.push(text);
  const max = maxHp(creature);

  switch (e.kind) {
    case 'heal': {
      const before = creature.hp;
      creature.hp = Math.min(max, creature.hp + (e.hp === 'full' ? max : e.hp));
      result.hpGained = creature.hp - before;
      if (result.hpGained > 0) say(`${name} récupère ${result.hpGained} PV !`);
      if (e.cureStatus) cureStatus(creature, name, result);
      if (e.cureStatus && options.confused) {
        result.curedConfusion = true;
        say(`${name} n'est plus confus !`);
      }
      break;
    }
    case 'cure':
      if (cures(e, creature.status)) cureStatus(creature, name, result);
      if (e.statuses === 'all' && options.confused) {
        result.curedConfusion = true;
        say(`${name} n'est plus confus !`);
      }
      break;
    case 'revive': {
      creature.hp = Math.max(1, Math.floor(max * e.fraction));
      creature.status = null;
      creature.sleepTurns = 0;
      result.revived = true;
      result.hpGained = creature.hp;
      say(`${name} a repris connaissance !`);
      break;
    }
    case 'pp': {
      if (e.allMoves) {
        creature.moves.forEach((_, i) => (result.ppRestored += restorePp(creature, i, e.amount)));
        say(`Les PP des attaques ${ofName(name)} sont restaurés !`);
      } else {
        const index = options.moveIndex ?? creature.moves.findIndex((_, i) => slotMissingPp(creature, i));
        result.ppRestored = restorePp(creature, index, e.amount);
        say(`Les PP ${ofName(getMove(creature.moves[index]?.id ?? '').name)} sont restaurés !`);
      }
      break;
    }
    case 'ppUp': {
      const index = options.moveIndex ?? creature.moves.findIndex((_, i) => slotCanPpUp(creature, i));
      const slot = creature.moves[index];
      if (!slot) return emptyResult();
      const before = maxPp(slot.id, slot.ppUps);
      slot.ppUps += 1;
      slot.pp += maxPp(slot.id, slot.ppUps) - before;
      say(`Les PP max ${ofName(getMove(slot.id).name)} augmentent !`);
      break;
    }
    case 'ev': {
      const { evs, gained } = addEvs(creature.evs, { [e.stat]: e.amount });
      const hpBefore = max;
      creature.evs = evs;
      result.evGained = gained[e.stat];
      // Les PV max montent avec les EV de PV : les PV actuels suivent.
      if (e.stat === 'hp' && creature.hp > 0) creature.hp += maxHp(creature) - hpBefore;
      say(`${EV_MESSAGES[e.stat]} ${ofName(name)} augmente${e.stat === 'hp' ? 'nt' : ''} !`);
      break;
    }
    case 'levelUp':
    case 'ball':
    case 'battleStat':
    case 'critBoost':
    case 'guard':
      return result;
  }

  result.used = true;
  if (e.kind === 'heal' || e.kind === 'cure' || e.kind === 'revive') {
    creature.friendship = applyFriendship(creature.friendship, 'heal');
  }
  return result;
}

function cureStatus(creature: CreatureInstance, name: string, result: ItemUseResult): void {
  const status = creature.status;
  if (status === null) return;
  creature.status = null;
  creature.sleepTurns = 0;
  result.curedStatus = status;
  result.messages.push(STATUS_CURED[status](name));
}
