/**
 * Ce que la scène de la carte offre à ses modules (interactions, scripts de PNJ, menu Start).
 * Les modules ne connaissent que cette interface, pas la classe de la scène.
 */
import type { BattleRequest, BattleResult } from '../../core/battle/types';
import type { ConditionState } from '../../core/world/conditions';
import type { Dir } from '../../core/world/geometry';
import type { WorldMapData } from '../../core/world/map-model';
import type { TravelMode } from '../../core/world/movement';
import type { GameState } from '../../state/game-state';
import type { GameSession } from '../../state/session';
import type { MapPoint } from '../../state/world';
import type { UiKit } from '../../ui/kit';
import type { Actor } from './actor';
import type { BaseScene } from '../base-scene';
import type { BiomeEffects } from './effects';
import type { MapObjects, PlacedObject } from './map-objects';
import type { StoryRunner } from './story-runner';
import type { PuzzleRoom } from './puzzle-room';
import type { WorldView } from './world-view';

export interface WorldHost {
  /** La scène de la carte (Phaser réserve déjà `scene` au gestionnaire d'écrans). */
  readonly owner: BaseScene;
  readonly kit: UiKit;
  readonly session: GameSession;
  readonly state: GameState;
  readonly view: WorldView;
  readonly objects: MapObjects;
  readonly player: Actor;
  readonly effects: BiomeEffects;
  /** Carte en cours (copie modifiable : arbustes coupés, rochers poussés). */
  readonly map: WorldMapData;
  /** Poussée activée sur cette carte (jusqu'à la sortie). */
  strengthOn: boolean;

  conditionState(): ConditionState;
  /** Recalcule ce qui dépend des drapeaux, du sac et des badges (objets visibles, apparence). */
  refreshWorld(): void;
  setMode(mode: TravelMode): void;
  /** Change de carte avec un fondu (Envol, téléphérique, Labo…). */
  teleport(target: MapPoint, facing: Dir): Promise<void>;
  /** Lance un combat ; une défaite ramène au Centre de Soins (ou au refuge). */
  battle(request: BattleRequest, place?: string): Promise<BattleResult>;
  wildBattle(species: number, level: number): Promise<BattleResult>;
  trainerFight(placed: PlacedObject, spotted: boolean): Promise<void>;
  /**
   * Combat contre un dresseur par son identifiant (scènes d'histoire) ; « skip » s'il est déjà battu.
   * « lines » : dire son intro et sa défaite. « rematch » : revanche du post-game (même s'il est déjà battu).
   */
  fightTrainer(id: string, options: { lines: boolean; friendly?: boolean; rematch?: boolean }): Promise<'win' | 'lose' | 'skip'>;
  /** Scènes d'histoire (phase 7). */
  readonly story: StoryRunner;
  /** Énigmes d'arène (phase 7). */
  readonly puzzles: PuzzleRoom;
  /** Lance un écran par-dessus la carte et attend sa fermeture. */
  overlay<T>(key: string, payload: (onDone: () => void) => T): Promise<void>;
  /** Mémorise la position du joueur dans l'état de jeu. */
  saveLocation(): void;
  /** Case devant le joueur. */
  ahead(): { x: number; y: number };
  /** Lueur : l'obscurité de la carte recule jusqu'à la sortie. */
  lightUp(): void;
  wait(ms: number): Promise<void>;
  endSafari(message: string): Promise<void>;
}

/** Fait dire une suite de répliques. */
export async function sayAll(host: WorldHost, lines: readonly string[], name = '', portrait?: string): Promise<void> {
  for (const line of lines) await host.kit.sayAs(name, line, portrait);
}

export function facingTowardsPlayer(playerFacing: Dir): Dir {
  const opposite: Record<Dir, Dir> = { up: 'down', down: 'up', left: 'right', right: 'left' };
  return opposite[playerFacing];
}
