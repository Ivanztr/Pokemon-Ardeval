/**
 * Pinceaux des décors de combat : ciels, reliefs, forêts et bâtiments lointains.
 * Une gamme (`Ramp`) va toujours du plus sombre au plus clair, avec les couleurs de la palette commune.
 */
import { PAL } from '../../../../data-src/palette';
import type { BiomeTheme, Ramp } from '../../../../data-src/world/biomes';
import { Canvas, ellipse, hash, rect, type Surface } from '../canvas';
import { banded, ridge, type Bands, type Point } from '../scenery';
import { stampTree } from '../trees';

const { ink: K } = PAL;

/** Image en cours : un plan par toile, le biome et la ligne d'horizon. */
export interface Scene {
  sky: Canvas;
  clouds: Canvas;
  far: Canvas;
  ground: Canvas;
  water: Canvas;
  th: BiomeTheme;
}

export const at = (ramp: Ramp, i: number): string => ramp[Math.max(0, Math.min(ramp.length - 1, i))]!;

export function sky(c: Canvas, bands: Bands): void {
  for (let y = 0; y < c.height; y++) for (let x = 0; x < c.width; x++) c.px(x, y, banded(bands, x, y));
}

/** Soleil ou lune : halos concentriques, du plus large au disque. */
export function orb(c: Canvas, x: number, y: number, rings: ReadonlyArray<readonly [number, string]>): void {
  for (const [r, color] of rings) ellipse(c, x, y, r, r, color);
}

export function stars(c: Canvas, n: number, maxY: number, seed: number, colors: Ramp): void {
  for (let i = 0; i < n; i++) {
    const x = Math.floor(hash(i, 1, seed) * c.width);
    const y = Math.floor(hash(i, 2, seed) * maxY);
    const color = at(colors, Math.floor(hash(i, 3, seed) * colors.length));
    c.px(x, y, color);
    if (hash(i, 4, seed) > 0.88) for (const [dx, dy] of [[1, 0], [-1, 0], [0, 1], [0, -1]] as const) c.px(x + dx, y + dy, at(colors, 0));
  }
}

/** Cumulus à base plate ; il se referme sur les bords de l'image, pour dériver sans raccord. */
export function cumulus(c: Canvas, x: number, y: number, w: number, h: number, ramp: Ramp, seed: number): void {
  const count = Math.max(3, Math.round(w / 9));
  const bumps = Array.from({ length: count }, (_, i) => {
    const t = (i + 0.5) / count;
    return { x: t * w, r: (0.45 + Math.sin(t * Math.PI) * 0.55) * h * (0.75 + hash(i, seed) * 0.35) };
  });
  const top = (i: number) => Math.max(0, ...bumps.map((b) => (Math.abs(i - b.x) < b.r * 1.25 ? Math.sqrt(1 - ((i - b.x) / (b.r * 1.25)) ** 2) * b.r : 0)));
  for (let i = 0; i < w; i++) {
    const t = Math.round(top(i));
    for (let j = 0; j < t; j++) {
      const depth = j / Math.max(1, t);
      const wave = Math.sin((i + seed) * 0.5) * 0.12;
      const color = j === 0 || depth < 0.3 + wave ? at(ramp, 9) : depth < 0.72 + wave ? at(ramp, 1) : at(ramp, 0);
      c.px((((x + i) % c.width) + c.width) % c.width, y - t + j, color);
    }
  }
}

/** Relief continu : liseré éclairé, corps, puis brume vers le bas. */
export function hills(c: Canvas, line: readonly Point[], ramp: Ramp, seed: number, options: { rough?: number; to?: number; grain?: number } = {}): void {
  const to = options.to ?? c.height;
  for (let x = 0; x < c.width; x++) {
    const top = ridge(line, x, seed, options.rough ?? 1);
    const rising = ridge(line, x + 3, seed, 0) < ridge(line, x - 3, seed, 0);
    for (let y = top; y < to; y++) {
      const d = y - top;
      const speck = hash(x >> 1, y, seed + 9) < (options.grain ?? 0.08);
      let i = d < 1 ? 3 : d < 3 && rising ? 2 : 1;
      if (speck) i = Math.max(0, i - 1);
      c.px(x, y, at(ramp, i));
    }
  }
}

