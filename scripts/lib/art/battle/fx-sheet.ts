/** Peint la planche des effets de combat (catalogue : src/ui/battle/fx/catalogue.ts). */
import { PAL } from '../../../../data-src/palette';
import type { Ramp } from '../../../../data-src/world/biomes';
import { FX_NAMES, FX_SHEET, FX_SPRITES, fxCell, type FxName } from '../../../../src/ui/battle/fx/catalogue';
import { Canvas, clump, hash, pattern, rect, type Surface } from '../canvas';
import { insidePolygons, type Point } from '../scenery';
import { at } from './brush';

const { ink: K, grass: H, leaf: F, earth: E, sand: S, ochre: O, stone: T, water: W, red: R, fire: Y, violet: V, skin: C } = PAL;

/** Gris des dessins teintés : le blanc prend la couleur pleine, les gris l'assombrissent. */
const TONE = { white: K[7], light: K[6], mid: K[5], dark: K[4], deep: K[3] };

/** Case en cours : coordonnées locales, rien ne déborde sur les voisines. */
interface Cell extends Surface {
  w: number;
  h: number;
}
type Draw = (s: Cell, frame: number) => void;

const fill = (s: Cell, color: (x: number, y: number) => string | null) => {
  for (let y = 0; y < s.h; y++) for (let x = 0; x < s.w; x++) {
    const c = color(x, y);
    if (c) s.px(x, y, c);
  }
};

/** Polygone plein, avec un contour intérieur. */
function polygon(s: Cell, points: readonly Point[], inner: (x: number, y: number) => string, edge: string): void {
  const inside = (x: number, y: number) => insidePolygons(x + 0.5, y + 0.5, [points]);
  fill(s, (x, y) => (!inside(x, y) ? null : !inside(x - 1, y) || !inside(x + 1, y) || !inside(x, y - 1) || !inside(x, y + 1) ? edge : inner(x, y)));
}

/** Étoile à pointes : rayon extérieur et intérieur alternés. */
function burst(cx: number, cy: number, n: number, outer: (k: number) => number, inner: number, turn = 0): Point[] {
  return Array.from({ length: n * 2 }, (_, i) => {
    const a = (i / (n * 2)) * Math.PI * 2 + turn;
    const r = i % 2 ? inner : outer(i >> 1);
    return [cx + Math.cos(a) * r, cy + Math.sin(a) * r] as const;
  });
}

const impact: Draw = (s, f) => {
  const c = 16;
  if (f === 0) return polygon(s, burst(c, c, 6, () => 8, 3), () => TONE.white, TONE.light);
  if (f === 1) {
    polygon(s, burst(c, c, 9, (k) => (k % 2 ? 11 : 15.5), 6.5, 0.2), (x, y) => (Math.hypot(x - c, y - c) < 6 ? TONE.white : TONE.mid), TONE.dark);
    return;
  }
  // Les pointes se détachent, puis s'éteignent.
  const [r0, r1, n] = f === 2 ? [8, 15, 9] : [12, 15.5, 9];
  for (let k = 0; k < n; k++) {
    const a = (k / n) * Math.PI * 2 + 0.2;
    for (let r = r0; r <= r1 - (k % 2) * 2; r++) {
      const [x, y] = [Math.round(c + Math.cos(a) * r - 0.5), Math.round(c + Math.sin(a) * r - 0.5)];
      s.px(x, y, r > r1 - 3 ? TONE.mid : TONE.white);
      if (f === 2 && r < r1 - 3) s.px(x + 1, y, TONE.light);
    }
  }
};

const puff: Draw = (s, f) => {
  const r = [4, 6.4, 8, 8.6][f]!;
  const balls = [[0, -0.32, 0.62], [-0.42, 0.12, 0.55], [0.44, 0.08, 0.55], [0, 0.34, 0.55]].map(([x, y, k], i) => ({ x: 10 + x! * r, y: 10 + y! * r, r: k! * r, z: i }));
  if (f < 3) return clump(s, 0, 0, balls, [TONE.dark, TONE.mid, TONE.light, TONE.white, TONE.white], f, 0.2);
  const c = new Canvas(s.w, s.h);
  clump(c, 0, 0, balls, [TONE.dark, TONE.mid, TONE.light, TONE.white, TONE.white], f, 0.2);
  // Dernière image : la fumée se troue.
  fill(s, (x, y) => ((c.get(x, y) & 0xff) !== 0 && hash(x >> 1, y >> 1, 4) > 0.46 ? (hash(x >> 1, y >> 1, 5) > 0.5 ? TONE.light : TONE.mid) : null));
};

