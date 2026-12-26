/**
 * État complet d'une partie : tout ce qui est sauvegardé.
 * Il ne contient que des identifiants vers les données de jeu (src/data), jamais de copie.
 */
import type { CreatureInstance } from '../core/creature/instance';
import { Rng } from '../core/rng';
import type { Dir } from '../core/world/geometry';
import { createPcStorage, type PcStorage } from './pc-storage';
import { createWorldState, type WorldState } from './world';

export type Facing = Dir;
export type TextSpeed = 'slow' | 'normal' | 'fast';
export type AnimationSpeed = 'slow' | 'normal' | 'fast' | 'off';

/** Volume : 0 (muet) à 10. */
export const VOLUME_MAX = 10;

export interface GameOptions {
  textSpeed: TextSpeed;
  /** Combats, captures et évolutions ; « off » : les effets passent d'un coup. */
  animationSpeed: AnimationSpeed;
  music: number;
  sfx: number;
}

export function defaultOptions(): GameOptions {
  return { textSpeed: 'normal', animationSpeed: 'normal', music: 6, sfx: 8 };
}

export interface GameState {
  player: {
    name: string;
    /** Numéro de dresseur (5 chiffres), affiché sur la carte dresseur. */
    trainerId: number;
    money: number;
    /** Badges obtenus (1 à 8, puis 9 pour le Badge Zénith). */
    badges: number[];
    playTimeMs: number;
  };
  party: CreatureInstance[];
  pc: PcStorage;
  /** Sac : identifiant d'objet → quantité (organisé en poches en phase 5). */
  bag: Record<string, number>;
  codex: { seen: number[]; caught: number[] };
  /** Drapeaux : objets ramassés, dresseurs battus, cadeaux (phase 6), histoire (phase 7). */
  flags: Record<string, boolean | number | string>;
  /** Position sur la carte (phase 6) ; null tant que le joueur n'est pas entré dans le monde. */
  location: { map: string; x: number; y: number; facing: Facing } | null;
  /** Monde : mode de déplacement, Centre de Soins, Envol, pension, Safari (phase 6). */
  world: WorldState;
  counters: {
    steps: number;
    /** Pas accumulés vers le prochain gain d'Amitié en marchant. */
    friendshipSteps: number;
    nextUid: number;
  };
  options: GameOptions;
  /** État du générateur aléatoire, pour reprendre la même suite de tirages. */
  rngState: number;
}

export const STARTING_MONEY = 3000;

export function createNewGame(playerName: string, rng: Rng = Rng.fromTime()): GameState {
  return {
    player: {
      name: playerName,
      trainerId: rng.int(10000, 99999),
      money: STARTING_MONEY,
      badges: [],
      playTimeMs: 0,
    },
    party: [],
    pc: createPcStorage(),
    bag: {},
    codex: { seen: [], caught: [] },
    flags: {},
    location: null,
    world: createWorldState(),
    counters: { steps: 0, friendshipSteps: 0, nextUid: 1 },
    options: defaultOptions(),
    rngState: rng.getState(),
  };
}

/** Réserve un identifiant unique pour une nouvelle créature. */
export function takeUid(state: GameState): number {
  const uid = state.counters.nextUid;
  state.counters.nextUid += 1;
  return uid;
}

/** Générateur lié à l'état : appelez `commitRng` après usage pour mémoriser les tirages. */
export function rngFor(state: GameState): Rng {
  return new Rng(state.rngState);
}

export function commitRng(state: GameState, rng: Rng): void {
  state.rngState = rng.getState();
}

function insertSorted(list: number[], value: number): void {
  if (list.includes(value)) return;
  list.push(value);
  list.sort((a, b) => a - b);
}

export function registerSeen(state: GameState, species: number): void {
  insertSorted(state.codex.seen, species);
}

export function registerCaught(state: GameState, species: number): void {
  insertSorted(state.codex.seen, species);
  insertSorted(state.codex.caught, species);
}
