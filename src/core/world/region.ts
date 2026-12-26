/**
 * Carte de la région : où se trouve le joueur, et déplacement du curseur d'un lieu à l'autre.
 */
import type { RegionData, RegionSpot } from '../../data/schema';
import { DELTA, type Dir } from './geometry';

/** Lieu d'une carte du jeu ; pour un intérieur générique (Centre, Boutique), celui d'où l'on vient. */
export function spotOfMap(region: RegionData, map: string, returnTo: string | null = null): string | null {
  return region.mapSpot[map] ?? (returnTo ? (region.mapSpot[returnTo] ?? null) : null);
}

/**
 * Lieu suivant dans une direction : le plus proche, en préférant ceux qui sont dans l'axe.
 * null s'il n'y a rien de ce côté.
 */
export function nextSpot(spots: readonly RegionSpot[], from: RegionSpot, dir: Dir): RegionSpot | null {
  const { dx, dy } = DELTA[dir];
  let best: RegionSpot | null = null;
  let bestScore = Infinity;
  for (const s of spots) {
    if (s.id === from.id) continue;
    const vx = s.x - from.x;
    const vy = s.y - from.y;
    const along = vx * dx + vy * dy;
    const across = Math.abs(vx * dy) + Math.abs(vy * dx);
    // Dans un cône de 60° autour de la direction, sinon ce n'est pas « de ce côté ».
    if (along <= 0 || across > along * 1.75) continue;
    const score = along + across * 1.5;
    if (score < bestScore) {
      best = s;
      bestScore = score;
    }
  }
  return best;
}
