/** Sols des décors de combat, vus en perspective : motifs serrés à l'horizon, larges au premier plan. */
import { PAL } from '../../../../data-src/palette';
import type { Ramp } from '../../../../data-src/world/biomes';
import { hash, pattern, rect, type Canvas } from '../canvas';
import { banded } from '../scenery';
import { at } from './brush';

const { ink: K } = PAL;

/** Avancée vers le spectateur : 0 à l'horizon, 1 en bas de l'image. */
const near = (c: Canvas, hy: number, y: number) => (y - hy) / (c.height - hy);

/** Positions semées en perspective : rares et petites au loin. */
function strew(c: Canvas, hy: number, n: number, seed: number, put: (x: number, y: number, t: number, i: number) => void): void {
  const spots = Array.from({ length: n }, (_, i) => {
    const t = hash(i, 2, seed) ** 1.25;
    return { x: Math.floor(hash(i, 1, seed) * c.width), y: Math.floor(hy + 3 + t * (c.height - hy - 4)), t, i };
  });
  for (const s of spots.sort((a, b) => a.y - b.y)) put(s.x, s.y, s.t, s.i);
}

/** Prairie : `ramp` de 4 tons, puis touffes et fleurs. */
export function meadow(c: Canvas, hy: number, ramp: Ramp, seed: number, flowers: ReadonlyArray<readonly [petal: string, heart: string]> = [], density = 1): void {
  const h = c.height - hy;
  const bands = [[0, at(ramp, 3)], [h * 0.16, at(ramp, 2)], [h * 0.72, at(ramp, 1)]] as const;
  for (let x = 0; x < c.width; x++) {
    for (let y = hy; y < c.height; y++) {
      const wave = Math.round(Math.sin(x / 19 + seed) * 2 * near(c, hy, y));
      c.px(x, y, y === hy ? at(ramp, 3) : banded(bands, x, y - hy + wave));
    }
  }
  strew(c, hy, Math.round(150 * density), seed + 1, (x, y, t, i) => {
    const deep = at(ramp, t < 0.6 ? 1 : 0);
    const light = at(ramp, 3);
    if (t < 0.16) c.px(x, y, deep);
    else if (t < 0.45) pattern(c, ['a.a', '.a.'], x, y, { a: i % 3 ? deep : light });
    else pattern(c, i % 3 ? ['a...a', '.a.a.', '..a..'] : ['b.a.b', '.bab.', '..a..'], x, y, { a: deep, b: light });
  });
  if (flowers.length === 0) return;
  strew(c, hy, Math.round(46 * density), seed + 2, (x, y, t, i) => {
    const [petal, heart] = flowers[i % flowers.length]!;
    if (t < 0.3) c.px(x, y, petal);
    else if (t < 0.55) pattern(c, ['.a.', 'aba', '.a.'], x, y, { a: petal, b: heart });
    else pattern(c, ['.a.a.', 'aabaa', '.a.a.', '..g..'], x, y, { a: petal, b: heart, g: at(ramp, 0) });
  });
}

/** Rangs de fleurs serrées, comme un champ cultivé. */
export function flowerRows(c: Canvas, hy: number, to: number, rows: ReadonlyArray<readonly [petal: string, light: string]>, leaf: string): void {
  let y = hy;
  for (let k = 0; y < to; k++) {
    const h = 2 + Math.floor(k * 0.8);
    const [petal, light] = rows[k % rows.length]!;
    for (let x = 0; x < c.width; x++) {
      const bump = Math.round(hash(x >> 1, k, 7) * 1.4);
      for (let j = -bump; j < h; j++) c.px(x, y + j, j >= h - 1 ? leaf : (x + j * 2 + k) % 4 === 0 ? light : petal);
    }
    y += h;
  }
}

/** Neige : longues ondulations bleutées et cristaux. */
export function snowfield(c: Canvas, hy: number, ramp: Ramp, seed: number): void {
  const h = c.height - hy;
  for (let y = hy; y < c.height; y++) {
    const t = near(c, hy, y);
    for (let x = 0; x < c.width; x++) {
      const drift = Math.sin(x / (14 + t * 26) + y * 0.55 + seed) + Math.sin(x / (33 + t * 30) - y * 0.21);
      c.px(x, y, drift > 1.35 ? at(ramp, 1) : drift > 1.1 && (x + y) % 2 ? at(ramp, 1) : banded([[0, at(ramp, 2)], [h * 0.2, at(ramp, 3)]], x, y - hy));
    }
  }
  strew(c, hy, 40, seed + 1, (x, y, t) => (t < 0.4 ? c.px(x, y, at(ramp, 0)) : pattern(c, ['.a.', 'a.a'], x, y, { a: at(ramp, 1) })));
}

/** Sable : rides en croissant, petits cailloux. */
export function sandfield(c: Canvas, hy: number, ramp: Ramp, seed: number, pebble: string): void {
  const h = c.height - hy;
  for (let y = hy; y < c.height; y++) {
    const t = near(c, hy, y);
    const period = 3 + t * 9;
    for (let x = 0; x < c.width; x++) {
      const phase = ((y - hy + Math.sin(x / (9 + t * 16) + seed) * (0.8 + t * 2.2)) / period) % 1;
      let color = banded([[0, at(ramp, 3)], [h * 0.2, at(ramp, 2)]], x, y - hy);
      if (phase > 0.8) color = at(ramp, 1);
      else if (phase > 0.68) color = at(ramp, 3);
      if (hash(x >> 2, y, seed) < 0.25 && phase > 0.68) color = at(ramp, 2);
      c.px(x, y, color);
    }
  }
  strew(c, hy, 34, seed + 3, (x, y, t) => (t < 0.35 ? c.px(x, y, at(ramp, 0)) : pattern(c, ['.a.', 'aab'], x, y, { a: at(ramp, 1), b: pebble })));
}

