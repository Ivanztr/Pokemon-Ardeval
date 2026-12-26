/** Fonds clos des décors de combat : parois de grotte, murs de tour, de ruine, de maison et de laboratoire. */
import { PAL } from '../../../../data-src/palette';
import type { Ramp } from '../../../../data-src/world/biomes';
import { frame, hash, pattern, rect, type Canvas } from '../canvas';
import { at } from './brush';

const { ink: K, fire: Y, earth: E, stone: T, violet: V, water: W } = PAL;

/** Paroi rocheuse : blocs irréguliers éclairés d'en haut à gauche, sombre au plafond, pied ondulé. */
export function rockWall(c: Canvas, hy: number, ramp: Ramp, seed: number): void {
  const [w, h] = [19, 13];
  /** Les deux blocs les plus proches d'un pixel. */
  const nearest = (x: number, y: number) => {
    const [gx, gy] = [Math.floor(x / w), Math.floor(y / h)];
    let best = { d: Infinity, x: 0, y: 0, tone: 0 };
    let second = Infinity;
    for (let j = gy - 1; j <= gy + 1; j++) {
      for (let i = gx - 1; i <= gx + 1; i++) {
        const bx = (i + 0.2 + hash(i, j, seed) * 0.6 + (j % 2) * 0.4) * w;
        const by = (j + 0.25 + hash(i, j, seed + 1) * 0.5) * h;
        const d = Math.hypot((x - bx) * 0.72, y - by);
        if (d < best.d) {
          second = best.d;
          best = { d, x: bx, y: by, tone: hash(i, j, seed + 2) };
        } else if (d < second) second = d;
      }
    }
    return { ...best, gap: second - best.d };
  };
  for (let x = 0; x < c.width; x++) {
    const foot = hy + Math.round(Math.sin(x / 13 + seed) * 1.5 + hash(x >> 2, 1, seed) * 2);
    for (let y = 0; y < foot; y++) {
      const b = nearest(x, y);
      const lit = -(x - b.x) * 0.045 - (y - b.y) * 0.1 + b.tone * 0.9;
      let i = b.gap < 1 ? 0 : lit > 0.85 ? 3 : lit > 0.25 ? 2 : 1;
      if (y < 11 + Math.sin(x / 21) * 4) i -= 2;
      else if (y < 22 + Math.sin(x / 17) * 4) i -= 1;
      if (y >= foot - 2) i = y === foot - 1 ? 0 : 1;
      c.px(x, y, at(ramp, i));
    }
  }
}

/** Stalactites pendues au plafond. */
export function stalactites(c: Canvas, ramp: Ramp, seed: number, n: number, max: number): void {
  for (let k = 0; k < n; k++) {
    const x = Math.floor(((k + hash(k, 1, seed) * 0.8) / n) * c.width);
    const h = 8 + Math.floor(hash(k, 2, seed) * max);
    const w = 3 + Math.floor(hash(k, 3, seed) * 4);
    for (let j = 0; j < h; j++) {
      const half = Math.max(0, Math.round(w * (1 - j / h) ** 0.8));
      for (let i = -half; i <= half; i++) c.px(x + i, j, at(ramp, Math.abs(i) === half ? 0 : i < 0 ? 3 : 2));
    }
    c.px(x, h, at(ramp, 0));
  }
}

/** Blocs taillés, en rangées décalées ; plinthe et corniche. */
export function blockWall(c: Canvas, hy: number, ramp: Ramp, seed: number, size: readonly [number, number] = [22, 11]): void {
  const [w, h] = size;
  for (let y = 0; y < hy; y++) {
    const row = Math.floor((hy - 1 - y) / h);
    const q = (hy - 1 - y) % h;
    for (let x = 0; x < c.width; x++) {
      const u = x + (row % 2) * (w / 2);
      const col = Math.floor(u / w);
      const p = u % w;
      const tone = hash(col, row, seed);
      let i = tone > 0.75 ? 3 : tone < 0.22 ? 1 : 2;
      if (q === 0 || p === 0) i = 0;
      else if (q === h - 1 || p === 1) i += 1;
      if (y < 14) i -= 1;
      if (hash(x, y, seed + 1) > 0.985) i -= 1;
      c.px(x, y, at(ramp, i));
    }
  }
  rect(c, 0, hy - 4, c.width, 4, at(ramp, 0));
  rect(c, 0, hy - 3, c.width, 2, at(ramp, 3));
  rect(c, 0, hy - 3, c.width, 1, at(ramp, 4));
}

