/**
 * Équipe tirée d'une réserve : Orion, redescendu à la Ligue, change d'équipe à chaque revanche.
 *
 * La réserve est mélangée une fois pour toutes selon le joueur, puis on y prend `size` créatures à la
 * suite, en avançant d'autant à chaque victoire : deux équipes de suite n'ont aucun membre en commun
 * (sauf son partenaire, toujours en dernier), et une équipe ne revient qu'après toutes les autres.
 * Après une défaite, on retrouve la même équipe : on peut s'y préparer.
 */
import type { TeamPool, TrainerMemberData } from '../../data/schema';
import { Rng } from '../rng';

export function drawTeam(pool: TeamPool, wins: number, seed: number): TrainerMemberData[] {
  const rng = new Rng(seed);
  const order = [...pool.members];
  for (let i = order.length - 1; i > 0; i--) {
    const j = rng.int(0, i);
    [order[i], order[j]] = [order[j]!, order[i]!];
  }
  const start = wins * pool.size;
  const team = Array.from({ length: Math.min(pool.size, order.length) }, (_, i) => order[(start + i) % order.length]!);
  const last = pool.last[wins % Math.max(1, pool.last.length)];
  return last ? [...team, last] : team;
}
