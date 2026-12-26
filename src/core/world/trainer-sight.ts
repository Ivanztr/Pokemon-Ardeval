/**
 * Ligne de vue des dresseurs : un dresseur regarde droit devant lui, sur `sight` cases.
 * Il repère le joueur s'il est sur cette ligne et qu'aucun obstacle ne les sépare ;
 * il s'avance alors jusqu'à la case voisine du joueur.
 */
import { DELTA, type Dir, type Point } from './geometry';

export interface Watcher extends Point {
  facing: Dir;
  sight: number;
}

/**
 * Distance (en cases) du joueur vu par le dresseur, ou null s'il ne le voit pas.
 * `blocked(x, y)` : obstacle qui coupe la vue (mur, arbre, PNJ…), hors joueur.
 */
export function spotDistance(watcher: Watcher, player: Point, blocked: (x: number, y: number) => boolean): number | null {
  const { dx, dy } = DELTA[watcher.facing];
  for (let n = 1; n <= watcher.sight; n++) {
    const x = watcher.x + dx * n;
    const y = watcher.y + dy * n;
    if (x === player.x && y === player.y) return n;
    if (blocked(x, y)) return null;
  }
  return null;
}

/** Cases que le dresseur parcourt pour venir au contact (sans la case du joueur). */
export function approachPath(watcher: Watcher, distance: number): Point[] {
  const { dx, dy } = DELTA[watcher.facing];
  const path: Point[] = [];
  for (let n = 1; n < distance; n++) path.push({ x: watcher.x + dx * n, y: watcher.y + dy * n });
  return path;
}