/** Panneaux lisses, joints verticaux et bandeau lumineux (bâtiments techniques). */
export function panelWall(c: Canvas, hy: number, ramp: Ramp, light: Ramp): void {
  rect(c, 0, 0, c.width, hy, at(ramp, 2));
  for (let x = 6; x < c.width; x += 34) {
    rect(c, x, 0, 1, hy, at(ramp, 0));
    rect(c, x + 1, 0, 1, hy, at(ramp, 3));
    rect(c, x + 33, 0, 1, hy, at(ramp, 1));
    for (const y of [6, hy - 12]) (c.px(x + 4, y, at(ramp, 0)), c.px(x + 29, y, at(ramp, 0)));
  }
  rect(c, 0, 0, c.width, 5, at(ramp, 0));
  rect(c, 0, 1, c.width, 2, at(light, 1));
  rect(c, 0, hy - 7, c.width, 7, at(ramp, 1));
  rect(c, 0, hy - 7, c.width, 1, at(ramp, 3));
  rect(c, 0, hy - 5, c.width, 1, at(light, 0));
  rect(c, 0, hy - 1, c.width, 1, at(ramp, 0));
}

/** Papier peint rayé, lambris et cimaise (maisons). */
export function homeWall(c: Canvas, hy: number, paper: Ramp, wood: Ramp): void {
  for (let y = 0; y < hy; y++) for (let x = 0; x < c.width; x++) c.px(x, y, at(paper, y < 6 ? 0 : x % 16 < 8 ? 2 : (x + y * 2) % 8 === 0 && x % 16 === 12 ? 0 : 1));
  rect(c, 0, hy - 17, c.width, 17, at(wood, 2));
  for (let x = 2; x < c.width; x += 12) {
    rect(c, x, hy - 14, 1, 12, at(wood, 1));
    rect(c, x + 1, hy - 14, 1, 12, at(wood, 3));
  }
  rect(c, 0, hy - 18, c.width, 3, at(wood, 0));
  rect(c, 0, hy - 17, c.width, 1, at(wood, 4));
  rect(c, 0, hy - 2, c.width, 2, at(wood, 0));
}

/** Fenêtre à croisillons ; `view` : ciel, lointain. */
export function windowPane(c: Canvas, x: number, y: number, w: number, h: number, wood: Ramp, view: readonly [string, string, string]): void {
  frame(c, x - 2, y - 2, w + 4, h + 4, at(wood, 0));
  frame(c, x - 1, y - 1, w + 2, h + 2, at(wood, 3));
  for (let j = 0; j < h; j++) for (let i = 0; i < w; i++) c.px(x + i, y + j, j > h * 0.68 + Math.sin((i + x) / 5) * 1.5 ? view[2] : (i + j) % 11 < 2 ? view[1] : view[0]);
  rect(c, x + (w >> 1), y, 1, h, at(wood, 0));
  rect(c, x, y + (h >> 1), w, 1, at(wood, 0));
  rect(c, x - 3, y + h + 1, w + 6, 2, at(wood, 1));
}

/** Fenêtre en ogive ouverte sur la nuit. */
export function archWindow(c: Canvas, cx: number, y: number, w: number, h: number, stone: Ramp, night: readonly [string, string, string]): void {
  const half = w >> 1;
  for (let j = -2; j < h + 2; j++) {
    for (let i = -half - 2; i <= half + 2; i++) {
      const inside = (r: number) => (j < half ? i * i + (j - half) ** 2 <= r * r : Math.abs(i) <= r) && j < h + (r - half);
      if (inside(half)) c.px(cx + i, y + j, hash(cx + i, j, 3) > 0.985 ? night[2] : j > h * 0.6 ? night[1] : night[0]);
      else if (inside(half + 2)) c.px(cx + i, y + j, at(stone, inside(half + 1) ? 0 : 4));
    }
  }
  rect(c, cx, y, 1, h, at(stone, 0));
  rect(c, cx - half, y + Math.round(h * 0.55), w, 1, at(stone, 0));
}

/** Torche accrochée au mur, avec son halo. */
export function torch(c: Canvas, x: number, y: number, halo: string): void {
  for (let j = -9; j <= 9; j++) for (let i = -9; i <= 9; i++) if (i * i + j * j < 84 && (i + j) % 2 === 0 && (i * i + j * j < 40 || (i - j) % 4 === 0)) c.px(x + i, y + j - 3, halo);
  rect(c, x - 1, y + 1, 3, 7, E[0]);
  rect(c, x, y + 1, 1, 6, E[3]);
  rect(c, x - 2, y, 5, 2, K[1]);
  pattern(c, ['..o..', '.oyo.', '.oyyo', 'oywyo', 'oywyo', '.oyo.'], x - 2, y - 6, { o: Y[1], y: Y[2], w: Y[3] });
}

