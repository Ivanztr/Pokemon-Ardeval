/**
 * Directions et cases de la grille (une case = une tuile de 16 px).
 */
export type Dir = 'up' | 'down' | 'left' | 'right';

export const DIRS: readonly Dir[] = ['up', 'down', 'left', 'right'];

export const DELTA: Record<Dir, { dx: number; dy: number }> = {
  up: { dx: 0, dy: -1 },
  down: { dx: 0, dy: 1 },
  left: { dx: -1, dy: 0 },
  right: { dx: 1, dy: 0 },
};

export const OPPOSITE: Record<Dir, Dir> = { up: 'down', down: 'up', left: 'right', right: 'left' };

export interface Point {
  x: number;
  y: number;
}

export function step(p: Point, dir: Dir, n = 1): Point {
  return { x: p.x + DELTA[dir].dx * n, y: p.y + DELTA[dir].dy * n };
}

export function samePoint(a: Point, b: Point): boolean {
  return a.x === b.x && a.y === b.y;
}

/** Direction pour aller de a vers b, si elles sont alignées (sinon null). */
export function dirTowards(a: Point, b: Point): Dir | null {
  if (a.x === b.x && a.y !== b.y) return b.y < a.y ? 'up' : 'down';
  if (a.y === b.y && a.x !== b.x) return b.x < a.x ? 'left' : 'right';
  return null;
}

export function isDir(value: unknown): value is Dir {
  return value === 'up' || value === 'down' || value === 'left' || value === 'right';
}