/** Balafre en arc, de haut à droite vers le bas à gauche. */
function cut(s: Cell, from: number, to: number, offset: number, width: number): void {
  for (let i = 0; i <= 160; i++) {
    const t = i / 160;
    if (t < from || t > to) continue;
    const x = 32 - t * 28 + offset;
    const y = 3 + t * 29 + Math.sin(t * Math.PI) * 4 - offset * 0.2;
    const w = Math.max(1, Math.sin(((t - from) / (to - from)) * Math.PI) * width);
    for (let q = -w; q <= w; q += 0.5) {
      const d = Math.abs(q) / w;
      s.px(Math.round(x + q * 0.72), Math.round(y + q * 0.7), d > 0.72 ? TONE.dark : d > 0.4 ? TONE.light : TONE.white);
    }
  }
}
const SWEEP = [[0, 0.45], [0, 0.95], [0.3, 1], [0.72, 1]] as const;

const slash: Draw = (s, f) => cut(s, SWEEP[f]![0], SWEEP[f]![1], 0, 3.2);
const claw: Draw = (s, f) => {
  for (const [k, o] of [-9, 0, 9].entries()) cut(s, SWEEP[f]![0], Math.min(1, SWEEP[f]![1] - (k === 1 ? 0 : 0.06)), o, k === 1 ? 2.3 : 1.8);
};

const fangs: Draw = (s) => {
  // Mâchoire du haut (retournée pour celle du bas).
  rect(s, 1, 0, 32, 3, TONE.dark);
  rect(s, 2, 0, 30, 2, TONE.mid);
  for (const [x, w, h] of [[2, 7, 13], [9, 5, 7], [14, 6, 9], [20, 5, 7], [25, 7, 13]] as const) {
    for (let j = 0; j < h; j++) {
      const half = ((h - j) / h) * (w / 2);
      for (let i = 0; i < w; i++) {
        const d = Math.abs(i + 0.5 - w / 2);
        if (d <= half) s.px(x + i, 2 + j, d > half - 1 ? TONE.dark : i < w / 2 ? TONE.white : TONE.light);
      }
    }
  }
};

const crescent: Draw = (s, f) =>
  fill(s, (x, y) => {
    const a = Math.hypot(x - 1 + f, y - 11.5);
    const b = Math.hypot(x + 6 - f, y - 11.5);
    if (a > 12 || b < 13.4) return null;
    return a > 11 ? TONE.mid : b < 14.6 ? TONE.dark : TONE.white;
  });

const orb: Draw = (s, f) =>
  fill(s, (x, y) => {
    const d = Math.hypot(x - 8.5, y - 8.5);
    const glow = Math.hypot(x - 6.5, y - 6.5);
    if (d > (f ? 8.8 : 8)) return null;
    if (d > 7) return (x + y + f) % 2 ? TONE.dark : null;
    return d > 6 ? TONE.dark : glow < 2.4 ? TONE.white : d < 4 ? TONE.light : TONE.mid;
  });

const glint: Draw = (s, f) => {
  const r = [2, 5, 3][f]!;
  for (let i = -r; i <= r; i++) {
    const c = Math.abs(i) > r - 2 ? TONE.mid : TONE.white;
    if (f < 2) (s.px(5 + i, 5, c), s.px(5, 5 + i, c));
    else (s.px(5 + i, 5 + i, c), s.px(5 + i, 5 - i, c));
  }
  if (f === 1) for (const [x, y] of [[4, 4], [6, 4], [4, 6], [6, 6]] as const) s.px(x, y, TONE.light);
};

const spark: Draw = (s, f) => {
  const paths = [
    [[1, 7], [5, 3], [6, 8], [12, 5]],
    [[2, 2], [6, 6], [5, 9], [11, 12]],
    [[3, 12], [6, 7], [9, 8], [11, 1]],
  ] as const;
  const path = paths[f]!;
  for (let i = 0; i + 1 < path.length; i++) {
    const [[x0, y0], [x1, y1]] = [path[i]!, path[i + 1]!];
    for (let k = 0; k <= 10; k++) {
      const [x, y] = [Math.round(x0 + ((x1 - x0) * k) / 10), Math.round(y0 + ((y1 - y0) * k) / 10)];
      s.px(x, y + 1, TONE.mid);
      s.px(x, y, TONE.white);
    }
  }
};

