/**
 * Lignes et questions du menu de l'écran titre, selon la sauvegarde trouvée.
 * Une sauvegarde illisible ne peut pas être reprise, mais elle peut être supprimée.
 */
import type { LoadResult } from '../state/save';
import { formatPlayTime } from './labels';

export type TitleAction = 'continue' | 'new' | 'delete';

export interface TitleEntry {
  action: TitleAction;
  label: string;
}

export function titleEntries(save: LoadResult | null): TitleEntry[] {
  const entries: TitleEntry[] = [{ action: 'new', label: 'Nouvelle partie' }];
  if (!save) return entries;
  if (save.ok) {
    const { player } = save.save.state;
    entries.unshift({ action: 'continue', label: `Continuer (${player.name}, ${formatPlayTime(player.playTimeMs)})` });
  }
  entries.push({ action: 'delete', label: 'Supprimer la partie' });
  return entries;
}

/** Question posée avant d'effacer : elle nomme la partie visée. */
export function deleteQuestion(save: LoadResult): string {
  if (!save.ok) return 'Supprimer la sauvegarde illisible ? Elle sera effacée pour toujours.';
  const { player } = save.save.state;
  return `Supprimer cette partie (${player.name}, ${formatPlayTime(player.playTimeMs)}) ? Elle sera effacée pour toujours.`;
}
