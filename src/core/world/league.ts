/**
 * Ligue revanche (post-game) : le Conseil 4 puis Valérian, avec des équipes de niveau 70 à 75.
 *
 * L'hôte de la Ligue, au Plateau Aurore, ouvre un défi (« league:run »). Tant qu'il dure, les salles
 * montrent les membres prêts pour la revanche et leurs portes se referment. Une défaite met fin au
 * défi : il faut tout reprendre. Une victoire contre Valérian le termine aussi, et compte (« league:won »).
 * Règles nouvelles (signalées) : pas de limite par jour ; on peut se soigner avec ses objets entre
 * deux salles ; quitter la Ligue ne met pas fin au défi.
 */
import type { Flags } from './rematch';

export const LEAGUE_RUN_FLAG = 'league:run';
export const LEAGUE_WON_FLAG = 'league:won';

/** Les cinq combats de la revanche, dans l'ordre des salles. */
export const LEAGUE_REMATCH_IDS = ['ligue2-vipera', 'ligue2-bastien', 'ligue2-octavia', 'ligue2-azur', 'ligue2-valerian'] as const;

const beaten = (id: string): string => `beat:${id}`;

export const leagueRunning = (flags: Readonly<Flags>): boolean => flags[LEAGUE_RUN_FLAG] === true;

export function leagueWins(flags: Readonly<Flags>): number {
  const wins = flags[LEAGUE_WON_FLAG];
  return typeof wins === 'number' ? wins : 0;
}

export function startLeagueRun(flags: Flags): void {
  for (const id of LEAGUE_REMATCH_IDS) delete flags[beaten(id)];
  flags[LEAGUE_RUN_FLAG] = true;
}

export function stopLeagueRun(flags: Flags): void {
  delete flags[LEAGUE_RUN_FLAG];
}

/** Après un combat : « over » si le défi s'arrête là, « won » s'il est gagné. */
export function recordLeagueFight(flags: Flags, trainerId: string, won: boolean): 'none' | 'continue' | 'over' | 'won' {
  if (!leagueRunning(flags) || !(LEAGUE_REMATCH_IDS as readonly string[]).includes(trainerId)) return 'none';
  if (!won) {
    stopLeagueRun(flags);
    return 'over';
  }
  if (trainerId !== LEAGUE_REMATCH_IDS[LEAGUE_REMATCH_IDS.length - 1]) return 'continue';
  stopLeagueRun(flags);
  flags[LEAGUE_WON_FLAG] = leagueWins(flags) + 1;
  return 'won';
}