/** Éclat de prisme, taillé en losange allongé. */
const shard: Draw = (s, f) => {
  const pts: Point[] = f === 0 ? [[4.5, 0], [9, 5], [4.5, 16], [0, 5]] : [[2, 1], [8.5, 4], [6, 14], [0, 9]];
  polygon(s, pts, (x, y) => (x < 4 ? (y < 6 ? TONE.white : TONE.light) : y < 6 ? TONE.light : TONE.mid), TONE.dark);
};

const LEAF = [
  ['.......dd..', '....ddllgd.', '..ddllgggd.', '.dllggGgd..', 'dlgGGggd...', 'dgggggd....', '.dddd......'],
  ['...ddd.....', '..dllgd....', '.dlggGd....', '.dlgGgd....', '.dggGgd....', '..dgggd....', '...dgd.....', '....d......'],
  ['..dd.......', '.dglldd....', '.dgggllldd.', '..dgGGgggld', '...dddggGgd', '......dddd.'],
  ['...........', '.ddddddd...', 'dlllllggdd.', 'dgGGGGGGggd', '.dggggggdd.', '..dddddd...'],
] as const;

const FIST = [
  '....kkkkkkkk.......', '..kkfffkffffkkk....', '.kfffffkfffkfffk...', '.kfffffkfffkfffkkk.', 'kFffFffkfffkfffkffk', 'kFfFFFFkFFfkFffkffk', 'kFkkkkkkkkFkkFkkfFk',
  'kFfffffffFkkFkkkFFk', 'kFFffffffFkFFFFFFFk', '.kkkkkkkkkFFFFFFFFk', '.kFFFFFFFFFFFFFFFk.', '..kFFFFFFFFFFFFFk..', '...kkFFFFFFFFFkk...', '....kbbbbbbbbbk....', '....kbBBBBBBBbk....', '.....kkkkkkkkk.....',
] as const;

const FEATHER = [
  ['.........dddd..', '.....dddlllwd..', '...ddllwwwwwd..', '.ddlwwwwwwwd...', 'dgggggggggd....', 'd.ddwwwwdd.....', '....dddd.......'],
  ['...............', '..ddddddddd....', '.dllwwwwwwwdd..', 'dgggggggggggwd.', '.dwwwwwwwwwwd..', '..ddddddddd....'],
  ['.dddd..........', '.dwllddd.......', '.dwwwwwlldd....', '..dwwwwwwwldd..', '...dggggggggggd', '....ddwwwwdd...', '......dddd.....'],
] as const;

const BUG = [
  ['.kw...wk.', '.wwk.kww.', '..wkgkw..', '..kgGgk..', '.kkGgGkk.', '..kgGgk..', '...kkk...'],
  ['.........', '..kk.kk..', '.wwkgkww.', 'wwkgGgkww', '.kkGgGkk.', '..kgGgk..', '...kkk...'],
] as const;

const NOTE = [
  ['....kkkkk..', '....kwwwwk.', '....kwkkwk.', '....kwk.kwk', '....kwk..k.', '....kwk....', '....kwk....', '.kkkkwk....', 'kwwwwwk....', 'kwwwwwk....', '.kwwwk.....', '..kkk......'],
  ['..kkkkkkkk.', '..kwwwwwwk.', '..kwkkkkwk.', '..kwk..kwk.', '..kwk..kwk.', '..kwk..kwk.', '.kkwk.kkwk.', 'kwwwkkwwwk.', 'kwwwkkwwwk.', '.kkk..kkk..'],
] as const;

const HEART = [
  ['..kkk.kkk..', '.kpppkpppk.', 'kpwwpppppPk', 'kpwppppppPk', 'kppppppppPk', '.kpppppPPk.', '..kpppPPk..', '...kpPPk...', '....kPk....', '.....k.....'],
  ['...........', '...kk.kk...', '..kppkppk..', '.kpwppppPk.', '.kppppppPk.', '..kppppPk..', '...kppPk...', '....kPk....', '.....k.....'],
] as const;

