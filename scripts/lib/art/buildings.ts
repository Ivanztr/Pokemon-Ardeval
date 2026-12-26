/**
 * Bâtiments : sur les cartes, un rectangle de toit posé sur une rangée de façade. Ils sont dessinés
 * d'un seul tenant, avec le toit qui déborde un peu et une cheminée, dans le style du biome.
 *
 * Le Centre de Soins (rouge, cœur), la Boutique (bleu, sac) et l'arène (or, prisme) ont la même
 * architecture partout, pour être reconnus d'un coup d'œil.
 */
import { PAL } from '../../../data-src/palette';
import { ROOF_RAMPS, type BiomeTheme, type HouseStyle, type Ramp } from '../../../data-src/world/biomes';
import { TILE, frame, hash, pattern, rect, type Surface } from './canvas';
import type { Grid } from './grid';
import type { Stage } from './stage';
import { mix } from './texture';

const { ink: K, earth: E, stone: T, water: W, fire: Y, red: R, grass: H, skin: C, violet: V, sand: S } = PAL;

export interface Building {
  x: number;
  y: number;
  width: number;
  roofRows: number;
  /** Tuiles de la façade : wall, window ou door. */
  facade: string[];
  kind: 'house' | 'centre' | 'shop' | 'gym';
}

const ROOF_KIND: Record<string, Building['kind']> = { roof: 'house', roofCentre: 'centre', roofShop: 'shop', roofGym: 'gym' };
const WALLS = new Set(['wall', 'window', 'door']);

/** Repère les bâtiments d'une carte. */
export function findBuildings(g: Grid): Building[] {
  const out: Building[] = [];
  const seen = new Set<number>();
  const at = (x: number, y: number) => (g.inside(x, y) ? g.kind(x, y) : '');
  for (let y = 0; y < g.height; y++) {
    for (let x = 0; x < g.width; x++) {
      const kind = at(x, y);
      if (!(kind in ROOF_KIND) || seen.has(y * g.width + x)) continue;
      let width = 1;
      while (at(x + width, y) === kind) width++;
      let rows = 1;
      while (Array.from({ length: width }, (_, i) => at(x + i, y + rows)).every((k) => k === kind)) rows++;
      for (let j = 0; j < rows; j++) for (let i = 0; i < width; i++) seen.add((y + j) * g.width + x + i);
      const facade = Array.from({ length: width }, (_, i) => at(x + i, y + rows));
      out.push({ x, y, width, roofRows: rows, facade: facade.map((k) => (WALLS.has(k) ? k : 'wall')), kind: ROOF_KIND[kind]! });
    }
  }
  return out;
}

// --- Emblèmes -------------------------------------------------------------------------------

const EMBLEMS: Record<'centre' | 'shop' | 'gym', { rows: string[]; key: Record<string, string> }> = {
  // Cœur : le soin.
  centre: { rows: ['...........', '..rr...rr..', '.rllr.rrrr.', '.rlrrrrrrr.', '.rrrrrrrrr.', '..rrrrrrr..', '...rrrrr...', '....rrr....', '.....r.....', '...........'], key: { r: R[2], l: C[5] } },
  // Sac : les achats.
  shop: { rows: ['...........', '....bbb....', '...b...b...', '..bbbbbbb..', '..bllllbb..', '..blyylbb..', '..blyylbb..', '..bllllbb..', '..bbbbbbb..', '...........'], key: { b: W[1], l: W[3], y: Y[3] } },
  // Prisme : l'arène.
  gym: { rows: ['.....v.....', '....vwv....', '...vwllv...', '..vwllddv..', '..vwlldddv.', '..vlllddv..', '...vlldv...', '....vdv....', '.....v.....', '...........'], key: { v: V[1], w: K[7], l: V[3], d: V[2] } },
};

