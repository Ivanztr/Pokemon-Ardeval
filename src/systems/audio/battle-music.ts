/** Choix de la musique d'un combat, d'après l'adversaire. */
import { getCreature } from '../../data';
import type { BattleRequest } from '../../core/battle/types';

const ECLIPSE_TITLES = new Set(['Ombre', 'Admin Éclipse', 'Chef Éclipse']);

export type BattleMusic = 'battle-wild' | 'battle-trainer' | 'battle-champion' | 'battle-eclipse' | 'battle-legend' | 'battle-orion';

export function battleMusic(request: Pick<BattleRequest, 'trainer' | 'foes'>): BattleMusic {
  const { trainer, foes } = request;
  // Le thème d'Orion ne sert que pour le combat du sommet (src/data/trainers.json).
  if (trainer?.music) return trainer.music as BattleMusic;
  const legend = foes.some((f) => getCreature(f.species).rarity !== 'standard');
  if (!trainer) return legend ? 'battle-legend' : 'battle-wild';
  if (ECLIPSE_TITLES.has(trainer.title)) return 'battle-eclipse';
  if (legend) return 'battle-legend';
  return trainer.ai === 'champion' ? 'battle-champion' : 'battle-trainer';
}

/** Famille de transition : du simple volet aux éclats de prisme. */
export function battleTransition(music: BattleMusic): 'slats' | 'iris' | 'shards' {
  if (music === 'battle-wild') return 'slats';
  return music === 'battle-trainer' ? 'iris' : 'shards';
}