/** Sphère : turquoise en haut et en bas, croix dorée, comme dans les menus. */
function ball(s: Cell, tilt: number, open: boolean, sealed: boolean): void {
  const c = 7;
  fill(s, (x, y) => {
    const [dx, dy] = [x - c, y - c];
    const lift = open && dy < 0 ? 2 : 0;
    const py = dy + lift;
    const d = Math.hypot(dx, open ? (dy < 0 ? py : dy) : dy);
    if (d > 6.6) return null;
    if (open && Math.abs(dy + 0.5) < 1.5) return Math.abs(dx) < 5 ? K[7] : K[0];
    if (d > 5.6) return K[0];
    const [u, v] = [dx * Math.cos(tilt) + dy * Math.sin(tilt), -dx * Math.sin(tilt) + dy * Math.cos(tilt)];
    if (Math.hypot(u, v) < 1.6) return sealed ? K[7] : Y[3];
    if (Math.hypot(u, v) < 2.6) return K[0];
    if (Math.abs(u) < 0.9 || Math.abs(v) < 0.9) return dx + dy > 4 ? Y[1] : Y[2];
    if (sealed) return dx + dy > 3 ? T[1] : dx + dy < -5 ? T[3] : T[2];
    return dx + dy > 3 ? F[1] : dx + dy < -5 ? K[7] : dx + dy < -2 ? F[4] : F[3];
  });
}

/** Flamme : goutte retournée dont la pointe se couche, du rouge au blanc. */
function flame(ramp: Ramp): Draw {
  return (s, f) => {
    const lean = [-1.6, 0.6, 1.8, -0.4][f]!;
    const h = [16, 17.4, 15.4, 17][f]!;
    const inside = (x: number, y: number, k: number) => {
      const t = (17 - y) / (h * k);
      if (t < 0 || t > 1) return false;
      const half = 6 * k * Math.sin(Math.PI * Math.min(1, t * 0.86 + 0.16)) ** 0.8 * (1 - t * 0.35);
      const cx = 6.5 + lean * t * t + Math.sin(t * 5 + f * 1.6) * 0.8 * t;
      return Math.abs(x - cx) <= half;
    };
    fill(s, (x, y) => (inside(x, y, 0.36) ? at(ramp, 4) : inside(x, y, 0.58) ? at(ramp, 3) : inside(x, y, 0.8) ? at(ramp, 2) : inside(x, y, 1) ? at(ramp, inside(x, y, 0.92) ? 1 : 0) : null));
  };
}

const splash: Draw = (s, f) => {
  const [rx, h] = [[8, 9], [12, 16], [14, 12], [15, 5]][f] as [number, number];
  // Couronne d'eau : colonnes en cloche, gouttes au-dessus, écume au pied.
  for (let i = -rx; i <= rx; i++) {
    const t = Math.abs(i) / rx;
    const col = Math.round(h * (0.35 + 0.65 * Math.abs(Math.sin(t * 4.4 + 0.5))) * (f === 3 ? 0.7 : 1) * (1 - t * 0.25));
    for (let j = 0; j < col; j++) if (f < 2 || hash(i, j >> 1, f) > (f === 3 ? 0.5 : 0.22)) s.px(16 + i, 19 - j, j > col - 2 ? K[7] : j > col * 0.6 ? W[5] : i < 0 ? W[4] : W[3]);
  }
  for (let i = -rx - 1; i <= rx + 1; i++) (s.px(16 + i, 20, i % 3 ? K[7] : W[5]), Math.abs(i) < rx && s.px(16 + i, 21, W[3]));
  for (let k = 0; k < 7; k++) if (f > 0) rect(s, 4 + k * 4, Math.max(0, 6 - h / 3 + hash(k, f) * 8), 1, 2, W[5]);
};

const bubble: Draw = (s, f) => {
  if (f === 2) {
    for (const [x, y] of [[5, 0], [1, 2], [9, 2], [0, 6], [10, 6], [3, 10], [7, 10]] as const) s.px(x, y, V[3]);
    return;
  }
  const r = f ? 5 : 3.6;
  fill(s, (x, y) => {
    const d = Math.hypot(x - 5, y - 5);
    return d > r + 0.3 ? null : d > r - 0.8 ? V[1] : Math.hypot(x - 3.6, y - 3.4) < 1.1 ? K[7] : d > r - 1.8 ? V[3] : V[2];
  });
};

