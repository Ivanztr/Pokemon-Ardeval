/**
 * Partie en cours : l'état de jeu, son générateur aléatoire et l'accès à la sauvegarde.
 * Les écrans passent par `currentSession()` au lieu de se transmettre l'état.
 */
import { Rng } from '../core/rng';
import { createNewGame, takeUid, type AnimationSpeed, type GameState, type TextSpeed } from './game-state';
import { browserStorage, deleteSave, hasSave, readSave, writeSave, type LoadResult, type StorageLike } from './save';

/** Nom proposé par défaut (la scène d'ouverture le fait saisir : dialogues/act1.json, « a1-intro »). */
export const DEFAULT_PLAYER_NAME = 'Joueur';

const TEXT_DELAY_MS: Record<TextSpeed, number> = { slow: 45, normal: 22, fast: 6 };

/** Facteur de vitesse des animations de combat, de capture et d'évolution. */
export const ANIMATION_RATE: Record<AnimationSpeed, number> = { slow: 0.6, normal: 1, fast: 2, off: 25 };

export class GameSession {
  readonly rng: Rng;
  /** Réglages du mode debug ; jamais sauvegardés. */
  readonly debug = { wildEncounters: true, autoWin: false };

  constructor(
    readonly state: GameState,
    private readonly storage: StorageLike | null,
  ) {
    this.rng = new Rng(state.rngState);
  }

  /** Identifiant unique pour une nouvelle créature. */
  uid(): number {
    return takeUid(this.state);
  }

  get canSave(): boolean {
    return this.storage !== null;
  }

  /** Écrit la sauvegarde. Retourne faux si le stockage du navigateur est indisponible. */
  save(): boolean {
    if (!this.storage) return false;
    this.state.rngState = this.rng.getState();
    writeSave(this.storage, this.state);
    return true;
  }

  /** Délai entre deux lettres des boîtes de dialogue. */
  textDelay(): number {
    return TEXT_DELAY_MS[this.state.options.textSpeed];
  }

  /** Vitesse des animations (1 : normale). */
  animationRate(): number {
    return ANIMATION_RATE[this.state.options.animationSpeed];
  }
}

let current: GameSession | null = null;

export function currentSession(): GameSession {
  if (!current) throw new Error('Aucune partie en cours');
  return current;
}

export function hasSession(): boolean {
  return current !== null;
}

export function startNewSession(playerName: string = DEFAULT_PLAYER_NAME): GameSession {
  current = new GameSession(createNewGame(playerName), browserStorage());
  return current;
}

export function startSessionFrom(state: GameState): GameSession {
  current = new GameSession(state, browserStorage());
  return current;
}

/** Lit la sauvegarde sans démarrer la partie (écran titre). null s'il n'y en a pas. */
export function peekSave(): LoadResult | null {
  const storage = browserStorage();
  if (!storage || !hasSave(storage)) return null;
  return readSave(storage);
}

/** Efface la sauvegarde du navigateur (écran titre). Retourne faux si elle est toujours là. */
export function removeSave(): boolean {
  const storage = browserStorage();
  if (!storage) return false;
  deleteSave(storage);
  return !hasSave(storage);
}

/** Délai d'affichage par défaut, hors partie (écran titre). */
export const DEFAULT_TEXT_DELAY = TEXT_DELAY_MS.normal;
