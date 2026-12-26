/**
 * Tous les dresseurs : routes et donjons (nouveaux), arènes et Ligue (tableur pour les équipes
 * des boss), histoire (phase 7), post-game. Les répliques de data-src/dialogues/trainers.json remplacent
 * celles écrites dans les fichiers TypeScript.
 */
import type { TrainerData } from '../../../src/data/schema';
import TRAINER_LINES from '../../dialogues/trainers.json';
import { GYM_TRAINERS, LEAGUE_TRAINERS } from './gyms';
import { POSTGAME_TRAINERS, TOUR_OF } from './postgame';
import { ROUTE_TRAINERS } from './routes';
import { STORY_TRAINERS } from './story';

interface Lines {
  intro?: string[];
  defeat?: string[];
  after?: string[];
}

const LINES = TRAINER_LINES as unknown as Record<string, Lines | string>;

/** Clé de répliques d'un dresseur : les variantes de Léo (« leo-3-s4 ») partagent « leo-3 ». */
export const linesKey = (id: string): string => id.replace(/^(leo-\d+)-s\d+$/, '$1');

function withLines(t: TrainerData): TrainerData {
  const lines = LINES[linesKey(t.id)];
  if (!lines || typeof lines === 'string') return t;
  return { ...t, intro: lines.intro ?? t.intro, defeat: lines.defeat ?? t.defeat, after: lines.after ?? t.after };
}

/** Champion d'Arène : relié à son combat de la Tournée. */
const withRematch = (t: TrainerData): TrainerData => (TOUR_OF[t.id] ? { ...t, rematch: TOUR_OF[t.id] } : t);

export const TRAINERS_SRC: TrainerData[] = [...ROUTE_TRAINERS, ...GYM_TRAINERS, ...LEAGUE_TRAINERS, ...STORY_TRAINERS, ...POSTGAME_TRAINERS].map(withLines).map(withRematch);

/** Clés du fichier de répliques qui ne correspondent à aucun dresseur (vérifié à la génération). */
export function unknownLineKeys(): string[] {
  const keys = new Set(TRAINERS_SRC.map((t) => linesKey(t.id)));
  return Object.keys(LINES).filter((k) => !k.startsWith('_') && !keys.has(k));
}
