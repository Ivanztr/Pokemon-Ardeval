/**
 * Équipe du joueur (6 créatures au plus) : ajout, ordre, soins, K.O., marche et combats gagnés.
 * Ces fonctions modifient l'état et retournent ce que l'interface doit afficher.
 */
import { healFully, isFainted, type CreatureInstance } from '../core/creature/instance';
import { applyFriendship, STEPS_PER_FRIENDSHIP } from '../core/stats/friendship';
import { registerCaught, type GameState } from './game-state';
import { deposit, withdraw, type PcPosition } from './pc-storage';

export const PARTY_MAX = 6;

export type AddResult = { to: 'party'; index: number } | { to: 'pc'; position: PcPosition } | { to: 'none' };

/** Ajoute une créature obtenue : dans l'équipe s'il reste de la place, sinon au PC. */
export function addCreature(state: GameState, creature: CreatureInstance): AddResult {
  registerCaught(state, creature.species);
  if (state.party.length < PARTY_MAX) {
    state.party.push(creature);
    return { to: 'party', index: state.party.length - 1 };
  }
  const position = deposit(state.pc, creature);
  return position ? { to: 'pc', position } : { to: 'none' };
}

/** Échange deux créatures de l'équipe. */
export function swapParty(state: GameState, a: number, b: number): void {
  const first = state.party[a];
  const second = state.party[b];
  if (!first || !second) return;
  state.party[a] = second;
  state.party[b] = first;
}

/** Créatures encore capables de combattre. */
export function ableCreatures(state: GameState): CreatureInstance[] {
  return state.party.filter((c) => !isFainted(c));
}

export function isWipedOut(state: GameState): boolean {
  return state.party.length > 0 && ableCreatures(state).length === 0;
}

/**
 * Dépose une créature de l'équipe au PC. Refusé s'il ne resterait aucune créature
 * capable de combattre, ou si le PC est plein.
 */
export function depositFromParty(state: GameState, index: number): PcPosition | null {
  const creature = state.party[index];
  if (!creature) return null;
  const othersAble = state.party.some((c, i) => i !== index && !isFainted(c));
  if (!othersAble) return null;
  const position = deposit(state.pc, creature);
  if (!position) return null;
  state.party.splice(index, 1);
  return position;
}

/** Retire une créature du PC vers l'équipe. Refusé si l'équipe est complète. */
export function withdrawToParty(state: GameState, position: PcPosition): CreatureInstance | null {
  if (state.party.length >= PARTY_MAX) return null;
  const creature = withdraw(state.pc, position);
  if (creature) state.party.push(creature);
  return creature;
}

/**
 * Soin au Centre de Soins. Une créature qui avait besoin de soins gagne de l'Amitié
 * (pas de gain si elle était déjà en pleine forme, pour éviter les soins à répétition).
 * Retourne les uid des créatures dont l'Amitié a augmenté.
 */
export function healParty(state: GameState): number[] {
  const comforted: number[] = [];
  for (const creature of state.party) {
    if (healFully(creature)) {
      creature.friendship = applyFriendship(creature.friendship, 'heal');
      comforted.push(creature.uid);
    }
  }
  return comforted;
}

/** K.O. en combat : PV à 0, statut effacé, Amitié −1. */
export function faint(creature: CreatureInstance): void {
  creature.hp = 0;
  creature.status = null;
  creature.sleepTurns = 0;
  creature.friendship = applyFriendship(creature.friendship, 'faint');
}

/**
 * Pas du joueur sur la carte. Tous les 128 pas, chaque membre de l'équipe gagne de l'Amitié.
 * Retourne le nombre de gains d'Amitié déclenchés.
 */
export function recordSteps(state: GameState, steps: number): number {
  state.counters.steps += steps;
  state.counters.friendshipSteps += steps;
  let ticks = 0;
  while (state.counters.friendshipSteps >= STEPS_PER_FRIENDSHIP) {
    state.counters.friendshipSteps -= STEPS_PER_FRIENDSHIP;
    ticks += 1;
    for (const creature of state.party) creature.friendship = applyFriendship(creature.friendship, 'walk');
  }
  return ticks;
}

/** Combat gagné : chaque participant encore debout gagne de l'Amitié. */
export function rewardBattleFriendship(participants: readonly CreatureInstance[]): void {
  for (const creature of participants) {
    if (!isFainted(creature)) creature.friendship = applyFriendship(creature.friendship, 'battle');
  }
}