function emblem(s: Surface, cx: number, cy: number, kind: 'centre' | 'shop' | 'gym'): void {
  for (let y = -8; y <= 8; y++) {
    for (let x = -8; x <= 8; x++) {
      const q = x * x + y * y;
      if (q > 68) continue;
      s.px(cx + x, cy + y, q > 50 ? K[1] : q > 38 ? K[5] : K[7]);
    }
  }
  const e = EMBLEMS[kind];
  pattern(s, e.rows, cx - 5, cy - 4, e.key);
}

// --- Toits ----------------------------------------------------------------------------------

interface RoofBox {
  x: number;
  top: number;
  bottom: number;
  width: number;
}

/** Bardeaux ou tuiles : rangées décalées, faîte clair, rive sombre ; neige si le biome en a. */
function shingleRoof(s: Surface, b: RoofBox, ramp: Ramp, snow: boolean, row = 5, step = 8): void {
  const [r0, r1, r2, r3] = ramp as [string, string, string, string];
  const h = b.bottom - b.top;
  for (let j = 0; j < h; j++) {
    const inset = Math.max(0, 5 - j);
    for (let i = -2 + inset; i < b.width + 2 - inset; i++) {
      const line = Math.floor(j / row);
      const q = j % row;
      const col = (((i + (line % 2) * (step / 2)) % step) + step) % step;
      const t = j / h;
      let c = q === row - 1 || col === 0 ? r1 : q === 0 && col < step - 3 ? r3 : r2;
      // Chaque tuile a sa teinte ; le bas et la droite du toit sont dans l'ombre.
      const tile = hash(Math.floor((i + (line % 2) * (step / 2) + step) / step), line, 63);
      if (c === r2) c = mix(r2, tile < 0.5 ? r1 : r3, tile < 0.25 || tile > 0.85 ? 0.32 : 0.1);
      if (t > 0.72 && c === r3) c = r2;
      if (t > 0.6 || i > b.width * 0.82) c = mix(c, r1, t > 0.6 && i > b.width * 0.82 ? 0.38 : 0.2);
      if (j <= 3) c = r3;
      if (j === 4) c = r1;
      if (i === -2 + inset || i === b.width + 1 - inset || j === 0) c = r0;
      if (j >= h - 2) c = j === h - 1 ? r0 : r1;
      if (snow && c !== r0) {
        const limit = 0.42 + Math.sin(i / 5) * 0.08 + (hash(i >> 1, 3) - 0.5) * 0.12;
        if (t < limit) c = t > limit - 0.09 ? T[4] : hash(i >> 2, j >> 1, 9) < 0.12 ? K[6] : K[7];
      }
      s.px(b.x + i, b.top + j, c);
    }
  }
}

/** Planches posées en long (cabanes de la forêt), avec un peu de mousse. */
function plankRoof(s: Surface, b: RoofBox, ramp: Ramp): void {
  const [r0, r1, r2, r3] = ramp as [string, string, string, string];
  const h = b.bottom - b.top;
  for (let j = 0; j < h; j++) {
    const inset = Math.max(0, 3 - j);
    for (let i = -2 + inset; i < b.width + 2 - inset; i++) {
      const col = ((i % 6) + 6) % 6;
      const board = Math.floor((i + 60) / 6);
      let c = col === 0 ? r1 : col === 1 ? r3 : r2;
      if (hash(board, j >> 2, 5) < 0.14) c = r1;
      if (hash(board, j >> 1, 6) < 0.08) c = H[2];
      if (j <= 2) c = r3;
      if (j === 3) c = r1;
      if (i === -2 + inset || i === b.width + 1 - inset || j === 0 || j === h - 1) c = r0;
      if (j === h - 2) c = r1;
      s.px(b.x + i, b.top + j, c);
    }
  }
}

