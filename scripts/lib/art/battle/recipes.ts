/**
 * Décors de combat, un par biome : ciel, nuages, lointain, sol. Les x vont de 0 à 303 (l'écran montre
 * 32 à 271) ; la fenêtre de l'adversaire cache le haut à gauche, celle du joueur le bas à droite.
 */
import { PAL } from '../../../../data-src/palette';
import type { Ramp } from '../../../../data-src/world/biomes';
import { hash, pattern, rect, type Canvas } from '../canvas';
import type { Bands, Point } from '../scenery';
import { stampCrystal } from '../trees';
import { at, boulder, column, cumulus, hills, orb, peak, scatter, sky, stars, towers, trees, woods, type Scene } from './brush';
import { flooring, flowerRows, meadow, rockyfield, sandfield, snowfield, waterfield } from './grounds';
import { archWindow, blockWall, candles, homeWall, minePost, panelWall, prismGlass, rockWall, screen, shelf, stalactites, torch, windowPane } from './walls';

const { ink: K, grass: H, leaf: F, earth: E, sand: S, ochre: O, stone: T, water: W, red: R, fire: Y, violet: V, skin: C } = PAL;

/** Ligne d'horizon commune : le socle de l'adversaire commence juste dessous. */
export const HORIZON = 51;

const DAY: Bands = [[0, W[2]], [10, W[3]], [24, W[4]], [38, W[5]], [47, K[7]]];
const SOFT: Bands = [[0, W[3]], [14, W[4]], [30, W[5]], [44, K[7]]];
const HAZE: Bands = [[0, F[4]], [16, W[5]], [34, K[7]]];
const WHITE: Ramp = [W[4], W[5], K[7]];
const GREY: Ramp = [T[2], T[3], T[4]];

/** Paysage plat : une même hauteur, à peine ondulée. */
const wavy = (y: number, amp: number, seed: number, step = 38): Point[] => Array.from({ length: 10 }, (_, i) => [i * step, y + (hash(i, seed) - 0.5) * amp * 2] as const);

const clouds = (c: Canvas, ramp: Ramp, seed: number, n = 5, y0 = 12, y1 = 40) => {
  for (let i = 0; i < n; i++) cumulus(c, Math.round((i + hash(i, seed) * 0.6) * (304 / n)), Math.round(y0 + hash(i, seed + 1) * (y1 - y0)), 28 + Math.round(hash(i, seed + 2) * 34), 7 + Math.round(hash(i, seed + 3) * 7), ramp, seed + i);
};

/** Touffes d'herbes hautes au tout premier plan, dans les coins. */
function foreground(c: Canvas, ramp: Ramp, seed: number): void {
  for (const [x0, n] of [[24, 9], [262, 8]] as const) {
    for (let i = 0; i < n; i++) {
      const x = x0 + Math.round(i * 1.9);
      const h = 9 + Math.floor(hash(i, seed) * 9);
      const lean = (hash(i, seed + 1) - 0.5) * 6;
      for (let j = 0; j < h; j++) {
        const px = Math.round(x + (j / h) ** 2 * lean);
        c.px(px, c.height - 1 - j, at(ramp, j > h - 3 ? 3 : j > h / 2 ? 2 : 1));
        if (j < h * 0.6) c.px(px + 1, c.height - 1 - j, at(ramp, 0));
      }
    }
  }
}

function canopy(c: Canvas, ramp: Ramp, seed: number, depth: number): void {
  for (let x = 0; x < c.width; x++) {
    const edge = Math.round(depth * (0.55 + 0.45 * Math.abs(Math.sin(x / 11 + seed))) + hash(x >> 1, seed) * 3);
    for (let y = 0; y < edge; y++) c.px(x, y, at(ramp, y > edge - 2 ? 0 : hash(x >> 1, y >> 1, seed) > 0.72 ? 2 : 1));
  }
}

function lianas(c: Canvas, ramp: Ramp, seed: number, n: number): void {
  for (let k = 0; k < n; k++) {
    const x = Math.floor(((k + hash(k, seed)) / n) * c.width);
    const h = 14 + Math.floor(hash(k, seed + 1) * 24);
    for (let j = 0; j < h; j++) {
      const px = x + Math.round(Math.sin(j / 6 + k));
      c.px(px, j, at(ramp, 1));
      if (j % 5 === 3) (c.px(px - 1, j, at(ramp, 3)), c.px(px + 1, j + 1, at(ramp, 2)));
    }
  }
}

/** Troncs d'une futaie, entre lesquels filtre la lumière. */
function trunks(c: Canvas, hy: number, bark: Ramp, gap: Ramp, seed: number, n: number): void {
  for (let y = 0; y < hy + 2; y++) for (let x = 0; x < c.width; x++) c.px(x, y, y < 16 ? at(gap, 0) : (x + y * 2) % 46 < 13 && y > 14 ? at(gap, 2) : at(gap, 1));
  for (let k = 0; k < n; k++) {
    const x = Math.floor(((k + hash(k, seed) * 0.7) / n) * c.width);
    const w = 5 + Math.floor(hash(k, seed + 1) * 6);
    for (let y = 0; y < hy + 2; y++) {
      const flare = y > hy - 4 ? y - hy + 4 : 0;
      for (let i = -flare; i < w + flare; i++) c.px(x + i, y, at(bark, i <= -flare || i >= w + flare - 1 ? 0 : i < w * 0.35 ? 2 : hash(x + i, y >> 2, seed) > 0.8 ? 0 : 1));
    }
  }
}