/** Sommet isolé : versant éclairé à gauche, ombre à droite, neige déchiquetée si `snow` > 0 (hauteur). */
export function peak(c: Canvas, px: number, py: number, to: number, spread: number, ramp: Ramp, snow: number, seed: number): void {
  for (let y = py; y < to; y++) {
    const d = y - py;
    const left = Math.round(px - d * spread - hash(y, 1, seed) * 2.2);
    const right = Math.round(px + 1 + d * spread * 1.12 + hash(y, 2, seed) * 2.2);
    const spine = Math.round(px + d * 0.12 + Math.sin(d * 0.5 + seed) * 2 + hash(y, 5, seed) * 1.6);
    for (let x = left; x <= right; x++) {
      const light = x < spine;
      const white = snow > 0 && d < snow + Math.sin(x * 0.55 + seed) * 3 + hash(x, 7, seed) * 4;
      const gully = hash(Math.floor((x - d * (light ? -0.8 : 0.9)) / 3), Math.floor(d / 7), 11 + seed) > 0.72;
      let color: string = white ? (light ? K[7] : PAL.stone[4]) : at(ramp, light ? 2 : 1);
      if (gully) color = white ? (light ? PAL.stone[4] : PAL.stone[3]) : at(ramp, light ? 1 : 0);
      if (x === left) color = at(ramp, 3);
      if (x === right) color = at(ramp, 0);
      c.px(x, y, color);
    }
  }
}

/** Forêt lointaine : cimes serrées, pointues ou rondes. */
export function woods(c: Canvas, line: readonly Point[], ramp: Ramp, seed: number, kind: 'fir' | 'round', to: number): void {
  const step = kind === 'fir' ? 6 : 9;
  for (let x = 0; x < c.width; x++) {
    const k = Math.floor((x + seed) / step);
    const u = (x + seed) % step;
    const base = ridge(line, k * step, seed, 0) + Math.round(hash(k, seed) * 3);
    const tip = kind === 'fir' ? Math.abs(u - 2.5) * 1.6 : 4 - Math.sqrt(Math.max(0, 20 - (u - 4) ** 2));
    const top = Math.round(base + tip);
    for (let y = top; y < to; y++) {
      const d = y - top;
      const i = d < 1 ? 3 : d < 3 && u < step / 2 ? 2 : hash(x, y >> 1, seed) < 0.18 ? 0 : 1;
      c.px(x, y, at(ramp, i));
    }
  }
}

/** Range d'arbres du biome, de l'arrière vers l'avant ; `y` : pied des troncs. */
export function trees(c: Canvas, th: BiomeTheme, spots: ReadonlyArray<readonly [x: number, y: number]>): void {
  [...spots]
    .sort((a, b) => a[1] - b[1])
    .forEach(([x, y], i) => {
      for (let q = -7; q <= 7; q++) for (let r = -1; r <= 1; r++) if ((q / 7) ** 2 + r * r * 0.7 <= 1) c.shade(x + q + 1, y + r);
      stampTree(c, x - 8, y - 15, th, i);
    });
}

/** Le même dessin, tout d'une teinte : silhouette lointaine. */
export function tinted(s: Surface, map: (color: string) => string): Surface {
  return { px: (x, y, color) => s.px(x, y, map(color)) };
}

/** Alignement irrégulier de positions, pour les arbres et les rochers. */
export function scatter(n: number, x0: number, x1: number, y0: number, y1: number, seed: number): Array<readonly [number, number]> {
  const step = (x1 - x0) / n;
  return Array.from({ length: n }, (_, i) => [Math.round(x0 + (i + hash(i, seed) * 0.8) * step), Math.round(y0 + hash(i, seed + 1) * (y1 - y0))] as const);
}