/** Chaume des maisons sur pilotis : brins verticaux, bord inférieur irrégulier. */
function thatchRoof(s: Surface, b: RoofBox, ramp: Ramp): void {
  const [r0, r1, r2, r3] = ramp as [string, string, string, string];
  const h = b.bottom - b.top;
  for (let i = -3; i < b.width + 3; i++) {
    const fringe = Math.floor(hash(i, 1, 71) * 4);
    const inset = Math.max(0, 4 - Math.min(i + 3, b.width + 2 - i));
    for (let j = inset; j < h + fringe - 1; j++) {
      const layer = j % 11;
      let c = hash(i, Math.floor(j / 11), 72) < 0.34 ? r1 : hash(i, j >> 2, 73) < 0.3 ? r3 : r2;
      if (layer >= 9) c = r1;
      if (layer === 0 && j > 4) c = r3;
      if (j <= inset + 2) c = r3;
      if (j === inset || i === -3 || i === b.width + 2 || j === h + fringe - 2) c = r0;
      s.px(b.x + i, b.top + j, c);
    }
  }
}

/** Toit-terrasse : une dalle bordée d'un muret (désert, métropole). */
function flatRoof(s: Surface, b: RoofBox, ramp: Ramp, city: boolean, seed: number): void {
  const [r0, r1, r2, r3] = ramp as [string, string, string, string];
  const h = b.bottom - b.top;
  const w = b.width;
  rect(s, b.x - 1, b.top, w + 2, h, r0);
  rect(s, b.x, b.top + 1, w, h - 2, r3);
  rect(s, b.x + 2, b.top + 3, w - 4, h - 9, r1);
  rect(s, b.x + 3, b.top + 5, w - 6, h - 11, r2);
  // Muret du bas, vu de face.
  rect(s, b.x, b.bottom - 7, w, 2, r3);
  rect(s, b.x, b.bottom - 5, w, 4, r2);
  rect(s, b.x, b.bottom - 2, w, 1, r1);
  const inner = { x: b.x + 6, y: b.top + 8, w: w - 12, h: h - 17 };
  if (city) {
    // Verrière, climatiseurs, antenne.
    const cells = Math.floor(inner.w / 22);
    for (let i = 0; i < cells; i++) {
      const x = inner.x + i * 22 + Math.floor((inner.w - cells * 22) / 2) + 2;
      const y = inner.y + 1;
      if ((i + seed) % 3 === 0) {
        rect(s, x, y, 17, 11, r0);
        rect(s, x + 1, y + 1, 15, 9, W[2]);
        for (let k = 0; k < 9; k++) s.px(x + 3 + Math.floor(k / 2), y + 1 + k, W[4]);
        rect(s, x + 8, y + 1, 1, 9, r0);
      } else {
        rect(s, x + 2, y + 1, 11, 10, K[1]);
        rect(s, x + 3, y + 2, 9, 6, T[3]);
        rect(s, x + 3, y + 8, 9, 2, T[1]);
        for (let k = 0; k < 4; k++) rect(s, x + 4 + k * 2, y + 3, 1, 4, T[1]);
      }
    }
    if (inner.h > 14) for (let i = 0; i < inner.w; i += 9) rect(s, inner.x + i, inner.y + 16, 5, 1, r1);
  } else {
    // Joints de terre, trappe, jarre.
    for (let i = 0; i < 6; i++) s.px(inner.x + Math.floor(hash(i, seed, 81) * inner.w), inner.y + Math.floor(hash(seed, i, 82) * inner.h), r1);
    rect(s, inner.x + 1, inner.y + 1, 12, 9, r0);
    rect(s, inner.x + 2, inner.y + 2, 10, 7, E[2]);
    for (let k = 0; k < 4; k++) rect(s, inner.x + 2, inner.y + 3 + k * 2, 10, 1, E[1]);
    const jar = inner.x + inner.w - 8;
    pattern(s, ['.kkkk.', '.kook.', 'kooodk', 'kooodk', 'kooodk', '.kddk.', '..kk..'], jar, inner.y, { k: r0, o: PAL.ochre[4], d: PAL.ochre[2] });
  }
}