const bolt: Draw = (s, f) => {
  // Trois tronçons qui s'enchaînent : ils commencent et finissent au milieu.
  const paths = [
    [[11, 0], [5, 9], [12, 10], [7, 18], [13, 19], [11, 24]],
    [[11, 0], [17, 8], [10, 10], [16, 17], [9, 18], [11, 24]],
    [[11, 0], [8, 6], [14, 8], [4, 16], [12, 17], [11, 24]],
  ] as const;
  const path = paths[f]!;
  const layer = (w: number, color: string) => {
    for (let i = 0; i + 1 < path.length; i++) {
      const [[x0, y0], [x1, y1]] = [path[i]!, path[i + 1]!];
      const n = Math.max(Math.abs(x1 - x0), Math.abs(y1 - y0)) * 2;
      for (let k = 0; k <= n; k++) for (let q = -w; q <= w; q++) s.px(Math.round(x0 + ((x1 - x0) * k) / n) + q, Math.min(23, Math.round(y0 + ((y1 - y0) * k) / n)), color);
    }
  };
  layer(3, Y[1]);
  layer(2, Y[2]);
  layer(1, Y[3]);
  layer(0, K[7]);
};

const icicle: Draw = (s) => polygon(s, [[1, 0], [8, 0], [8.5, 5], [4.6, 18], [0.5, 5]], (x, y) => (x < 3 ? K[7] : x < 5 ? W[5] : y < 8 ? W[4] : W[3]), W[2]);

/** Cristaux de glace qui poussent. */
const crystal: Draw = (s, f) => {
  const k = [0.45, 0.8, 1][f]!;
  const one = (cx: number, h: number, half: number, lean: number) => {
    const H2 = Math.round(h * k);
    for (let j = 0; j < H2; j++) {
      const w = Math.min(half, H2 - j - 1);
      const x = cx + Math.round((j / h) * lean);
      for (let i = -w; i <= w; i++) s.px(x + i, 25 - j, Math.abs(i) === w ? W[2] : i < 0 ? (j > H2 - half * 2 ? K[7] : W[5]) : i === 0 ? W[4] : W[3]);
    }
  };
  one(5, 14, 2, -3);
  one(17, 16, 2, 3);
  one(11, 25, 4, 0);
};

const flake: Draw = (s, f) => {
  const rows = f
    ? ['...........', '.....w.....', '..w..w..w..', '...w.w.w...', '....www....', '.wwwwbwwww.', '....www....', '...w.w.w...', '..w..w..w..', '.....w.....']
    : ['....w.w....', '.....w.....', '.w...w...w.', '..w..w..w..', 'w..wwbww..w', '.wwwbbbwww.', 'w..wwbww..w', '..w..w..w..', '.w...w...w.', '.....w.....', '....w.w....'];
  pattern(s, rows, 0, 0, { w: K[7], b: W[4] });
};

const sludge: Draw = (s, f) => {
  const stretch = [1, 1.15, 0.86][f]!;
  fill(s, (x, y) => {
    const d = Math.hypot((x - 7) / (6.4 * stretch), (y - 6.4) / (5.6 / stretch));
    if (d > 1) return null;
    return d > 0.82 ? V[0] : Math.hypot(x - 4.6, y - 3.8) < 1.3 ? K[7] : y > 8.5 ? V[1] : (x + y * 2) % 7 === 0 ? H[3] : V[2];
  });
};

const splat: Draw = (s, f) => {
  const r = f ? 14 : 11;
  fill(s, (x, y) => {
    const a = Math.atan2((y - 9) * 2, x - 15);
    const edge = r * (0.72 + 0.28 * Math.sin(a * 7 + f));
    const d = Math.hypot(x - 15, (y - 9) * 2);
    return d > edge ? null : d > edge - 1.6 ? V[0] : y < 7 && x < 15 ? V[3] : hash(x >> 1, y >> 1, 3) > 0.86 ? H[3] : V[2];
  });
};

function stone(ramp: Ramp, seed: number): Draw {
  return (s, f) => {
    const n = 7;
    const [cx, cy] = [s.w / 2, s.h / 2];
    const pts = Array.from({ length: n }, (_, i) => {
      const a = (i / n) * Math.PI * 2 + f * 0.6;
      const r = 0.84 + hash(i, seed + f) * 0.16;
      return [cx + Math.cos(a) * r * (s.w / 2), cy + Math.sin(a) * r * (s.h / 2)] as const;
    });
    polygon(s, pts, (x, y) => {
      const v = (x - cx) / s.w + (y - cy) / s.h + (hash(x >> 1, y >> 1, seed) - 0.5) * 0.24;
      return at(ramp, v < -0.26 ? 4 : v < 0.02 ? 3 : v < 0.28 ? 2 : 1);
    }, at(ramp, 0));
  };
}