/** Rocher posé au sol : volume taillé, éclairé en haut à gauche. */
export function boulder(c: Canvas, x: number, y: number, w: number, h: number, ramp: Ramp, seed: number, snow = false): void {
  for (let i = -1; i <= w + 1; i++) c.shade(x + i, y);
  for (let i = 0; i < w; i++) {
    const t = (i + 0.5) / w;
    const top = Math.round(h * Math.sin(Math.PI * Math.min(1, t * 1.05 + 0.02)) ** 0.6 - hash(i >> 1, seed) * 1.6);
    for (let j = 0; j < top; j++) {
      const edge = j === top - 1 || i === 0 || i === w - 1 || j === 0;
      const v = (j / h) * 0.9 - t * 0.9 + 0.55 + (hash((i + j) >> 2, seed + j) - 0.5) * 0.3;
      let color = edge ? at(ramp, 0) : at(ramp, v > 0.75 ? 4 : v > 0.42 ? 3 : v > 0.1 ? 2 : 1);
      if (snow && !edge && j > h * 0.55) color = v > 0.3 ? K[7] : PAL.stone[4];
      c.px(x + i, y - j, color);
    }
  }
}

/** Colonne antique ou de marbre, cannelée ; `broken` : fût brisé. */
export function column(c: Canvas, x: number, top: number, bottom: number, w: number, ramp: Ramp, broken = false): void {
  const half = Math.floor(w / 2);
  for (let j = top; j < bottom; j++) {
    for (let i = -half; i <= half; i++) {
      if (broken && j < top + 5 && hash(i, 3, x) * 6 > j - top) continue;
      const t = (i + half) / (half * 2);
      const groove = (i + half) % 3 === 2;
      c.px(x + i, j, Math.abs(i) === half ? at(ramp, 0) : at(ramp, (t < 0.35 ? 4 : t < 0.65 ? 3 : 2) - (groove ? 1 : 0)));
    }
  }
  const cap = (y: number, extra: number) => {
    rect(c, x - half - extra, y, half * 2 + 1 + extra * 2, 4, at(ramp, 0));
    rect(c, x - half - extra + 1, y + 1, half * 2 - 1 + extra * 2, 2, at(ramp, 3));
    rect(c, x - half - extra + 1, y + 1, half * 2 - 1 + extra * 2, 1, at(ramp, 4));
  };
  if (!broken) cap(top, 2);
  cap(bottom - 4, 2);
}

/** Immeubles : fenêtres allumées, toits plats, antennes. */
export function towers(c: Canvas, to: number, ramp: Ramp, lights: Ramp, seed: number, min: number, max: number, width: readonly [number, number]): void {
  let x = -4;
  for (let k = 0; x < c.width; k++) {
    const w = width[0] + Math.floor(hash(k, 1, seed) * (width[1] - width[0]));
    const h = min + Math.floor(hash(k, 2, seed) * (max - min));
    const top = to - h;
    rect(c, x, top, w, h, at(ramp, 1));
    rect(c, x, top, 2, h, at(ramp, 2));
    rect(c, x + w - 2, top, 2, h, at(ramp, 0));
    rect(c, x, top, w, 1, at(ramp, 3));
    if (hash(k, 3, seed) > 0.6) {
      rect(c, x + (w >> 1), top - 5, 1, 5, at(ramp, 1));
      c.px(x + (w >> 1), top - 6, PAL.red[2]);
    }
    for (let j = top + 3; j < to - 2; j += 4) {
      for (let i = x + 3; i < x + w - 3; i += 3) {
        const on = hash(i, j, seed) > 0.55;
        rect(c, i, j, 2, 2, on ? at(lights, hash(i, j, seed + 1) > 0.5 ? 1 : 0) : at(ramp, 0));
      }
    }
    x += w + (hash(k, 4, seed) > 0.7 ? 2 : 0);
  }
}