/** Marbre de Célestia : grandes dalles, fronton clair, liseré doré. */
function marbleRoof(s: Surface, b: RoofBox, ramp: Ramp): void {
  const [r0, r1, r2, r3] = ramp as [string, string, string, string];
  const h = b.bottom - b.top;
  for (let j = 0; j < h; j++) {
    const inset = Math.max(0, 6 - j);
    for (let i = -2 + inset; i < b.width + 2 - inset; i++) {
      const rib = (((i - b.width / 2) % 10) + 10) % 10;
      let c = rib < 1 ? r1 : rib < 2 ? r3 : r2;
      if (j <= 3) c = r3;
      if (j === 4) c = r1;
      if (j >= h - 6) c = j === h - 6 ? Y[3] : j === h - 5 ? Y[2] : j < h - 2 ? K[7] : j === h - 2 ? K[5] : r0;
      if (i === -2 + inset || i === b.width + 1 - inset || j === 0) c = r0;
      s.px(b.x + i, b.top + j, c);
    }
  }
}

function chimney(s: Surface, x: number, y: number, snow: boolean): void {
  rect(s, x, y + 1, 9, 12, K[1]);
  rect(s, x + 1, y + 2, 7, 10, T[2]);
  rect(s, x + 1, y + 2, 3, 10, T[3]);
  rect(s, x, y, 9, 3, K[1]);
  rect(s, x + 1, y + 1, 7, 1, snow ? K[7] : T[4]);
}

// --- Façades --------------------------------------------------------------------------------

type Facade = HouseStyle | 'public';

function wallBase(s: Surface, x: number, y: number, w: number, th: BiomeTheme, style: Facade): void {
  const [w0, w1, w2] = (style === 'public' ? [K[5], K[6], K[7]] : th.wall) as [string, string, string];
  rect(s, x + 1, y - 2, w - 2, 18, w1);
  switch (style) {
    case 'cabin':
      for (let j = 0; j < 16; j += 4) {
        rect(s, x + 1, y + j, w - 2, 1, w2);
        rect(s, x + 1, y + j + 3, w - 2, 1, w0);
      }
      for (const cx of [x, x + w - 4]) {
        for (let j = 0; j < 16; j += 4) {
          rect(s, cx, y + j, 4, 4, E[0]);
          rect(s, cx + 1, y + j + 1, 2, 2, E[4]);
        }
      }
      break;
    case 'stilts':
      for (let i = 0; i < w - 2; i++) if (i % 5 === 0) rect(s, x + 1 + i, y - 2, 1, 14, w0);
      rect(s, x + 1, y + 11, w - 2, 1, w2);
      rect(s, x - 1, y + 12, w + 2, 1, E[3]);
      rect(s, x - 1, y + 13, w + 2, 1, E[1]);
      rect(s, x + 1, y + 14, w - 2, 2, K[0]);
      for (let i = 2; i < w; i += 12) rect(s, x + i, y + 14, 2, 2, E[1]);
      break;
    case 'adobe':
      rect(s, x + 1, y + 14, w - 2, 2, w0);
      for (let i = 0; i < w; i++) if (hash(i >> 2, 3, 61) < 0.2) rect(s, x + 1 + Math.min(i, w - 4), y + 6 + (i % 5), 2, 1, w0);
      for (let i = 5; i < w - 4; i += 9) {
        rect(s, x + i, y, 3, 3, E[0]);
        rect(s, x + i, y, 2, 2, E[3]);
      }
      break;
    case 'city':
      rect(s, x + 1, y + 13, w - 2, 3, T[0]);
      rect(s, x + 1, y + 12, w - 2, 1, w2);
      for (let i = 15; i < w - 4; i += 16) rect(s, x + i, y - 1, 2, 14, w0);
      break;
    case 'marble':
      rect(s, x + 1, y + 14, w - 2, 2, w0);
      for (let i = 0; i < w; i += 16) {
        rect(s, x + i + (i === 0 ? 1 : -2), y, 4, 14, w2);
        rect(s, x + i + (i === 0 ? 4 : 1), y, 1, 14, w0);
      }
      rect(s, x + w - 5, y, 3, 14, w2);
      rect(s, x + w - 2, y, 1, 14, w0);
      break;
    default: {
      const post = style === 'chalet' ? E[1] : style === 'slate' ? T[0] : style === 'public' ? T[2] : E[2];
      const dark = style === 'public' ? T[1] : E[1];
      if (style === 'chalet') for (let j = 1; j < 14; j += 4) rect(s, x + 1, y + j, w - 2, 1, w0);
      if (style === 'slate') {
        for (let j = 0; j < 14; j += 4) {
          rect(s, x + 1, y + j + 3, w - 2, 1, w0);
          for (let i = (j / 4) % 2 ? 4 : 8; i < w - 2; i += 8) rect(s, x + i, y + j, 1, 3, w0);
        }
      }
      if (style === 'tiles') for (let i = 0; i < w - 2; i++) if (hash(i >> 2, 1, 5) < 0.35) s.px(x + 1 + i, y + 9, w0);
      for (const e of [1, 2]) {
        rect(s, x + e, y - 2, 1, 16, post);
        rect(s, x + w - 1 - e, y - 2, 1, 16, dark);
      }
      rect(s, x + 1, y + 13, w - 2, 1, post);
      rect(s, x + 1, y + 14, w - 2, 2, T[1]);
      rect(s, x + 1, y + 14, w - 2, 1, T[2]);
    }
  }
  // Ombre du toit sur la façade.
  rect(s, x + 3, y + 1, w - 6, 2, w0);
}

