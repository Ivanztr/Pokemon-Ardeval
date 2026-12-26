/** Vérifie les thèmes musicaux : notation correcte, et un thème pour chaque biome utilisé. */
import { THEMES } from '../../../data-src/audio/themes';
import type { MusicTheme } from '../../../src/data/schema';
import { checkTheme } from '../../../src/systems/audio/arrange';

/** Thèmes que le jeu appelle par leur nom, en plus des biomes. */
const REQUIRED = ['title', 'battle-wild', 'battle-trainer', 'battle-champion', 'battle-eclipse', 'battle-legend', 'battle-orion', 'victory', 'evolution'];

export function buildMusic(biomes: readonly string[], errors: string[]): readonly MusicTheme[] {
  const ids = new Set<string>();
  for (const theme of THEMES) {
    if (ids.has(theme.id)) errors.push(`Musique ${theme.id} définie deux fois`);
    ids.add(theme.id);
    for (const e of checkTheme(theme)) errors.push(`Musique ${theme.id} : ${e}`);
  }
  for (const id of [...REQUIRED, ...biomes]) if (!ids.has(id)) errors.push(`Musique ${id} manquante`);
  return THEMES;
}