function mesas(c: Canvas, hy: number, ramp: Ramp, seed: number, n: number, max: number): void {
  for (let k = 0; k < n; k++) {
    const x = Math.floor(((k + hash(k, seed) * 0.6) / n) * c.width) - 12;
    const w = 26 + Math.floor(hash(k, seed + 1) * 46);
    const h = Math.round(max * (0.45 + hash(k, seed + 2) * 0.55));
    for (let j = 0; j < h; j++) {
      const inset = Math.round((1 - j / h) * 3 + hash(j >> 2, k, seed) * 2);
      const strata = Math.floor((j + hash(k, seed + 4) * 3) / 4);
      for (let i = inset; i < w - inset; i++) {
        const t = (i - inset) / Math.max(1, w - inset * 2);
        let q = strata % 3 === 0 ? 3 : strata % 3 === 1 ? 2 : 1;
        if (t > 0.72) q -= 1;
        if (i === inset || j === 0) q = 4;
        if (i === w - inset - 1) q = 0;
        if (hash((x + i) >> 2, 3, seed + k) > 0.9) q = Math.max(0, q - 1);
        c.px(x + i, hy - h + j, at(ramp, q));
      }
    }
  }
}

/** Voile de brume tramé, posé au pied d'un lointain. */
function mist(c: Canvas, y0: number, y1: number, color: string): void {
  for (let y = y0; y < y1; y++) for (let x = 0; x < c.width; x++) if ((y - y0) / (y1 - y0) > ((x * 7 + y * 13) % 8) / 8) c.px(x, y, color);
}

function auroras(c: Canvas, seed: number): void {
  const veils = [[F[2], H[3], F[4]], [W[1], W[2], W[4]], [V[1], V[2], V[3]]] as const;
  veils.forEach((ramp, k) => {
    for (let x = 0; x < c.width; x++) {
      const y = 9 + k * 7 + Math.sin(x / 27 + seed + k * 1.7) * 6 + Math.sin(x / 11 + k) * 2;
      const h = 9 + Math.sin(x / 17 + k * 2) * 4;
      for (let j = 0; j < h; j++) {
        const t = j / h;
        if (t < 0.45 && (x + j) % 2 && t < 0.25) continue;
        c.px(x, Math.round(y - h + j), t > 0.8 ? ramp[2] : t > 0.4 ? ramp[1] : ramp[0]);
      }
    }
  });
}

type Recipe = (s: Scene) => void;
const hy = HORIZON;