function paintWindow(s: Surface, x: number, y: number, style: Facade, th: BiomeTheme, flowers: boolean, lit: boolean): void {
  const glass = lit ? [Y[1], Y[2], Y[3]] : [W[2], W[3], W[5]];
  if (style === 'city' || style === 'public') {
    rect(s, x + 1, y + 3, 14, 9, style === 'city' ? T[0] : T[1]);
    rect(s, x + 2, y + 4, 12, 7, glass[1]!);
    rect(s, x + 2, y + 9, 12, 2, glass[0]!);
    pattern(s, ['lll....l....', 'll....ll....', 'l....ll.....', '....ll......'], x + 2, y + 4, { l: glass[2]! });
    rect(s, x + 7, y + 4, 1, 7, style === 'city' ? T[0] : T[1]);
    return;
  }
  if (style === 'marble') {
    for (let j = 0; j < 11; j++) {
      const half = j === 0 ? 2 : j === 1 ? 3 : 4;
      for (let i = -half; i <= half; i++) s.px(x + 8 + i, y + 2 + j, Math.abs(i) === half || j === 0 || j === 10 ? V[1] : i < 0 && j < 6 ? glass[2]! : glass[1]!);
    }
    rect(s, x + 8, y + 3, 1, 9, V[1]);
    return;
  }
  const [dark, wood, light] = style === 'adobe' ? [E[0], E[2], E[4]] : [E[1], E[2], E[4]];
  rect(s, x + 3, y + 2, 10, 9, dark);
  rect(s, x + 4, y + 3, 8, 7, glass[1]!);
  pattern(s, ['lll.....', 'll....m.', 'l....mm.', '....mm..'], x + 4, y + 3, { l: glass[2]!, m: lit ? Y[3] : W[4] });
  rect(s, x + 8, y + 3, 1, 7, wood);
  rect(s, x + 4, y + 6, 8, 1, wood);
  rect(s, x + 3, y + 10, 10, 1, light);
  rect(s, x + 3, y + 11, 10, 1, wood);
  if (flowers) {
    for (let q = 0; q < 5; q++) {
      s.px(x + 3 + q * 2, y + 9, q % 2 ? th.flowers[0]![0] : th.flowers[1 % th.flowers.length]![0]);
      s.px(x + 4 + q * 2, y + 9, H[2]);
      s.px(x + 3 + q * 2, y + 10, H[2]);
    }
  }
  if (style === 'chalet') {
    for (const cx of [x + 1, x + 13]) {
      rect(s, cx, y + 2, 2, 9, R[1]);
      s.px(cx, y + 6, R[3]);
    }
  }
}

