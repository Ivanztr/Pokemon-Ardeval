/**
 * Arbres et cristaux : 16 pixels au sol, une dizaine de pixels au-dessus de leur case.
 * `short` : petite variante qui ne dépasse pas, quand la case du dessus porte un objet à montrer.
 */
import { PAL } from '../../../data-src/palette';
import type { BiomeTheme } from '../../../data-src/world/biomes';
import { TILE, clump, hash, pattern, rect, type Ball, type Surface } from './canvas';
import type { Stage } from './stage';

const { ink: K, earth: E, stone: T, sand: S, skin: C, leaf: F } = PAL;

const ball = (x: number, y: number, r: number, z: number): Ball => ({ x, y, r, z });

/** Deux silhouettes de feuillu, pour que les forêts ne soient pas quadrillées. */
const CROWNS: ReadonlyArray<readonly Ball[]> = [
  [ball(8, -4, 6.2, 0), ball(3.8, 0, 5.3, 1), ball(12.2, 0.4, 5.3, 1), ball(8, 3.5, 6, 2), ball(3.6, 6, 4.3, 3), ball(12.4, 6, 4.3, 3)],
  [ball(8.6, -5, 5.6, 0), ball(3.6, -1, 5, 1), ball(12.6, -0.6, 4.9, 1), ball(7.4, 2.6, 6.2, 2), ball(3.4, 6.2, 4.2, 3), ball(11.8, 6.2, 4.8, 3)],
  [ball(7.4, -3.4, 6, 0), ball(3.8, 0.8, 5.2, 1), ball(12, -0.4, 5.4, 1), ball(8.4, 4, 6, 2), ball(3.8, 5.6, 4.4, 3), ball(12.2, 6.4, 4.2, 3)],
];
const SMALL_CROWN: readonly Ball[] = [ball(8, 4.4, 4.4, 0), ball(4.2, 6.4, 3.8, 1), ball(11.8, 6.4, 3.8, 1), ball(8, 8.4, 4.6, 2)];

function trunk(s: Surface, x: number, y: number, th: BiomeTheme): void {
  const [d, m, l] = th.trunk as [string, string, string];
  rect(s, x + 5, y + 8, 6, 7, d);
  rect(s, x + 6, y + 8, 4, 6, m);
  rect(s, x + 6, y + 9, 2, 5, l);
  s.px(x + 4, y + 14, d);
  s.px(x + 11, y + 14, d);
}

function leafy(s: Surface, x: number, y: number, th: BiomeTheme, v: number, short: boolean): void {
  trunk(s, x, y, th);
  clump(s, x, y, short ? SMALL_CROWN : CROWNS[v % 3]!, th.leaf, v, 0.5);
  if (th.tree === 'jungle' && !short) {
    // Lianes et fruits.
    for (const [dx, dy, n] of [[2, 9, 4], [13, 8, 5]] as const) for (let i = 0; i < n; i++) s.px(x + dx, y + dy + i, th.leaf[i === n - 1 ? 4 : 1]!);
    if (v % 2) {
      s.px(x + 5, y + 5, PAL.red[2]);
      s.px(x + 11, y + 2, PAL.red[2]);
    }
  }
  if (th.tree === 'blossom') for (const [dx, dy] of [[3, 13], [12, 12], [6, 15]] as const) s.px(x + dx, y + dy, th.leaf[3]!);
}

/** Saule des marais : une couronne d'où tombent des rideaux de feuilles. */
function willow(s: Surface, x: number, y: number, th: BiomeTheme, v: number, short: boolean): void {
  const L = th.leaf;
  trunk(s, x, y, th);
  const top = short ? 3 : -6;
  const drop = short ? 5 : 11;
  for (let i = 0; i < 16; i++) {
    const d = Math.abs(i - 7.5) / 8;
    const start = top + Math.round(d * d * 6);
    const end = start + drop + Math.round(hash(i >> 1, v, 91) * 4) - (i % 3 === 0 ? 2 : 0);
    for (let j = start; j <= end; j++) {
      const edge = j === start || j === end || i === 0 || i === 15;
      const strand = i % 3;
      s.px(x + i, y + j, edge ? L[0]! : j < start + 3 ? (i < 9 ? L[3]! : L[2]!) : strand === 0 ? L[1]! : strand === 1 && i < 10 ? L[3]! : L[2]!);
    }
  }
}

