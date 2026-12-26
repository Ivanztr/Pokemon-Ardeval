/**
 * Revanches du post-game sur la carte : Champions de la Tournée, Léo et Orion (au jour réel), et la
 * Ligue revanche. Les règles sont dans core/world/rematch.ts et core/world/league.ts.
 */
import { getTrainer } from '../../data';
import {
  LEAGUE_REMATCH_IDS,
  leagueRunning,
  leagueWins,
  startLeagueRun,
  stopLeagueRun,
} from '../../core/world/league';
import { TOUR_COMPLETE_FLAG, TOUR_IDS, rematchDelayText, rematchReady, rematchWins } from '../../core/world/rematch';
import { rivalTrainerId } from '../../core/world/story';
import { worldFlag } from '../../state/world';
import { sayAll, type WorldHost } from './host';

/** Identifiant réel d'une revanche (Léo a une équipe par starter). */
export const rematchId = (host: WorldHost, trainer: string, rival: boolean): string =>
  rival ? rivalTrainerId(trainer, Number(host.state.flags.starter ?? 1)) : trainer;

/** Propose une revanche : une victoire par jour ou par semaine ; après une défaite, on peut réessayer. */
export async function offerRematch(host: WorldHost, id: string): Promise<void> {
  const data = getTrainer(id);
  const flags = host.state.flags;
  const period = data.period ?? 'day';
  const now = new Date(Date.now());
  if (!rematchReady(flags, id, period, now)) {
    await sayAll(host, data.after, data.name);
    await host.kit.say(rematchDelayText(period, now));
    return;
  }
  await sayAll(host, data.intro, data.name);
  const ace = Math.max(...data.team.map((m) => m.level));
  if (!(await host.kit.confirm(`Affronter ${data.name} ? (jusqu’au niveau ${ace})`))) return;
  const tourBefore = flags[TOUR_COMPLETE_FLAG] === true;
  if ((await host.fightTrainer(id, { lines: false, rematch: true })) !== 'win') return;
  await sayAll(host, data.defeat, data.name);
  if (!(TOUR_IDS as readonly string[]).includes(id)) return;
  const done = TOUR_IDS.filter((t) => rematchWins(flags, t) > 0).length;
  if (!tourBefore && flags[TOUR_COMPLETE_FLAG] === true) {
    await host.kit.say('Tournée des Champions terminée : les huit Champions d’Ardéval se sont inclinés deux fois devant vous !');
  } else if (!tourBefore) {
    await host.kit.say(`Tournée des Champions : ${done} sur ${TOUR_IDS.length}.`);
  }
}

/** Hôte de la Ligue : ouvre un défi, ou rappelle celui qui est en cours. */
export async function leagueHost(host: WorldHost, name: string): Promise<void> {
  const flags = host.state.flags;
  if (leagueRunning(flags)) {
    const next = LEAGUE_REMATCH_IDS.find((id) => !flags[worldFlag.beaten(id)]);
    const waiting = next ? getTrainer(next).name : 'le Maître';
    await host.kit.sayAs(name, `Votre défi est en cours : ${waiting} vous attend dans la Ligue.`);
    if (!(await host.kit.confirm('Abandonner ce défi ?', name))) return;
    stopLeagueRun(flags);
    host.refreshWorld();
    await host.kit.sayAs(name, 'C’est noté. Revenez quand vous serez prêt : la Ligue vous attendra.');
    return;
  }
  const wins = leagueWins(flags);
  if (wins > 0) await host.kit.sayAs(name, `Vous avez remporté la Ligue revanche ${wins === 1 ? 'une fois' : `${wins} fois`}.`);
  await host.kit.sayAs(name, 'Le Conseil 4 et le Maître s’entraînent depuis votre victoire. Cinq combats d’affilée, du niveau 70 au niveau 75. Une seule défaite, et tout est à refaire.');
  if (!(await host.kit.confirm('Lancer la Ligue revanche ?', name))) return;
  startLeagueRun(flags);
  host.refreshWorld();
  await host.kit.sayAs(name, 'Les portes sont scellées, les cinq vous attendent. Bonne chance !');
}