function paintDoor(s: Surface, x: number, y: number, style: Facade, kind: Building['kind']): void {
  if (kind === 'centre' || kind === 'shop' || style === 'city') {
    // Portes coulissantes vitrées.
    rect(s, x + 1, y + 1, 14, 15, T[0]);
    rect(s, x + 2, y + 3, 12, 13, W[3]);
    rect(s, x + 2, y + 11, 12, 5, W[2]);
    pattern(s, ['ll....ll....', 'l....ll.....', '....ll......', '...ll.....l.', '..ll.....ll.'], x + 2, y + 4, { l: W[5] });
    rect(s, x + 7, y + 3, 2, 13, T[0]);
    rect(s, x + 2, y + 2, 12, 1, kind === 'centre' ? R[2] : kind === 'shop' ? W[4] : Y[2]);
    rect(s, x + 1, y + 15, 14, 1, T[4]);
    return;
  }
  if (kind === 'gym') {
    rect(s, x, y, 16, 16, K[1]);
    rect(s, x + 1, y + 1, 14, 15, Y[0]);
    rect(s, x + 2, y + 2, 12, 14, E[1]);
    rect(s, x + 3, y + 3, 4, 13, E[3]);
    rect(s, x + 9, y + 3, 4, 13, E[3]);
    rect(s, x + 3, y + 3, 4, 1, E[4]);
    rect(s, x + 9, y + 3, 4, 1, E[4]);
    rect(s, x + 7, y + 2, 2, 14, E[0]);
    for (const cx of [x + 5, x + 9]) rect(s, cx, y + 9, 2, 3, Y[2]);
    rect(s, x + 1, y + 15, 14, 1, T[4]);
    return;
  }
  if (style === 'marble') {
    for (let j = 0; j < 15; j++) {
      const half = j === 0 ? 3 : j === 1 ? 5 : 6;
      for (let i = -half; i <= half; i++) s.px(x + 8 + i, y + 1 + j, Math.abs(i) === half || j === 0 ? V[1] : i === 0 ? V[0] : i < 0 ? V[3] : V[2]);
    }
    s.px(x + 6, y + 9, Y[2]);
    s.px(x + 10, y + 9, Y[2]);
    rect(s, x + 1, y + 15, 14, 1, K[7]);
    return;
  }
  if (style === 'adobe') {
    for (let j = 0; j < 15; j++) {
      const half = j === 0 ? 3 : j === 1 ? 4 : 5;
      for (let i = -half; i <= half; i++) s.px(x + 8 + i, y + 1 + j, Math.abs(i) === half || j === 0 ? E[0] : (i + 5) % 3 === 0 ? E[1] : E[2]);
    }
    s.px(x + 11, y + 9, Y[2]);
    rect(s, x + 2, y + 15, 12, 1, S[2]);
    return;
  }
  rect(s, x + 2, y + 1, 12, 15, E[0]);
  rect(s, x + 3, y + 2, 10, 14, E[2]);
  rect(s, x + 4, y + 3, 8, 13, E[3]);
  rect(s, x + 4, y + 3, 8, 1, E[4]);
  if (style === 'cabin' || style === 'stilts') {
    for (const i of [6, 9]) rect(s, x + i, y + 3, 1, 13, E[2]);
    rect(s, x + 4, y + 6, 8, 1, E[1]);
    rect(s, x + 4, y + 12, 8, 1, E[1]);
  } else {
    rect(s, x + 8, y + 3, 1, 13, E[2]);
    rect(s, x + 5, y + 5, 2, 3, W[4]);
    rect(s, x + 10, y + 5, 2, 3, W[4]);
  }
  s.px(x + 10, y + 10, Y[2]);
  rect(s, x + 1, y + 15, 14, 1, T[3]);
}