/** Pic de roche qui jaillit du sol : trois lames taillées. */
const spike: Draw = (s, f) => {
  const k = [0.4, 0.75, 1][f]!;
  const blade = (x0: number, x1: number, tipX: number, h: number) => {
    const top = 28 - h * k;
    const mid = (x0 + x1) / 2;
    polygon(s, [[x0, 28], [tipX - 0.6, top], [tipX + 0.8, top], [x1, 28]], (x, y) => {
      const spine = mid + ((tipX - mid) * (28 - y)) / (28 - top);
      return x < spine - 1 ? E[4] : x < spine + 1 ? E[3] : E[2];
    }, E[0]);
  };
  blade(0, 8, 2, 15);
  blade(10, 18, 16, 18);
  blade(3, 15, 9, 28);
};

const web: Draw = (s) => {
  const c = 16.5;
  fill(s, (x, y) => {
    const [dx, dy] = [x - c, y - c];
    const r = Math.hypot(dx, dy);
    if (r > 16.5) return null;
    const a = ((Math.atan2(dy, dx) / Math.PI) * 4 + 8) % 1;
    const spoke = Math.min(a, 1 - a) * r * 0.8 < 0.55;
    const sag = r / (0.92 + Math.abs(a - 0.5) * 0.16);
    return spoke ? K[7] : Math.abs((sag % 5) - 2.5) < 0.5 ? K[6] : null;
  });
};

/** Spectre : une capuche vide, deux lueurs, un voile qui s'effiloche. */
const ghost: Draw = (s, f) => {
  const half = (y: number) => (y < 10 ? Math.sqrt(Math.max(0, 81 - (y - 10) ** 2)) : 9 + (y - 10) * 0.18);
  const hem = (x: number) => 22 + Math.sin(x * 1.1 + f * 2.6) * 3 + (x % 5 === f ? -3 : 0);
  fill(s, (x, y) => {
    const d = Math.abs(x - 13.5);
    if (y < 1 || d > half(y) || y > hem(x)) return null;
    const hood = Math.hypot((x - 13.5) / 5.6, (y - 11) / 6);
    if (hood < 1) return K[0];
    if (d > half(y) - 1.4 || y > hem(x) - 1.4) return W[0];
    return hood < 1.22 ? W[1] : x < 10 ? T[3] : x < 16 ? T[2] : T[1];
  });
  for (const x of [10, 15]) {
    rect(s, x, f ? 11 : 10, 3, f ? 1 : 2, W[4]);
    s.px(x + 1, f ? 11 : 10, K[7]);
  }
};

const gear: Draw = (s, f) =>
  fill(s, (x, y) => {
    const [dx, dy] = [x - 9, y - 9];
    const r = Math.hypot(dx, dy);
    const a = ((Math.atan2(dy, dx) / (Math.PI * 2)) * 8 + 8 + (f ? 0.5 : 0)) % 1;
    const edge = a > 0.25 && a < 0.75 ? 9 : 6.8;
    if (r > edge || r < 2.4) return null;
    return r > edge - 1 || r < 3.4 ? T[0] : dx + dy < -4 ? K[7] : dx + dy > 5 ? T[2] : T[3];
  });

/** Plaque hexagonale d'un bouclier. */
const plate: Draw = (s) => polygon(s, [[4, 0.5], [11, 0.5], [15, 7.5], [11, 14.5], [4, 14.5], [0, 7.5]], (x, y) => (x + y < 9 ? K[7] : x + y < 16 ? T[4] : T[3]), T[1]);

const eye: Draw = (s, f) => {
  const half = [2, 7, 7][f]!;
  fill(s, (x, y) => {
    const lid = half * (1 - ((x - 13.5) / 14) ** 2);
    const dy = y - 7.5;
    if (Math.abs(dy) > lid) return null;
    if (Math.abs(dy) > lid - 1.2) return V[0];
    const r = Math.hypot(x - 13.5, dy);
    return r < (f === 2 ? 1.4 : 2) ? K[7] : r < 3.4 ? V[1] : r < 5.6 ? C[4] : r < 6.6 ? V[2] : K[7];
  });
};