/** Étais de mine et lanterne. */
export function minePost(c: Canvas, x: number, hy: number): void {
  const beam = (bx: number, by: number, w: number, h: number) => {
    rect(c, bx, by, w, h, E[0]);
    rect(c, bx + 1, by + 1, w - 2, h - 2, E[2]);
    if (w > h) rect(c, bx + 1, by + 1, w - 2, 1, E[4]);
    else rect(c, bx + 1, by + 1, 1, h - 2, E[4]);
  };
  beam(x, 6, 7, hy - 4);
  beam(x + 52, 6, 7, hy - 4);
  beam(x - 5, 4, 69, 7);
  rect(c, x + 29, 11, 1, 5, K[0]);
  rect(c, x + 26, 16, 7, 8, K[0]);
  rect(c, x + 27, 17, 5, 6, Y[2]);
  rect(c, x + 28, 18, 3, 4, Y[3]);
}

/** Étagère garnie (maisons). */
export function shelf(c: Canvas, x: number, y: number, w: number): void {
  rect(c, x, y, w, 30, E[0]);
  rect(c, x + 1, y + 1, w - 2, 28, E[1]);
  for (let r = 0; r < 3; r++) {
    for (let i = x + 2; i < x + w - 3; ) {
      const k = hash(i, r, 5);
      const h = 5 + Math.floor(k * 3);
      const bw = 2 + (k > 0.6 ? 1 : 0);
      const color = [PAL.red[2], W[2], PAL.grass[2], Y[2], V[2], K[5]][Math.floor(hash(i, r, 6) * 6)]!;
      if (k > 0.12) {
        rect(c, i, y + 9 + r * 9 - h, bw, h, color);
        c.px(i, y + 9 + r * 9 - h + 1, K[7]);
      }
      i += bw + 1;
    }
    rect(c, x + 1, y + 9 + r * 9, w - 2, 1, E[3]);
  }
}

/** Écran de contrôle et voyants (laboratoires). */
export function screen(c: Canvas, x: number, y: number, w: number, h: number, seed: number): void {
  rect(c, x, y, w, h, K[0]);
  rect(c, x + 1, y + 1, w - 2, h - 2, T[1]);
  rect(c, x + 2, y + 2, w - 4, h - 4, W[0]);
  for (let i = 3; i < w - 3; i++) {
    const v = Math.round((h - 8) * (0.5 + Math.sin(i / 3 + seed) * 0.3 + (hash(i >> 1, seed) - 0.5) * 0.3));
    c.px(x + i, y + 4 + v, W[4]);
    c.px(x + i, y + 5 + v, W[2]);
  }
  for (let i = 0; i < 3; i++) rect(c, x + 3 + i * 4, y + h - 1, 2, 1, [PAL.red[2], Y[2], PAL.grass[3]][i]!);
}

/** Vitrail en forme de prisme (Sanctuaire). */
export function prismGlass(c: Canvas, cx: number, cy: number, r: number): void {
  const facets = [PAL.red[2], Y[1], Y[3], PAL.grass[3], W[3], W[2], V[2], PAL.skin[4]];
  for (let j = -r - 2; j <= r + 2; j++) {
    for (let i = -r; i <= r; i++) {
      const m = Math.abs(i) * 1.35 + Math.abs(j);
      if (m > r + 2) continue;
      if (m > r) {
        c.px(cx + i, cy + j, V[0]);
        continue;
      }
      const a = (Math.atan2(j, i) / (Math.PI * 2) + 1) % 1;
      const k = Math.floor(a * 8);
      const lead = Math.abs(a * 8 - Math.round(a * 8)) < 0.07 && m > 3;
      c.px(cx + i, cy + j, lead ? V[0] : m < r * 0.32 ? K[7] : m < r * 0.4 ? V[0] : i + j < -r * 0.5 ? K[7] : facets[k]!);
    }
  }
}

/** Bougies au pied d'un mur. */
export function candles(c: Canvas, x: number, y: number): void {
  for (const [dx, h] of [[0, 6], [4, 9], [8, 5]] as const) {
    rect(c, x + dx, y - h, 3, h, K[5]);
    rect(c, x + dx, y - h, 1, h, K[7]);
    c.px(x + dx + 1, y - h - 1, Y[1]);
    c.px(x + dx + 1, y - h - 2, Y[3]);
    c.px(x + dx + 1, y - h - 3, Y[2]);
  }
}
