/**
 * Revanches du post-game, au jour réel : Tournée des Champions (une victoire par jour et par Champion),
 * Léo et Orion (une victoire par semaine). La Ligue revanche, elle, se rejoue sans attendre (league.ts).
 *
 * Tout tient dans les drapeaux de la partie : la sauvegarde ne change pas de format.
 *  - « rematch:<id> » : jour (2026-12-25) ou semaine (2026-W52) de la dernière victoire ;
 *  - « wins:<id> »    : nombre de victoires.
 * Règle nouvelle (signalée) : seule une victoire consomme le jour ou la semaine ; après une défaite,
 * on peut retenter sa chance tout de suite. La semaine commence le lundi. Les dates sont locales.
 */
export type RematchPeriod = 'day' | 'week';

export type Flags = Record<string, boolean | number | string>;

export const rematchFlag = {
  last: (id: string) => `rematch:${id}`,
  wins: (id: string) => `wins:${id}`,
} as const;

/** Ouvre le sentier du Mont Zénith, avec la Ligue revanche : posé à la 8e victoire de la Tournée. */
export const TOUR_COMPLETE_FLAG = 'tour:complete';
/** Orion vaincu : Badge Zénith, titre, portrait dévoilé, sommet ensoleillé. */
export const LEGEND_FLAG = 'legend';
export const LEGEND_TITLE = 'Légende d’Ardéval';
/** La Route 24 est ouverte. */
export const ORION_OPEN_FLAG = 'orion_open';

/** Les huit combats de la Tournée des Champions, dans l'ordre des arènes. */
export const TOUR_IDS = ['tour-gaspard', 'tour-mila', 'tour-nerea', 'tour-ivan-ohm', 'tour-samira', 'tour-ignace', 'tour-hilda', 'tour-elio'] as const;

/** Maître de la Tour Aurore (src/data/trainers.json). */
export const TOWER_MASTER_ID = 'maitre-tour';

const pad = (n: number): string => String(n).padStart(2, '0');

export function dayKey(date: Date): string {
  return `${date.getFullYear()}-${pad(date.getMonth() + 1)}-${pad(date.getDate())}`;
}

/** Semaine ISO : du lundi au dimanche, l'année est celle du jeudi. */
export function weekKey(date: Date): string {
  const thursday = new Date(date.getFullYear(), date.getMonth(), date.getDate());
  thursday.setDate(thursday.getDate() + 3 - ((thursday.getDay() + 6) % 7));
  const firstThursday = new Date(thursday.getFullYear(), 0, 4);
  firstThursday.setDate(firstThursday.getDate() + 3 - ((firstThursday.getDay() + 6) % 7));
  const week = 1 + Math.round((thursday.getTime() - firstThursday.getTime()) / (7 * 86_400_000));
  return `${thursday.getFullYear()}-W${pad(week)}`;
}

export const periodKey = (period: RematchPeriod, date: Date): string => (period === 'day' ? dayKey(date) : weekKey(date));

/** La revanche est-elle possible maintenant ? */
export function rematchReady(flags: Readonly<Flags>, id: string, period: RematchPeriod, now: Date): boolean {
  return flags[rematchFlag.last(id)] !== periodKey(period, now);
}

export function rematchWins(flags: Readonly<Flags>, id: string): number {
  const wins = flags[rematchFlag.wins(id)];
  return typeof wins === 'number' ? wins : 0;
}

/** Jours avant la prochaine revanche (1 : demain ; une revanche hebdomadaire revient le lundi). */
export function daysUntilRematch(period: RematchPeriod, now: Date): number {
  return period === 'day' ? 1 : 7 - ((now.getDay() + 6) % 7);
}

/** « Revanche possible demain. », « … dans 3 jours. » */
export function rematchDelayText(period: RematchPeriod, now: Date): string {
  const days = daysUntilRematch(period, now);
  return days <= 1 ? 'Revanche possible dès demain.' : `Revanche possible dans ${days} jours.`;
}

/** Victoire : la période est consommée, et la Tournée est complète après les huit Champions. */
export function recordRematchWin(flags: Flags, id: string, period: RematchPeriod, now: Date): void {
  flags[rematchFlag.last(id)] = periodKey(period, now);
  flags[rematchFlag.wins(id)] = rematchWins(flags, id) + 1;
  if (TOUR_IDS.every((t) => rematchWins(flags, t) > 0)) flags[TOUR_COMPLETE_FLAG] = true;
}