function palm(s: Surface, x: number, y: number, th: BiomeTheme, short: boolean): void {
  const L = th.leaf;
  const lift = short ? 6 : 0;
  for (let j = lift; j < 18; j++) {
    const c = x + 7 + Math.round(Math.sin(j / 7) * 2);
    rect(s, c - 1, y - 3 + j, 4, 1, E[1]);
    s.px(c, y - 3 + j, j % 3 ? E[3] : E[2]);
    s.px(c + 1, y - 3 + j, j % 3 ? E[4] : E[3]);
  }
  const cy = y - 5 + lift;
  const frond = (dx: number, dy: number, len: number, fall: number) => {
    for (let i = 0; i <= len; i++) {
      const t = i / len;
      const fx = Math.round(x + 8 + dx * i);
      const fy = Math.round(cy + (short ? 0.4 : 1) * dy * i + fall * t * t * 6);
      const thick = 4 - Math.round(t * 2);
      for (let q = 0; q < thick; q++) s.px(fx, fy + q, L[4 - q]!);
      if (i % 2) s.px(fx, fy + thick, L[0]!);
    }
  };
  frond(-0.6, -0.9, 7, 1);
  frond(0.6, -0.9, 7, 1);
  frond(-0.9, -0.45, 9, 1.4);
  frond(0.9, -0.45, 9, 1.4);
  frond(-0.9, 0.1, 9, 1.3);
  frond(0.9, 0.1, 9, 1.3);
  rect(s, x + 7, cy + 2, 2, 2, E[1]);
  s.px(x + 7, cy + 2, E[3]);
}

function cactus(s: Surface, x: number, y: number, th: BiomeTheme, short: boolean): void {
  const L = th.leaf;
  const top = short ? 1 : -8;
  const stem = (cx: number, y0: number, y1: number, r: number) => {
    for (let j = y0; j <= y1; j++) {
      for (let i = -r; i <= r; i++) {
        if (j - y0 < 2 && Math.abs(i) > r - (2 - (j - y0))) continue;
        const edge = Math.abs(i) === r || j === y0;
        s.px(x + cx + i, y + j, edge ? L[0]! : i < 0 ? L[3]! : i === 0 ? L[2]! : L[1]!);
      }
    }
  };
  rect(s, x + 3, y + 7, 10, 3, L[1]!);
  rect(s, x + 3, y + 9, 10, 1, L[0]!);
  stem(3, short ? 3 : 0, 9, 2);
  stem(13, short ? 4 : 2, 9, 2);
  stem(8, top, 14, 3);
  s.px(x + 7, y + top - 1, C[4]);
  s.px(x + 8, y + top - 1, C[5]);
  s.px(x + 8, y + top - 2 + (short ? 1 : 0), C[4]);
  for (const [a, b] of [[6, -3], [8, 1], [6, 5], [8, 9], [2, 5], [13, 6]] as const) if (b > top + 1) s.px(x + a, y + b, S[3]);
}

function fir(s: Surface, x: number, y: number, th: BiomeTheme, short: boolean): void {
  const L = th.leaf;
  rect(s, x + 6, y + 10, 4, 5, th.trunk[1]!);
  rect(s, x + 7, y + 10, 1, 4, th.trunk[2]!);
  const tier = (top: number, bottom: number, half: number) => {
    for (let j = top; j <= bottom; j++) {
      const r = Math.round(((j - top) / (bottom - top)) * half);
      const lim = r - (j === bottom ? 1 : 0);
      for (let i = -lim; i <= lim; i++) {
        if (j === bottom && (i + 40) % 3 === 0) continue;
        const edge = Math.abs(i) >= lim || j === bottom;
        let c = edge ? L[0]! : i < -r * 0.2 ? L[2]! : L[1]!;
        if (!edge && !th.snow && i < -r * 0.45) c = L[3]!;
        if (th.snow && !edge && (j - top) / (bottom - top) < 0.55 + hash(i, j, 5) * 0.2 && i < r * 0.55) c = i < 0 ? K[7] : T[4];
        s.px(x + 8 + i, y + j, c);
      }
    }
  };
  if (short) {
    tier(5, 12, 7);
    tier(0, 7, 5);
    return;
  }
  tier(1, 12, 8);
  tier(-5, 6, 7);
  tier(-11, 0, 5);
}