export const RECIPES: Record<string, Recipe> = {
  prairie({ sky: a, clouds: n, far: f, ground: g, th }) {
    sky(a, DAY);
    clouds(n, WHITE, 3);
    hills(f, wavy(38, 5, 4), [F[3], F[4], F[4], W[5]], 4, { grain: 0 });
    hills(f, wavy(44, 4, 9, 44), [H[1], F[3], H[3], H[4]], 9);
    woods(f, wavy(44, 2, 12), [H[0], H[1], H[2], H[3]], 12, 'round', hy + 1);
    meadow(g, hy, [H[2], H[3], H[4], H[5]], 5, th.flowers);
    trees(g, th, [[38, 61], [56, 58], [262, 60], [246, 57]]);
    foreground(g, [H[0], H[1], H[2], H[3]], 2);
  },
  hills({ sky: a, clouds: n, far: f, ground: g, th }) {
    sky(a, DAY);
    clouds(n, WHITE, 11);
    for (const [x, y, m] of [[70, 26, 1.3], [150, 32, 1.5], [232, 24, 1.2]] as const) peak(f, x, y, hy + 2, m, [E[1], E[2], E[3], E[4]], 0, x);
    hills(f, wavy(46, 4, 5), [H[1], H[2], H[3], H[4]], 5);
    meadow(g, hy, [H[2], H[3], H[4], H[5]], 15);
    for (const [x, y, w, h] of [[40, 62, 22, 13], [62, 58, 12, 7], [252, 60, 24, 14]] as const) boulder(g, x, y, w, h, th.rock, x);
    trees(g, th, [[92, 57]]);
    foreground(g, [H[0], H[1], H[2], H[3]], 6);
  },
  flowers({ sky: a, clouds: n, far: f, ground: g, th }) {
    sky(a, DAY);
    clouds(n, [C[5], K[6], K[7]], 21);
    hills(f, wavy(40, 5, 24), [F[3], F[4], F[4], W[5]], 24, { grain: 0 });
    woods(f, wavy(43, 3, 22), [R[1], C[4], C[5], K[7]], 22, 'round', hy + 1);
    meadow(g, hy, [H[2], H[3], H[4], H[5]], 25, th.flowers, 1.5);
    flowerRows(g, hy, hy + 9, [[C[4], C[5]], [Y[2], Y[3]], [R[2], R[3]], [V[3], V[4]]], H[2]);
    trees(g, th, [[40, 64], [60, 61], [254, 62], [272, 65]]);
    foreground(g, [H[1], H[2], C[4], C[5]], 8);
  },
  plateau({ sky: a, clouds: n, far: f, ground: g, th }) {
    sky(a, DAY);
    clouds(n, WHITE, 31, 4, 26, 44);
    for (const [x, y, m] of [[40, 22, 1.1], [104, 28, 1.3], [176, 18, 1.2], [250, 25, 1.15]] as const) peak(f, x, y, hy + 2, m, [T[1], T[2], T[3], T[4]], 11, x);
    mist(f, 40, hy + 2, W[5]);
    meadow(g, hy, [F[2], F[3], F[4], H[5]], 35, th.flowers, 0.8);
    for (const x of [44, 74, 104]) column(g, x, 30, 60, 7, [T[1], T[2], T[3], T[4], K[7]], x === 74);
    for (const x of [236, 262]) column(g, x, 27, 61, 7, [T[1], T[2], T[3], T[4], K[7]]);
    foreground(g, [F[1], F[2], F[3], H[5]], 11);
  },
  cliffs({ sky: a, clouds: n, far: f, ground: g, th }) {
    sky(a, DAY);
    clouds(n, WHITE, 41, 6, 10, 38);
    rect(f, 0, 40, f.width, 12, W[2]);
    for (let i = 0; i < 60; i++) rect(f, Math.floor(hash(i, 1, 3) * 300), 41 + Math.floor(hash(i, 2, 3) * 9), 3 + (i % 5), 1, i % 3 ? W[3] : W[5]);
    // Aiguilles rocheuses battues par les vagues.
    for (const [x, w, h] of [[48, 20, 28], [78, 12, 18], [226, 26, 32], [262, 16, 22]] as const) {
      for (let j = 0; j < h; j++) for (let i = 0; i < w - (j < 4 ? 4 - j : 0) * 2; i++) f.px(x + i + (j < 4 ? 4 - j : 0), 46 - h + j, j < 3 ? H[3] : i < w * 0.3 ? T[3] : hash(i >> 1, j >> 2, x) > 0.7 ? T[1] : i > w * 0.7 ? T[1] : T[2]);
      rect(f, x - 3, 46, w + 6, 1, K[7]);
    }
    meadow(g, hy, [F[2], F[3], H[4], H[5]], 45, th.flowers, 1.2);
    for (let x = 0; x < g.width; x++) for (let j = 0; j < 3; j++) g.px(x, hy - 1 + j + Math.round(Math.sin(x / 14)), j === 0 ? H[5] : j === 1 ? T[3] : H[4]);
    for (const [x, y, w, h] of [[36, 63, 18, 10], [262, 62, 14, 9]] as const) boulder(g, x, y, w, h, T, x);
    foreground(g, [F[1], F[2], F[3], H[4]], 14);
  },
  clouds({ sky: a, clouds: n, far: f, ground: g, th }) {
    sky(a, [[0, W[2]], [8, W[3]], [22, W[4]], [36, C[5]], [46, S[3]]]);
    clouds(n, WHITE, 51, 5, 14, 30);
    for (let k = 0; k < 14; k++) cumulus(f, k * 23 - 8, 47 + (k % 3) * 3, 46, 11 + (k % 4) * 3, k % 2 ? [V[4], W[5], K[7]] : [W[4], W[5], K[7]], k);
    meadow(g, hy, [F[4], H[5], K[7], K[7]], 55, th.flowers, 0.7);
    for (let k = 0; k < 9; k++) cumulus(g, k * 36 - 6, hy + 5, 42, 7, [W[4], W[5], K[7]], k + 60);
    for (const [x, b] of [[46, false], [80, true], [240, false], [266, false]] as const) column(g, x, b ? 40 : 24, 62, 9, [V[1], K[4], K[5], K[6], K[7]], b);
    trees(g, th, [[108, 61]]);
  },
  forest({ sky: a, far: f, ground: g, th }) {
    sky(a, [[0, F[1]], [20, F[2]], [40, F[3]]]);
    trunks(f, hy, [F[0], F[1], F[2], F[3]], [F[2], F[3], F[4]], 61, 17);
    canopy(f, [F[0], F[1], F[2], F[3]], 3, 20);
    meadow(g, hy, [F[1], H[1], H[2], H[3]], 65, [], 1.4);
    trees(g, th, [[30, 63], [48, 59], [70, 62], [96, 58], [226, 58], [246, 62], [268, 60]]);
    for (const [x, y] of [[112, 71], [222, 68], [40, 78]] as const) pattern(g, ['.rrr.', 'rwrrr', 'rrrwr', '.sss.', '.sss.'], x, y, { r: R[2], w: K[7], s: S[2] });
    foreground(g, [F[0], F[1], F[2], F[3]], 17);
  },
  jungle({ sky: a, far: f, ground: g, th }) {
    sky(a, [[0, W[4]], [14, W[5]], [34, H[5]]]);
    woods(f, wavy(28, 6, 70), [F[2], F[3], F[4], H[5]], 70, 'round', hy + 2);
    woods(f, wavy(37, 5, 71), [H[0], H[1], H[2], H[3]], 71, 'round', hy + 2);
    // Cascade au loin.
    for (let y = 22; y < hy; y++) for (let i = 0; i < 9; i++) f.px(122 + i, y, i === 0 || i === 8 ? W[3] : (i * 3 + y) % 5 === 0 ? W[4] : (i + y) % 7 === 0 ? K[7] : W[5]);
    meadow(g, hy, [H[0], H[1], H[2], H[3]], 75, th.flowers, 1.6);
    trees(g, th, [[34, 62], [58, 60], [80, 63], [236, 61], [258, 63]]);
    canopy(f, [H[0], H[1], H[2], H[3]], 9, 13);
    lianas(f, [H[0], H[1], H[2], H[3]], 73, 13);
    foreground(g, [H[0], H[1], H[2], H[4]], 19);
  },
  conifer({ sky: a, clouds: n, far: f, ground: g, th }) {
    sky(a, HAZE);
    clouds(n, [W[5], K[6], K[7]], 81, 4, 14, 26);
    woods(f, wavy(30, 5, 80), [F[3], F[4], F[4], W[5]], 80, 'fir', hy + 1);
    mist(f, 36, 46, W[5]);
    woods(f, wavy(38, 4, 82), [F[0], F[1], F[2], F[3]], 82, 'fir', hy + 1);
    meadow(g, hy, [F[1], F[2], F[3], F[4]], 85, [], 1.2);
    trees(g, th, [[34, 64], [52, 60], [74, 63], [98, 59], [234, 60], [256, 63], [272, 61]]);
    foreground(g, [F[0], F[1], F[2], F[3]], 21);
  },
  marsh({ sky: a, far: f, ground: g, th }) {
    sky(a, [[0, T[2]], [12, T[3]], [28, F[4]], [42, W[5]]]);
    woods(f, wavy(36, 5, 90), [T[2], T[3], T[3], T[4]], 90, 'round', hy + 1);
    mist(f, 38, 50, T[4]);
    woods(f, wavy(44, 3, 91), [F[1], F[2], F[3], F[4]], 91, 'round', hy + 1);
    meadow(g, hy, [F[1], F[2], F[3], F[4]], 95, th.flowers, 1.1);
    // Mares et nénuphars.
    for (const [cx, cy, rx, ry] of [[112, 78, 26, 4], [36, 90, 20, 5], [216, 88, 40, 6], [150, 100, 34, 6]] as const) {
      for (let y = -ry; y <= ry; y++) for (let x = -rx; x <= rx; x++) if ((x / rx) ** 2 + (y / ry) ** 2 <= 1) g.px(cx + x, cy + y, y === -ry || (x / rx) ** 2 + (y / ry) ** 2 > 0.86 ? E[1] : y < -ry * 0.4 ? F[2] : hash((cx + x) >> 2, cy + y, 9) > 0.86 ? W[5] : F[1]);
      pattern(g, ['.lll.', 'llgll', '.lgl.'], cx - 6, cy - 1, { l: H[3], g: H[1] });
    }
    trees(g, th, [[34, 62], [62, 59], [244, 60], [268, 63]]);
    foreground(g, [E[1], F[1], F[3], S[0]], 23);
  },
  beach({ sky: a, clouds: n, far: f, ground: g, th }) {
    sky(a, SOFT);
    clouds(n, WHITE, 101, 5, 12, 34);
    hills(f, [[0, 60], [196, 60], [214, 41], [236, 37], [256, 42], [280, 60], [304, 60]], [F[2], F[3], F[4], H[5]], 100);
    rect(f, 0, 44, f.width, 9, W[2]);
    for (let i = 0; i < 80; i++) rect(f, Math.floor(hash(i, 1, 6) * 300), 45 + Math.floor(hash(i, 2, 6) * 7), 2 + (i % 6), 1, i % 4 === 0 ? K[7] : i % 2 ? W[3] : W[4]);
    sandfield(g, hy, [S[0], S[1], S[2], S[3]], 105, E[5]);
    for (let x = 0; x < g.width; x++) {
      const e = hy + 2 + Math.round(Math.sin(x / 12) * 1.6 + Math.sin(x / 31));
      for (let y = hy; y < e; y++) g.px(x, y, W[4]);
      g.px(x, e, K[7]);
      g.px(x, e + 1, W[5]);
      g.px(x, e + 2, S[1]);
    }
    trees(g, th, [[36, 65], [58, 61], [262, 64]]);
    for (const [x, y] of [[118, 76], [40, 84], [226, 70]] as const) pattern(g, ['..o..', 'ooyoo', '.ooo.', '.o.o.'], x, y, { o: Y[1], y: Y[2] });
  },
  sea({ sky: a, clouds: n, far: f, ground: g }) {
    sky(a, SOFT);
    clouds(n, WHITE, 111, 6, 14, 44);
    hills(f, [[0, 60], [30, 60], [48, 44], [66, 41], [86, 46], [104, 60], [240, 60], [254, 46], [270, 43], [290, 60]], [F[3], F[4], F[4], W[5]], 110, { grain: 0.04 });
    waterfield(g, hy - 3, W, 115);
  },
  lake({ sky: a, clouds: n, far: f, ground: g, th }) {
    sky(a, DAY);
    clouds(n, WHITE, 121, 4, 12, 26);
    const summits = [[60, 14, 1.1], [128, 22, 1.2], [206, 10, 1.15], [270, 20, 1.1]] as const;
    for (const [x, y, m] of summits) peak(f, x, y, 40, m, [T[0], T[1], T[2], T[3]], 9, x);
    woods(f, wavy(37, 2, 120), [H[0], H[0], H[1], H[2]], 120, 'fir', 42);
    // Le lac renvoie l'image des sommets.
    for (let y = 42; y < 54; y++) {
      for (let x = 0; x < f.width; x++) {
        const up = f.get(x + Math.round(Math.sin(y * 1.7) * 1.4), 84 - y * 1.05 - 1 < 0 ? 0 : Math.round(84 - y * 1.05));
        f.px(x, y, (up & 0xff) === 0 ? (hash(x >> 2, y, 5) > 0.8 ? W[5] : W[4]) : hash(x >> 2, y, 5) > 0.8 ? W[4] : W[2]);
      }
    }
    meadow(g, hy + 2, [H[1], H[2], H[3], H[4]], 125, th.flowers);
    for (let x = 0; x < g.width; x++) (g.px(x, hy + 2, S[2]), g.px(x, hy + 3, S[1]), (x + 1) % 3 && g.px(x, hy + 4, S[0]));
    trees(g, th, [[34, 67], [54, 63], [260, 65]]);
    foreground(g, [H[0], H[1], H[2], H[3]], 27);
  },
  desert({ sky: a, clouds: n, far: f, ground: g, th }) {
    sky(a, [[0, W[4]], [12, W[5]], [24, S[3]], [38, S[2]]]);
    orb(a, 226, 15, [[13, S[3]], [10, Y[3]], [7, K[7]]]);
    clouds(n, [S[2], S[3], K[7]], 131, 3, 14, 24);
    mesas(f, 48, [O[2], O[3], O[4], S[1], S[2]], 132, 4, 20);
    hills(f, wavy(44, 5, 130, 52), [S[0], S[1], S[2], S[3]], 130, { rough: 0, grain: 0.02 });
    sandfield(g, hy, [S[0], S[1], S[2], S[3]], 135, O[3]);
    trees(g, th, [[38, 63], [262, 62], [92, 58]]);
    boulder(g, 58, 61, 14, 8, O, 5);
  },
  canyon({ sky: a, clouds: n, far: f, ground: g, th }) {
    sky(a, [[0, W[3]], [10, W[4]], [22, C[3]], [38, S[3]]]);
    clouds(n, [C[2], C[3], S[3]], 141, 3, 12, 22);
    mesas(f, 50, [O[2], O[3], O[4], C[3], S[2]], 142, 5, 30);
    mesas(f, hy + 1, O, 143, 4, 22);
    rockyfield(g, hy, [O[1], O[2], O[3], O[4], S[2]], 145);
    trees(g, th, [[92, 60], [264, 62]]);
    for (const [x, y, w, h] of [[34, 64, 24, 14], [60, 60, 12, 7], [240, 59, 16, 9]] as const) boulder(g, x, y, w, h, O, x);
  },
  ruins({ sky: a, far: f, ground: g }) {
    sky(a, [[0, E[1]]]);
    blockWall(f, hy, [E[0], E[1], E[2], E[3], E[4]], 151);
    // Frise gravée : soleil, lune, étoile, œil.
    const glyphs = [['..y..', 'y.y.y', '.yyy.', 'y.y.y', '..y..'], ['.yyy.', 'yy...', 'yy...', 'yy...', '.yyy.'], ['..y..', '.yyy.', 'yyyyy', '.yyy.', '.y.y.'], ['.yyy.', 'y.y.y', 'yyyyy', 'y.y.y', '.yyy.']];
    rect(f, 0, 33, f.width, 10, E[1]);
    rect(f, 0, 33, f.width, 1, E[4]);
    rect(f, 0, 42, f.width, 1, E[0]);
    for (let i = 0; i < 22; i++) pattern(f, glyphs[i % 4]!, 5 + i * 14, 35, { y: i % 4 === 0 ? Y[2] : S[1] });
    for (const x of [44, 100, 156, 212, 268]) column(f, x, 8, hy + 1, 13, [E[0], E[2], E[3], S[0], S[1]], x === 100);
    for (const x of [72, 128, 240]) torch(f, x, 24, E[3]);
    flooring(g, hy, [E[2], E[3], S[0], S[1]], 155, 'slabs');
    for (let i = 0; i < 5; i++) boulder(g, [36, 84, 230, 256, 112][i]!, [66, 60, 64, 72, 62][i]!, 10 + (i % 3) * 3, 6 + (i % 2) * 2, [E[0], E[1], E[2], E[3], E[4]], i);
  },
  volcano({ sky: a, clouds: n, far: f, ground: g, th }) {
    sky(a, [[0, O[0]], [10, O[1]], [22, O[2]], [34, Y[1]], [45, Y[2]]]);
    clouds(n, [K[1], K[2], E[1]], 161, 6, 12, 30);
    for (const [x, y, m] of [[62, 28, 1.4], [252, 26, 1.3]] as const) peak(f, x, y, hy + 2, m, [K[0], E[0], O[0], O[1]], 0, x);
    // Le cratère et ses coulées.
    peak(f, 158, 12, hy + 2, 1.25, [K[0], K[1], E[1], O[1]], 0, 3);
    rect(f, 150, 12, 17, 5, O[0]);
    rect(f, 151, 13, 15, 3, Y[1]);
    rect(f, 153, 13, 10, 1, Y[3]);
    for (const [x0, dir, len] of [[154, -0.55, 34], [161, 0.35, 28], [158, 0.05, 20]] as const) {
      for (let j = 0; j < len; j++) {
        const x = Math.round(x0 + dir * j + Math.sin(j / 3) * 1.4);
        rect(f, x, 16 + j, 3, 1, Y[1]);
        f.px(x + 1, 16 + j, Y[3]);
      }
    }
    rockyfield(g, hy, [K[0], K[1], K[2], K[3], K[4]], 165, [R[1], Y[1], Y[3]]);
    trees(g, th, [[38, 64], [264, 62]]);
    for (const [x, y, w, h] of [[58, 61, 16, 9], [240, 60, 14, 8]] as const) boulder(g, x, y, w, h, [K[0], K[1], K[2], K[3], K[4]], x);
  },
  ashcoast({ sky: a, clouds: n, far: f, ground: g, th }) {
    sky(a, [[0, K[3]], [12, K[4]], [26, K[5]], [40, C[3]]]);
    clouds(n, [K[2], K[3], K[4]], 171, 6, 12, 34);
    peak(f, 90, 18, 45, 1.5, [K[1], K[2], K[3], K[4]], 0, 7);
    rect(f, 0, 43, f.width, 10, T[1]);
    for (let i = 0; i < 70; i++) rect(f, Math.floor(hash(i, 1, 8) * 300), 44 + Math.floor(hash(i, 2, 8) * 8), 2 + (i % 5), 1, i % 3 ? T[2] : T[3]);
    // Orgues de basalte.
    const organ = (x0: number, n2: number, base: number, top: number) => {
      for (let i = 0; i < n2; i++) {
        const h = top - Math.round(hash(i, x0) * 9);
        rect(g, x0 + i * 6, base - h, 6, h, K[0]);
        rect(g, x0 + i * 6 + 1, base - h + 1, 4, h - 1, K[2]);
        rect(g, x0 + i * 6 + 1, base - h + 1, 1, h - 1, K[4]);
        rect(g, x0 + i * 6 + 1, base - h + 1, 4, 2, K[4]);
      }
    };
    rockyfield(g, hy, [K[1], K[2], K[3], K[4], K[5]], 175, [K[1], R[1], Y[1]]);
    organ(26, 7, 63, 26);
    organ(244, 6, 62, 24);
    trees(g, th, [[84, 61]]);
  },
  snow({ sky: a, clouds: n, far: f, ground: g, th }) {
    sky(a, [[0, W[3]], [12, W[4]], [28, W[5]], [42, K[7]]]);
    clouds(n, WHITE, 181, 5, 12, 30);
    for (const [x, y, m] of [[44, 20, 1.0], [112, 12, 1.15], [184, 24, 1.1], [246, 9, 1.1]] as const) peak(f, x, y, hy + 2, m, [T[0], T[1], T[2], T[3]], 22, x);
    woods(f, wavy(44, 2, 180), [F[0], F[1], T[3], K[7]], 180, 'fir', hy + 1);
    snowfield(g, hy, [T[3], T[4], K[6], K[7]], 185);
    trees(g, th, [[34, 64], [54, 60], [250, 60], [270, 64]]);
    for (const [x, y, w, h] of [[72, 61, 18, 11], [232, 59, 12, 8]] as const) boulder(g, x, y, w, h, T, x, true);
  },
  tundra({ sky: a, clouds: n, far: f, ground: g, th }) {
    sky(a, SOFT);
    clouds(n, GREY, 191, 6, 10, 36);
    hills(f, [[0, 40], [40, 30], [80, 38], [120, 28], [170, 40], [220, 31], [262, 39], [304, 33]], [T[2], T[3], T[4], K[7]], 190);
    hills(f, wavy(46, 3, 192), [F[2], F[3], F[4], S[3]], 192);
    meadow(g, hy, [F[2], F[3], F[4], H[5]], 195, [[C[4], Y[3]], [K[7], Y[2]]], 1.1);
    for (const [cx, cy, rx] of [[120, 74, 22], [40, 84, 16], [214, 92, 34], [250, 70, 18]] as const) for (let y = -4; y <= 4; y++) for (let x = -rx; x <= rx; x++) if ((x / rx) ** 2 + (y / 4) ** 2 < 0.8 + hash(x >> 1, y, cx) * 0.25) g.px(cx + x, cy + y, y > 1 ? T[4] : K[7]);
    trees(g, th, [[36, 63], [256, 61]]);
    boulder(g, 64, 60, 18, 9, T, 8, true);
    foreground(g, [F[1], F[2], F[3], S[1]], 29);
  },
  aurora({ sky: a, far: f, ground: g, th }) {
    sky(a, [[0, W[0]], [22, V[1]], [38, W[1]], [47, W[2]]]);
    stars(a, 70, 40, 7, [W[3], W[5], K[7]]);
    auroras(a, 2);
    for (const [x, y, m] of [[56, 27, 1.2], [132, 32, 1.3], [208, 25, 1.2], [276, 30, 1.2]] as const) peak(f, x, y, hy + 2, m, [K[1], T[0], T[1], T[2]], 9, x);
    woods(f, wavy(46, 2, 200), [K[0], F[0], F[1], T[2]], 200, 'fir', hy + 1);
    snowfield(g, hy, [T[1], T[2], T[3], T[4]], 205);
    trees(g, th, [[36, 64], [58, 60], [262, 62]]);
    boulder(g, 80, 60, 14, 8, T, 6, true);
  },
  storm({ sky: a, clouds: n, far: f, ground: g, th }) {
    sky(a, [[0, K[0]], [10, K[1]], [22, T[0]], [34, T[1]], [45, T[2]]]);
    clouds(n, [K[1], K[2], T[1]], 211, 8, 10, 28);
    for (const [x, y, m] of [[38, 18, 0.8], [84, 27, 0.9], [150, 14, 0.75], [214, 24, 0.85], [262, 12, 0.8]] as const) peak(f, x, y, hy + 2, m, [K[0], K[1], T[0], T[1]], 0, x);
    rockyfield(g, hy, [T[0], T[1], T[2], T[3], T[4]], 215);
    trees(g, th, [[38, 64], [264, 61]]);
    for (const [x, y, w, h] of [[56, 63, 22, 14], [240, 60, 16, 10], [92, 58, 10, 6]] as const) boulder(g, x, y, w, h, th.rock, x);
  },
  city({ sky: a, clouds: n, far: f, ground: g }) {
    sky(a, [[0, T[3]], [14, T[4]], [30, K[6]], [42, S[3]]]);
    clouds(n, [T[3], T[4], K[6]], 221, 4, 12, 26);
    towers(f, hy, [T[2], T[3], T[3], T[4]], [T[4], S[2]], 222, 18, 42, [14, 24]);
    towers(f, hy, [K[0], T[0], T[1], T[2]], [Y[2], Y[3]], 223, 8, 26, [18, 34]);
    // Cheminée d'usine et pylône.
    rect(f, 122, 12, 8, 40, K[0]);
    rect(f, 123, 13, 6, 39, T[1]);
    for (const y of [15, 21]) rect(f, 123, y, 6, 3, R[2]);
    flooring(g, hy, [K[3], K[4], K[5], K[6]], 225, 'tiles');
    rect(g, 0, hy, g.width, 3, K[2]);
    for (let x = 0; x < g.width; x += 9) rect(g, x, hy + 1, 5, 1, Y[2]);
  },
  cave({ sky: a, far: f, ground: g, th }) {
    sky(a, [[0, E[0]]]);
    rockWall(f, hy, [E[0], E[1], E[2], E[3]], 231);
    minePost(f, 118, hy);
    stalactites(f, [E[0], E[0], E[1], E[2]], 233, 14, 14);
    rockyfield(g, hy, [E[0], E[1], E[2], E[3], E[4]], 235);
    for (const [x, y, w, h] of [[34, 64, 22, 13], [58, 60, 12, 7], [254, 63, 22, 13], [238, 59, 10, 6]] as const) boulder(g, x, y, w, h, th.rock, x);
  },
  crystal({ sky: a, far: f, ground: g }) {
    sky(a, [[0, V[0]]]);
    rockWall(f, hy, [K[0], V[0], K[1], V[1]], 241);
    stalactites(f, [V[0], V[1], V[2], V[3]], 242, 13, 18);
    for (const [i, [x, y]] of scatter(9, 34, 300, hy - 4, hy + 1, 243).entries()) stampCrystal(f, x - 8, y - 14, i % 2);
    rockyfield(g, hy, [V[0], K[1], K[2], K[3], K[4]], 245);
    for (const [x, y, v] of [[38, 66, 0], [58, 61, 1], [258, 63, 1], [276, 68, 0], [98, 59, 0]] as const) (boulder(g, x - 9, y, 18, 4, [K[0], K[1], K[2], K[3], K[4]], x), stampCrystal(g, x - 8, y - 15, v));
  },
  forbidden({ sky: a, far: f, ground: g }) {
    sky(a, [[0, K[0]]]);
    rockWall(f, hy, [K[0], K[0], V[0], K[1]], 251);
    stalactites(f, [K[0], V[0], V[1], V[2]], 252, 16, 20);
    // Yeux lumineux des profondeurs.
    for (const [x, y] of [[132, 27], [214, 21], [246, 34], [58, 40]] as const) pattern(f, ['p..p', 'v..v'], x, y, { p: C[4], v: V[3] });
    rockyfield(g, hy, [K[0], V[0], K[1], V[1], V[2]], 255, [V[1], V[2], V[4]]);
    for (const [x, y] of [[40, 63], [62, 59], [98, 61], [240, 60], [262, 64]] as const) pattern(g, ['..aaa..', '.abbba.', 'abcbcba', 'aaaaaaa', '..www..', '..www..', '.wwwww.'], x, y - 6, { a: W[2], b: W[4], c: K[7], w: V[4] });
  },
  tower({ sky: a, far: f, ground: g }) {
    sky(a, [[0, K[0]]]);
    blockWall(f, hy, [K[0], V[0], K[1], K[2], K[3]], 261, [20, 10]);
    for (const x of [62, 142, 222, 286]) archWindow(f, x, 7, 15, 28, [K[0], V[0], K[2], K[3], K[4]], [W[0], V[1], S[3]]);
    orb(f, 142, 17, [[4, S[2]], [3, S[3]]]);
    for (const x of [102, 182, 254]) torch(f, x, 26, V[1]);
    flooring(g, hy, [V[0], K[1], K[2], K[3]], 265, 'slabs');
    for (const x of [36, 90, 240, 262]) candles(g, x, 61 + (x % 3));
    for (const x of [50, 252]) (rect(g, x, 50, 11, 13, K[0]), rect(g, x + 1, 51, 9, 12, T[2]), rect(g, x + 1, 51, 2, 12, T[3]), rect(g, x + 3, 54, 5, 1, T[0]), rect(g, x + 3, 57, 5, 1, T[0]));
  },
  sanctuary({ sky: a, far: f, ground: g }) {
    sky(a, [[0, V[2]]]);
    blockWall(f, hy, [V[1], V[2], V[3], V[4], K[7]], 271, [30, 15]);
    // Rais de lumière qui tombent du vitrail.
    for (let y = 0; y < hy; y++) for (let x = 0; x < f.width; x++) if ((x + y) % 2 === 0 && ((x - 168 + y * 1.1) % 60 + 60) % 60 < 16 && y > 8) f.px(x, y, K[7]);
    prismGlass(f, 142, 22, 18);
    prismGlass(f, 228, 22, 14);
    prismGlass(f, 60, 22, 14);
    for (const x of [100, 184, 270, 22]) column(f, x, 2, hy + 1, 13, [V[1], V[3], V[4], K[6], K[7]]);
    flooring(g, hy, [V[2], V[3], V[4], K[7]], 275, 'tiles');
    rect(g, 0, hy, g.width, 1, Y[1]);
    rect(g, 0, hy + 1, g.width, 1, Y[3]);
  },
  interior({ sky: a, far: f, ground: g }) {
    sky(a, [[0, S[2]]]);
    homeWall(f, hy, [S[1], S[2], S[3]], [E[1], E[2], E[3], E[4], E[5]]);
    for (const x of [128, 214, 46]) windowPane(f, x, 9, 26, 19, [E[1], E[2], E[3], E[4], E[5]], [W[4], K[7], H[3]]);
    shelf(f, 174, hy - 30, 30);
    shelf(f, 86, hy - 30, 30);
    flooring(g, hy, [E[2], E[3], E[4], E[5]], 285, 'boards');
    rect(g, 0, hy, g.width, 2, E[2]);
  },
  lab({ sky: a, far: f, ground: g }) {
    sky(a, [[0, K[5]]]);
    panelWall(f, hy, [K[3], K[4], K[5], K[7]], [W[2], W[4]]);
    screen(f, 120, 12, 34, 24, 2);
    screen(f, 206, 14, 28, 20, 5);
    screen(f, 40, 36, 24, 14, 9);
    // Cuves de verre.
    for (const x of [94, 168, 246]) {
      rect(f, x, 8, 16, hy - 10, T[0]);
      rect(f, x + 1, 13, 14, hy - 20, W[2]);
      rect(f, x + 2, 13, 3, hy - 20, W[4]);
      for (let i = 0; i < 6; i++) f.px(x + 5 + Math.floor(hash(i, x) * 8), 15 + Math.floor(hash(i, x + 1) * 24), W[5]);
      rect(f, x, 8, 16, 1, T[3]);
      rect(f, x, hy - 7, 16, 1, T[3]);
    }
    flooring(g, hy, [K[4], K[5], K[6], K[7]], 295, 'tiles');
    rect(g, 0, hy, g.width, 1, T[1]);
  },
};