const DRAW: Record<FxName, Draw> = {
  impact,
  puff,
  slash,
  claw,
  fangs,
  crescent,
  orb,
  glint,
  spark,
  shard,
  arrow: (s) => pattern(s, ['....k....', '...kwk...', '..kwwwk..', '.kwwwwwk.', 'kwwwwwwmk', 'kkkwwmkkk', '..kwwmk..', '..kwwmk..', '..kwwmk..', '..kwmmk..', '..kkkkk..'], 0, 0, { k: TONE.deep, w: TONE.white, m: TONE.mid }),
  plus: (s) => pattern(s, ['..kkkkk..', '..kwwwk..', 'kkkwwwkkk', 'kwwwwwwwk', 'kwwwwwwmk', 'kwwwwwmmk', 'kkkwwmkkk', '..kwmmk..', '..kkkkk..'], 0, 0, { k: TONE.deep, w: TONE.white, m: TONE.mid }),
  star: (s, f) => polygon(s, burst(5.5, 5.8, 5, () => (f ? 4 : 5.8), f ? 1.8 : 2.6, -Math.PI / 2), (x, y) => (x + y < 11 ? TONE.white : TONE.light), TONE.dark),
  note: (s, f) => pattern(s, NOTE[f]!, 0, 0, { k: TONE.deep, w: TONE.white }),
  flame: flame([R[1], Y[0], Y[1], Y[2], Y[3]]),
  flameDragon: flame([V[0], V[1], V[2], W[3], W[5]]),
  flameGhost: flame([K[0], V[0], V[1], V[2], V[4]]),
  drop: (s, f) => pattern(s, f ? ['.......', '...b...', '..bcb..', '..bcb..', '.bcwdb.', '.bcddb.', '..bbb..'] : ['...b...', '...b...', '..bcb..', '..bcb..', '.bcwdb.', '.bwcdb.', '.bccdb.', '..bbb..'], 0, 0, { b: W[1], c: W[4], d: W[3], w: K[7] }),
  splash,
  bubble,
  leaf: (s, f) => pattern(s, LEAF[f]!, 0, 0, { d: H[0], l: H[4], g: H[3], G: H[2] }),
  bolt,
  icicle,
  crystal,
  flake,
  fist: (s) => pattern(s, FIST, 0, 0, { k: K[0], f: C[3], F: C[2], b: R[2], B: R[1] }),
  sludge,
  splat,
  clod: stone([E[0], E[1], E[2], E[3], E[4]], 3),
  spike,
  rock: stone([E[0], O[0], E[2], S[0], S[1]], 11),
  pebble: stone([E[0], E[1], E[2], S[0], S[1]], 17),
  feather: (s, f) => pattern(s, FEATHER[f]!, 0, 0, { d: T[1], l: W[4], w: K[7], g: T[3] }),
  bug: (s, f) => pattern(s, BUG[f]!, 0, 0, { k: K[0], w: W[5], g: H[4], G: H[2] }),
  web,
  ghost,
  gear,
  plate,
  eye,
  heart: (s, f) => pattern(s, HEART[f]!, 0, 0, { k: R[0], p: C[4], P: R[2], w: K[7] }),
  coin: (s, f) =>
    fill(s, (x, y) => {
      const half = [3.8, 2.6, 0.9, 2.6][f]!;
      const d = Math.hypot((x - 3.5) / half, (y - 3.5) / 3.8);
      return d > 1.06 ? null : d > 0.8 ? Y[0] : x < 3.5 ? Y[3] : Y[2];
    }),
  zed: (s) => pattern(s, ['kkkkkkk', 'kwwwwwk', 'kkkkwk.', '..kwk..', '.kwkkkk', 'kwwwwwk', 'kkkkkkk'], 0, 0, { k: K[1], w: W[5] }),
  ball: (s, f) => ball(s, [0, -0.42, 0.42, 0, 0][f]!, f === 3, f === 4),
};

export function paintFxSheet(): Canvas {
  const sheet = new Canvas(FX_SHEET.width, FX_SHEET.height);
  for (const name of FX_NAMES) {
    const { w, h, frames } = FX_SPRITES[name];
    for (let f = 0; f < frames; f++) {
      const { x: ox, y: oy } = fxCell(name, f);
      DRAW[name]({ w, h, px: (x, y, color) => x >= 0 && y >= 0 && x < w && y < h && sheet.px(ox + Math.floor(x), oy + Math.floor(y), color) }, f);
    }
  }
  return sheet;
}