/** Terre et roche : plaques, graviers et fissures ; `glow` : fissures incandescentes. */
export function rockyfield(c: Canvas, hy: number, ramp: Ramp, seed: number, glow?: Ramp): void {
  const h = c.height - hy;
  for (let y = hy; y < c.height; y++) {
    const t = near(c, hy, y);
    for (let x = 0; x < c.width; x++) {
      const u = (x - c.width / 2) / (0.25 + t * 1.1);
      const v = Math.log(0.06 + t) * 26;
      const patch = hash(Math.floor(u / 17 + Math.sin(v / 5)), Math.floor(v / 6), seed);
      let color = banded([[0, at(ramp, 1)], [h * 0.1, at(ramp, 2)]], x, y - hy);
      if (patch < 0.22) color = at(ramp, 1);
      else if (patch > 0.84) color = at(ramp, 3);
      if (y === hy) color = at(ramp, 3);
      c.px(x, y, color);
    }
  }
  strew(c, hy, 90, seed + 1, (x, y, t, i) => {
    if (t < 0.2) c.px(x, y, at(ramp, i % 2 ? 0 : 3));
    else if (t < 0.55) pattern(c, ['ab.', '.cc'], x, y, { a: at(ramp, 4), b: at(ramp, 3), c: at(ramp, 0) });
    else pattern(c, ['.aab.', 'abbbc', '.cccc'], x, y, { a: at(ramp, 4), b: at(ramp, 3), c: at(ramp, 0) });
  });
  for (let k = 0; k < 9; k++) {
    let x = Math.floor(hash(k, 1, seed + 5) * c.width);
    let y = Math.floor(hy + 5 + hash(k, 2, seed + 5) * (h - 12));
    const length = 8 + Math.floor(near(c, hy, y) * 26);
    const slope = hash(k, 3, seed + 5) > 0.5 ? 1 : -1;
    for (let i = 0; i < length; i++) {
      x += 1;
      if (hash(i, k, seed + 6) > 0.62) y += hash(i, k, seed + 7) > 0.35 ? slope : -slope;
      if (y <= hy) break;
      if (glow) {
        c.px(x, y - 1, at(glow, 0));
        c.px(x, y + 1, at(glow, 0));
        c.px(x, y, at(glow, hash(i >> 1, k, seed + 8) > 0.4 ? 2 : 1));
      } else {
        c.px(x, y, at(ramp, 0));
        c.px(x, y + 1, at(ramp, 3));
      }
    }
  }
}

/** Surface d'eau : reflets allongés, plus larges au premier plan. */
export function waterfield(c: Canvas, hy: number, ramp: Ramp, seed: number): void {
  const h = c.height - hy;
  const bands = [[0, at(ramp, 4)], [2, at(ramp, 3)], [h * 0.3, at(ramp, 2)], [h * 0.95, at(ramp, 1)]] as const;
  for (let y = hy; y < c.height; y++) for (let x = 0; x < c.width; x++) c.px(x, y, banded(bands, x, y - hy));
  strew(c, hy, 120, seed, (x, y, t, i) => {
    const w = 2 + Math.round(t * 11 * (0.5 + hash(i, 5, seed)));
    const bright = i % 4 === 0;
    rect(c, x, y, w, 1, at(ramp, bright ? 4 : t > 0.6 ? 2 : 3));
    if (t > 0.35) {
      rect(c, x + 2, y + 1, Math.max(1, w - 4), 1, at(ramp, 1));
      c.px(x - 1, y + 1, at(ramp, bright ? 4 : 3));
      c.px(x + w, y + 1, at(ramp, bright ? 4 : 3));
    }
    if (bright && t > 0.5) c.px(x + (w >> 1), y, K[7]);
  });
}

/** Dallage ou parquet qui fuit vers l'horizon. `ramp` : joint, ombre, base, lumière. */
export function flooring(c: Canvas, hy: number, ramp: Ramp, seed: number, style: 'tiles' | 'boards' | 'slabs' | 'grid'): void {
  const cx = c.width / 2;
  const eye = hy - 26;
  for (let y = hy; y < c.height; y++) {
    const z = 900 / (y - eye);
    const zUp = 900 / (y - 1 - eye);
    for (let x = 0; x < c.width; x++) {
      const size = style === 'boards' ? 9 : 26;
      const u = ((x + 0.5 - cx) * z) / 15 / size;
      const depth = style === 'boards' ? 1e9 : 2.2;
      const row = Math.floor(z / depth);
      const shift = style === 'slabs' && row % 2 ? 0.5 : 0;
      const col = Math.floor(u + shift);
      const jointU = Math.floor(u + shift) !== Math.floor(((x - 0.5 - cx) * z) / 15 / size + shift);
      const jointV = row !== Math.floor(zUp / depth);
      const lit = style === 'boards' ? hash(col, 1, seed) : (col + row) % 2 === 0 ? 0.8 : 0.2;
      let i = lit > 0.62 ? 3 : 2;
      if (style === 'boards' && hash(col, Math.floor(z / 5 + hash(col, 2, seed) * 9), seed) < 0.16) i = 1;
      if (style === 'slabs') i = hash(col, row, seed) > 0.7 ? 3 : hash(col, row, seed) < 0.2 ? 1 : 2;
      if (style === 'grid') i = 2;
      if (jointU || jointV) i = 0;
      c.px(x, y, at(ramp, y === hy ? 1 : i));
    }
  }
}