/** Auvent rayé de la Boutique. */
function awning(s: Surface, x: number, y: number, w: number): void {
  for (let i = 0; i < w; i++) {
    const stripe = Math.floor(i / 4) % 2 === 0;
    for (let j = 0; j < 4; j++) s.px(x + i, y + j, j === 3 ? (stripe ? W[1] : K[4]) : stripe ? W[2] : K[7]);
    if (i % 4 === 1 || i % 4 === 2) s.px(x + i, y + 4, stripe ? W[1] : K[4]);
  }
}

// --- Assemblage -----------------------------------------------------------------------------

export function paintBuilding(st: Stage, b: Building): void {
  const th = st.theme;
  const x = b.x * TILE;
  const w = b.width * TILE;
  const wy = (b.y + b.roofRows) * TILE;
  const s = st.raised(b.x, b.y);
  const style: Facade = b.kind === 'house' ? th.house : 'public';
  const rise = Array.from({ length: b.width }, (_, i) => st.canRise(b.x + i, b.y)).every(Boolean) ? 5 : 0;
  const top = b.y * TILE - rise;

  // Ombre portée à droite et devant.
  for (let j = 0; j < 20; j++) for (let i = 0; i < 5; i++) st.below.shade(x + w + i, wy - 4 + j);
  for (let i = 0; i < w + 5; i++) for (const j of [16, 17]) st.below.shade(x + i, wy + j);

  wallBase(st.below, x, wy, w, th, style);
  const flowers = th.house === 'tiles' && th.groundStyle === 'grass' && b.kind === 'house';
  b.facade.forEach((k, i) => {
    const cx = x + i * TILE;
    if (k === 'window') paintWindow(st.below, cx, wy, style, th, flowers, th.house === 'slate' && b.kind === 'house');
    else if (k === 'door') paintDoor(st.below, cx, wy, style, b.kind);
  });
  if (b.kind === 'shop') awning(st.below, x + 3, wy + 1, w - 6);

  const box: RoofBox = { x, top, bottom: wy + 1, width: w };
  if (b.kind !== 'house') {
    shingleRoof(s, box, ROOF_RAMPS[b.kind], th.snow, 6, 12);
    emblem(s, x + w / 2, top + Math.round((wy - top) / 2) + 1, b.kind);
    if (b.kind === 'gym' && b.width > 5) {
      // Bannières de part et d'autre de la porte.
      for (const cx of [x + 5, x + w - 11]) {
        frame(st.below, cx, wy + 2, 6, 10, V[0]);
        rect(st.below, cx + 1, wy + 3, 4, 8, V[2]);
        rect(st.below, cx + 2, wy + 5, 2, 3, Y[3]);
      }
    }
    return;
  }
  switch (th.house) {
    case 'cabin':
      plankRoof(s, box, th.roof);
      break;
    case 'stilts':
      thatchRoof(s, box, th.roof);
      break;
    case 'adobe':
      flatRoof(s, box, th.wall[0] === th.roof[3] ? [th.roof[0]!, th.roof[2]!, th.roof[3]!, th.wall[1]!] : th.roof, false, b.x + b.y);
      break;
    case 'city':
      flatRoof(s, box, th.roof, true, b.x + b.y);
      break;
    case 'marble':
      marbleRoof(s, box, th.roof);
      break;
    default:
      shingleRoof(s, box, th.roof, th.snow);
  }
  if (rise && (th.house === 'tiles' || th.house === 'chalet' || th.house === 'slate' || th.house === 'cabin')) chimney(s, x + w - 19, top - 5, th.snow);
}