const BURNT = [
  '....k.......k...', '....kk.....kk...', '.k...kk....k....', '.kk...kk..kk....', '..kk..kmk.k...k.', '...kk.kmkkk..kk.',
  '....kkkmkk..kk..', '......kmmk.kk...', '......kmmkkk....', '......klmmk.....', '......klmk......', '......klmk......',
  '......klmk......', '.....kllmkk.....', '....kklmmmkk....',
];

/** Dessin d'un arbre du biome, le coin de sa case en (x, y) ; `v` : variante. */
export function stampTree(s: Surface, x: number, y: number, th: BiomeTheme, v: number, short = false): void {
  switch (th.tree) {
    case 'palm':
      palm(s, x, y, th, short);
      break;
    case 'cactus':
      cactus(s, x, y, th, short);
      break;
    case 'fir':
      fir(s, x, y, th, short);
      break;
    case 'burnt':
      pattern(s, BURNT, x, y, { k: K[0], m: th.leaf[1]!, l: th.leaf[3]! }, v === 1);
      break;
    case 'willow':
      willow(s, x, y, th, v, short);
      break;
    default:
      leafy(s, x, y, th, v, short);
  }
}

/** Arbre d'une case, selon le biome. */
export function paintTree(st: Stage, tx: number, ty: number): void {
  const x = tx * TILE;
  const y = ty * TILE;
  st.shadow(x + 9, y + 15, 10, 4);
  stampTree(st.raised(tx, ty), x, y, st.theme, st.variant(tx, ty, 3, 101), !st.canRise(tx, ty));
}

/** Arbuste à couper : buisson fin et clair, à part des arbres. */
export function paintCutBush(s: Surface, x: number, y: number, th: BiomeTheme): void {
  rect(s, x + 7, y + 10, 2, 5, th.trunk[0]!);
  s.px(x + 7, y + 11, th.trunk[2]!);
  const ramp = th.tree === 'round' || th.tree === 'jungle' ? [PAL.grass[0], PAL.grass[2], PAL.grass[3], PAL.grass[4], PAL.grass[5]] : [F[0], PAL.grass[1], PAL.grass[2], PAL.grass[3], PAL.grass[4]];
  clump(s, x, y, [ball(8, 4.6, 3.6, 0), ball(4.6, 7.4, 3.4, 1), ball(11.4, 7.4, 3.4, 1), ball(8, 8.6, 3.6, 2)], ramp, 4, 0.5);
}

/** Aiguilles de cristal : trois prismes, un reflet chacun. */
export function stampCrystal(s: Surface, x: number, y: number, v: number, short = false): void {
  const R = v ? [PAL.violet[0], PAL.violet[1], PAL.violet[2], PAL.violet[3], PAL.violet[4]] : [PAL.water[0], PAL.water[1], PAL.water[2], PAL.water[4], PAL.water[5]];
  const shard = (cx: number, top: number, half: number, lean: number) => {
    const bottom = 14;
    for (let j = top; j <= bottom; j++) {
      const w = Math.min(half, j - top);
      const shift = Math.round(((bottom - j) / (bottom - top)) * lean);
      for (let i = -w; i <= w; i++) {
        const edge = Math.abs(i) === w || j === bottom;
        s.px(x + cx + i + shift, y + j, edge ? R[0]! : i < 0 ? (j < top + half + 2 ? R[4]! : R[3]!) : i === 0 ? R[2]! : R[1]!);
      }
    }
  };
  shard(3, short ? 5 : 3, 2, -1);
  shard(13, short ? 4 : 1, 2, 1);
  shard(8, short ? 1 : -8, 4, v ? 1 : -1);
}

export function paintCrystal(st: Stage, tx: number, ty: number): void {
  const x = tx * TILE;
  const y = ty * TILE;
  st.shadow(x + 9, y + 14, 8, 2);
  stampCrystal(st.raised(tx, ty), x, y, st.variant(tx, ty, 2, 103), !st.canRise(tx, ty));
}
