/** Ce que l'écran de debug offre à ses menus. */
import type { CreatureInstance } from '../../core/creature/instance';
import type { Weather } from '../../data/schema';
import type { GameState } from '../../state/game-state';
import type { GameSession } from '../../state/session';
import type { UiKit } from '../../ui/kit';

export interface DebugHost {
  readonly session: GameSession;
  readonly state: GameState;
  readonly kit: UiKit;
  /** Météo imposée aux combats lancés d'ici. */
  weather: Weather | null;
  /** La position a changé : la carte y mènera le joueur. */
  moved: boolean;
  /** Premier Pokémon capable de se battre (celui qui est sélectionné passe devant). */
  leader(): CreatureInstance;
  /** Lance un écran par-dessus celui-ci et attend sa fermeture. */
  overlay<T>(key: string, payload: (onDone: () => void) => T): Promise<void>;
  /** Carte Tiled du cache, ou undefined. */
  tiledMap(id: string): unknown;
}
