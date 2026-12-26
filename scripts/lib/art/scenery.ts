/** Outils de paysage, communs à l'écran titre et aux décors de combat : dégradés tramés, crêtes, contours. */
import { hash } from './canvas';

export type Point = readonly [number, number];
export type Bands = ReadonlyArray<readonly [number, string]>;

/** Pixels à l'intérieur d'un contour (règle pair-impair : un second contour perce un trou). */
export function insidePolygons(x: number, y: number, polygons: ReadonlyArray<readonly Point[]>): boolean {
  let inside = false;
  for (const points of polygons) {
    for (let i = 0, j = points.length - 1; i < points.length; j = i++) {
      const [xi, yi] = points[i]!;
      const [xj, yj] = points[j]!;
      if (yi > y !== yj > y && x < ((xj - xi) * (y - yi)) / (yj - yi) + xi) inside = !inside;
    }
  }
  return inside;
}

/** Couleur d'une suite de bandes, avec une trame de trois lignes à chaque passage. */
export function banded(bands: Bands, x: number, y: number): string {
  let i = 0;
  while (i + 1 < bands.length && y >= bands[i + 1]![0]) i++;
  const next = bands[i + 1];
  if (next) {
    const left = next[0] - y;
    if ((left === 1 && (x + y) % 2 === 0) || (left === 2 && x % 4 === (y % 2) * 2) || (left === 3 && x % 8 === 4 * (y % 2))) return next[1];
  }
  return bands[i]![1];
}

/** Ligne de crête : hauteur interpolée entre des sommets, avec un léger grain. */
export function ridge(points: readonly Point[], x: number, seed: number, rough: number): number {
  let i = 0;
  while (i + 2 < points.length && x >= points[i + 1]![0]) i++;
  const [x0, y0] = points[i]!;
  const [x1, y1] = points[i + 1]!;
  return Math.round(y0 + ((y1 - y0) * (x - x0)) / (x1 - x0) + (hash(Math.floor(x / 2), seed) - 0.5) * rough);
}
