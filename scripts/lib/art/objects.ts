/** Objets du décor : panneaux, clôtures, ponts, rails, escaliers, stèles, colonnes, dalles et énigmes. */
import { PAL } from '../../../data-src/palette';
import type { BiomeTheme } from '../../../data-src/world/biomes';
import { TILE, frame, hash, pattern, rect, type Surface } from './canvas';
import type { Grid } from './grid';
import type { Stage } from './stage';

const { ink: K, earth: E, stone: T, water: W, fire: Y, red: R, grass: H, violet: V, sand: S, ochre: O, skin: C } = PAL;

export function paintSign(st: Stage, tx: number, ty: number): void {
  const x = tx * TILE;
  const y = ty * TILE;
  const c = st.below;
  st.shadow(x + 9, y + 14, 6, 2);
  rect(c, x + 7, y + 9, 3, 6, E[0]);
  rect(c, x + 7, y + 9, 2, 5, E[2]);
  rect(c, x + 1, y + 1, 14, 9, E[0]);
  rect(c, x + 2, y + 2, 12, 7, E[3]);
  rect(c, x + 2, y + 2, 12, 1, st.theme.snow ? K[7] : E[5]);
  rect(c, x + 2, y + 8, 12, 1, E[2]);
  rect(c, x + 4, y + 4, 8, 1, E[1]);
  rect(c, x + 4, y + 6, 6, 1, E[1]);
}

export function paintFence(st: Stage, tx: number, ty: number): void {
  const x = tx * TILE;
  const y = ty * TILE;
  const c = st.below;
  const same = (dx: number, dy: number) => st.grid.inside(tx + dx, ty + dy) && st.grid.kind(tx + dx, ty + dy) === 'fence';
  const metal = st.theme.house === 'city';
  const [dark, mid, light, post] = metal ? [K[0], T[2], T[4], T[1]] : [E[0], E[3], E[4], E[3]];
  const l = same(-1, 0);
  const r = same(1, 0);
  const vertical = !l && !r && (same(0, -1) || same(0, 1));
  if (vertical) {
    rect(c, x + 6, y, 4, TILE, dark);
    rect(c, x + 7, y, 2, TILE, mid);
    rect(c, x + 7, y, 1, TILE, light);
    rect(c, x + 5, y + 4, 6, 7, dark);
    rect(c, x + 6, y + 5, 4, 5, post);
    return;
  }
  const from = l ? 0 : 2;
  const to = r ? 16 : 14;
  for (let i = from; i < to; i++) st.below.shade(x + i, y + 14);
  for (const j of [5, 9]) {
    rect(c, x + from, y + j, to - from, 3, dark);
    rect(c, x + from, y + j, to - from, 1, light);
    rect(c, x + from, y + j + 1, to - from, 1, mid);
  }
  for (const i of [2, 10]) {
    rect(c, x + i, y + 2, 4, 12, dark);
    rect(c, x + i + 1, y + 3, 2, 10, post);
    rect(c, x + i + 1, y + 3, 1, 10, light);
  }
}

/** Sens de passage d'un pont : dans la longueur du tablier. */
function bridgeRunsVertically(g: Grid, tx: number, ty: number): boolean {
  const run = (dx: number, dy: number) => {
    let n = 0;
    for (let i = 1; i < 30 && g.inside(tx + dx * i, ty + dy * i) && g.kind(tx + dx * i, ty + dy * i) === 'bridge'; i++) n++;
    return n;
  };
  return run(0, -1) + run(0, 1) >= run(-1, 0) + run(1, 0);
}

export function paintBridge(st: Stage, tx: number, ty: number): void {
  const g = st.grid;
  const c = st.below;
  const x = tx * TILE;
  const y = ty * TILE;
  const wet = (dx: number, dy: number) => {
    const t = g.terrainAt(tx + dx, ty + dy);
    return g.inside(tx + dx, ty + dy) && g.kind(tx + dx, ty + dy) !== 'bridge' && (t === 'water' || t === 'swamp');
  };
  const vertical = bridgeRunsVertically(g, tx, ty);
  const stone = st.theme.pathStyle === 'paved';
  const [dark, low, base, light] = stone ? [T[1], T[2], T[3], T[4]] : [E[0], E[2], E[3], E[4]];
  rect(c, x, y, TILE, TILE, base);
  if (stone) {
    for (let i = 0; i < TILE; i++) {
      c.px(x + i, y + 15, low);
      c.px(x + i, y + 7, low);
      c.px(x + i, y, light);
      c.px(x + i, y + 8, light);
      if (i < 7) c.px(x + 7, y + i, low);
      if (i > 7 && i < 15) c.px(x + 15, y + i, low);
    }
  } else {
    for (let p = 0; p < 4; p++) {
      const tone = hash(tx + p, ty, 131) < 0.3;
      for (let i = 0; i < TILE; i++) {
        const put = (u: number, color: string) => (vertical ? c.px(x + i, y + p * 4 + u, color) : c.px(x + p * 4 + u, y + i, color));
        put(0, light);
        if (tone) put(2, low);
        put(3, dark);
      }
      const nail = (i: number) => (vertical ? c.px(x + i, y + p * 4 + 1, E[1]) : c.px(x + p * 4 + 1, y + i, E[1]));
      nail(3);
      nail(12);
    }
  }
  // Garde-corps au bord de l'eau, pilotis au sud.
  const [railDark, railLight] = stone ? [T[0], T[4]] : [E[0], E[4]];
  if (vertical) {
    for (const [side, px] of [[-1, 0], [1, 13]] as const) {
      if (!wet(side, 0)) continue;
      rect(c, x + px, y, 3, TILE, railDark);
      rect(c, x + px + 1, y, 1, TILE, railLight);
      rect(c, x + px, y + 5, 3, 4, railDark);
      rect(c, x + px + 1, y + 5, 1, 3, K[7]);
    }
  } else if (wet(0, -1)) {
    rect(c, x, y, TILE, 3, railDark);
    rect(c, x, y + 1, TILE, 1, railLight);
  }
  if (wet(0, 1)) {
    rect(c, x, y + 13, TILE, 3, railDark);
    rect(c, x, y + 13, TILE, 1, railLight);
    for (const px of [2, 11]) {
      rect(c, x + px, y + 16, 3, 5, railDark);
      rect(c, x + px, y + 16, 1, 4, stone ? T[2] : E[2]);
    }
    for (let i = 0; i < TILE; i++) for (let j = 0; j < 4; j++) if ((c.get(x + i, y + 16 + j) & 0xff) !== 0) c.shade(x + i, y + 16 + j);
  }
}

/** Rails de mine : chaque case se raccorde à ses voisines (lignes, courbes, croisements). */
export function paintRail(st: Stage, tx: number, ty: number): void {
  const g = st.grid;
  const c = st.below;
  const x = tx * TILE;
  const y = ty * TILE;
  const link = (dx: number, dy: number) => g.inside(tx + dx, ty + dy) && (g.kind(tx + dx, ty + dy) === 'rail');
  let n = link(0, -1);
  let s = link(0, 1);
  let w = link(-1, 0);
  let e = link(1, 0);
  if (!n && !s && !w && !e) (w = true), (e = true);
  if ((n || s) && !w && !e) (n = true), (s = true);
  if ((w || e) && !n && !s) (w = true), (e = true);
  const tie = (vertical: boolean, k: number) => {
    if (vertical) (rect(c, x + 2, y + k, 12, 3, E[0]), rect(c, x + 2, y + k, 12, 2, E[2]), rect(c, x + 3, y + k, 10, 1, E[3]));
    else (rect(c, x + k, y + 2, 3, 12, E[0]), rect(c, x + k, y + 2, 2, 12, E[2]), rect(c, x + k, y + 3, 1, 10, E[3]));
  };
  const steel = (px: number, py: number, vertical: boolean) => {
    c.px(px, py, T[4]);
    if (vertical) c.px(px + 1, py, T[1]);
    else c.px(px, py + 1, T[1]);
  };
  const corner = [n, s, w, e].filter(Boolean).length === 2 && !(n && s) && !(w && e);
  if (corner) {
    // Courbe : deux arcs concentriques et des traverses en éventail.
    const cx = w ? 0 : 16;
    const cy = n ? 0 : 16;
    for (let j = 0; j < TILE; j++) {
      for (let i = 0; i < TILE; i++) {
        const r = Math.hypot(i + 0.5 - cx, j + 0.5 - cy);
        const angle = (Math.atan2(Math.abs(j + 0.5 - cy), Math.abs(i + 0.5 - cx)) * 180) / Math.PI;
        if (r > 2 && r < 14 && (angle % 30) > 9 && angle % 30 < 21) c.px(x + i, y + j, r > 13 || r < 3 ? E[0] : E[2]);
      }
    }
    for (let j = 0; j < TILE; j++) {
      for (let i = 0; i < TILE; i++) {
        const r = Math.hypot(i + 0.5 - cx, j + 0.5 - cy);
        if (Math.abs(r - 4.5) < 0.55 || Math.abs(r - 11.5) < 0.55) c.px(x + i, y + j, T[4]);
        else if (Math.abs(r - 5.4) < 0.45 || Math.abs(r - 12.4) < 0.45) c.px(x + i, y + j, T[1]);
      }
    }
    return;
  }
  if (n || s) for (const k of [1, 6, 11]) if ((k < 8 && n) || (k >= 6 && s)) tie(true, k);
  if (w || e) for (const k of [1, 6, 11]) if ((k < 8 && w) || (k >= 6 && e)) tie(false, k);
  for (let k = 0; k < TILE; k++) {
    if ((k < 8 && n) || (k >= 8 && s)) (steel(x + 4, y + k, true), steel(x + 11, y + k, true));
    if ((k < 8 && w) || (k >= 8 && e)) (steel(x + k, y + 4, false), steel(x + k, y + 11, false));
  }
}

/** Escalier de tour ou échelle : marches qui montent vers le nord. */
export function paintStairs(st: Stage, tx: number, ty: number): void {
  const x = tx * TILE;
  const y = ty * TILE;
  const c = st.below;
  const [d, b, l] = st.theme.floorStyle === 'wood' ? [E[2], E[3], E[5]] : [T[1], T[3], T[4]];
  rect(c, x, y, TILE, TILE, K[0]);
  for (let s = 0; s < 4; s++) {
    const inset = 3 - s > 2 ? 2 : s === 0 ? 2 : 1;
    rect(c, x + inset, y + s * 4, TILE - inset * 2, 3, s < 1 ? d : b);
    rect(c, x + inset, y + s * 4, TILE - inset * 2, 1, s < 1 ? b : l);
  }
  rect(c, x, y, 1, TILE, d);
  rect(c, x + 15, y, 1, TILE, d);
}

export function paintPillar(st: Stage, tx: number, ty: number): void {
  const x = tx * TILE;
  const y = ty * TILE;
  const s = st.raised(tx, ty);
  const top = st.canRise(tx, ty) ? y - 10 : y;
  if (st.theme.house === 'city' && st.map.kind !== 'interior') return lamp(st, s, x, y, top);
  const [dark, low, base, light] = columnTones(st.theme);
  st.shadow(x + 10, y + 14, 7, 2);
  rect(s, x + 4, top + 4, 8, y + 12 - top - 4, base);
  for (let j = top + 4; j < y + 12; j++) {
    s.px(x + 3, j, dark);
    s.px(x + 12, j, dark);
    s.px(x + 5, j, light);
    s.px(x + 7, j, low);
    s.px(x + 9, j, low);
    s.px(x + 11, j, low);
  }
  rect(s, x + 2, top, 12, 4, dark);
  rect(s, x + 3, top + 1, 10, 2, light);
  rect(s, x + 3, top + 4, 10, 1, low);
  rect(s, x + 2, y + 11, 12, 4, dark);
  rect(s, x + 3, y + 11, 10, 3, base);
  rect(s, x + 3, y + 11, 10, 1, light);
}

function columnTones(th: BiomeTheme): [string, string, string, string] {
  if (th.rock[2] === O[2]) return [O[0], O[2], O[3], O[4]];
  if (th.rock[2] === E[2]) return [E[0], E[3], S[0], S[2]];
  if (th.innerStyle === 'marble') return [V[0], K[4], K[5], K[7]];
  return [K[0], T[1], T[2], T[4]];
}

/** Lampadaire de Voltaria. */
function lamp(st: Stage, s: Surface, x: number, y: number, top: number): void {
  st.shadow(x + 9, y + 14, 5, 2);
  rect(s, x + 7, top + 6, 3, y + 14 - top - 6, K[0]);
  rect(s, x + 8, top + 6, 1, y + 13 - top - 6, T[2]);
  rect(s, x + 5, y + 12, 7, 3, K[0]);
  rect(s, x + 6, y + 12, 5, 1, T[2]);
  rect(s, x + 4, top, 9, 7, K[0]);
  rect(s, x + 5, top + 1, 7, 5, Y[2]);
  rect(s, x + 6, top + 2, 4, 3, Y[3]);
  s.px(x + 7, top + 2, K[7]);
}

export function paintStatue(st: Stage, tx: number, ty: number): void {
  const x = tx * TILE;
  const y = ty * TILE;
  const s = st.raised(tx, ty);
  const rise = st.canRise(tx, ty) ? 9 : 0;
  const [dark, low, base, light] = columnTones(st.theme);
  st.shadow(x + 10, y + 14, 7, 2);
  // Socle, puis un prisme sculpté : l'emblème d'Ardéval.
  rect(s, x + 2, y + 8, 12, 7, dark);
  rect(s, x + 3, y + 9, 10, 5, base);
  rect(s, x + 3, y + 9, 10, 1, light);
  rect(s, x + 5, y + 11, 6, 2, Y[2]);
  rect(s, x + 5, y + 12, 6, 1, Y[1]);
  const top = y - rise;
  const h = y + 8 - top;
  for (let j = 0; j < h; j++) {
    const half = Math.min(j < h * 0.6 ? Math.ceil(j * 0.75) + 1 : Math.ceil((h - j) * 0.9) + 1, 5);
    for (let i = -half; i <= half; i++) s.px(x + 8 + i, top + j, Math.abs(i) === half || j === 0 ? dark : i < -half / 3 ? light : i < half / 3 ? base : low);
  }
}

export function paintGrave(st: Stage, tx: number, ty: number): void {
  const x = tx * TILE;
  const y = ty * TILE;
  const c = st.below;
  const v = st.variant(tx, ty, 4, 141);
  st.shadow(x + 9, y + 14, 7, 2);
  for (let j = 0; j < 13; j++) {
    const half = j === 0 ? 3 : j === 1 ? 4 : 5;
    for (let i = -half; i <= half; i++) c.px(x + 7 + i, y + 1 + j, Math.abs(i) === half || j === 0 ? K[0] : i < -half + 2 || j === 1 ? T[4] : i > half - 2 ? T[1] : T[3]);
  }
  rect(c, x + 5, y + 5, 5, 1, T[1]);
  rect(c, x + 5, y + 7, 5, 1, T[1]);
  if (v !== 1) rect(c, x + 5, y + 9, 3, 1, T[1]);
  rect(c, x + 1, y + 13, 13, 2, K[0]);
  rect(c, x + 2, y + 13, 11, 1, T[2]);
  if (v === 0) pattern(c, ['.p.', 'pyp', '.g.'], x + 11, y + 11, { p: C[4], y: Y[3], g: H[2] });
  if (v === 2) pattern(c, ['.v.', 'vyv', '.g.'], x + 1, y + 11, { v: V[4], y: Y[3], g: H[2] });
  if (v === 3) pattern(c, ['m.', 'mm', '.m'], x + 3, y + 3, { m: H[1] });
}

const GLYPHS: Record<string, string[]> = {
  plateSun: ['y..y..y', '.y.y.y.', '..yyy..', 'yyyyyyy', '..yyy..', '.y.y.y.', 'y..y..y'],
  plateMoon: ['..yyy..', '.yyy...', 'yyy....', 'yyy....', 'yyy....', '.yyy...', '..yyy..'],
  plateStar: ['...y...', '...y...', '.yyyyy.', '..yyy..', '..yyy..', '.yy.yy.', '.y...y.'],
  plateEye: ['.......', '..yyy..', '.y.y.y.', 'y.yyy.y', '.y.y.y.', '..yyy..', '.......'],
};

/** Dalle gravée de l'arène de Dunesol ; illuminée, elle devient dorée. */
export function paintPlate(c: Surface, x: number, y: number, kind: string, pulse: boolean): void {
  const lit = kind === 'plateLit';
  frame(c, x + 1, y + 1, 14, 14, lit ? Y[0] : O[0]);
  rect(c, x + 2, y + 2, 12, 12, lit ? Y[2] : O[3]);
  rect(c, x + 2, y + 2, 12, 1, lit ? Y[3] : O[4]);
  rect(c, x + 2, y + 2, 1, 12, lit ? Y[3] : O[4]);
  rect(c, x + 2, y + 13, 12, 1, lit ? Y[1] : O[2]);
  if (lit) {
    pattern(c, ['...w...', '.w.w.w.', '..www..', 'wwwwwww', '..www..', '.w.w.w.', '...w...'], x + 5, y + 5, { w: pulse ? K[7] : Y[3] });
    return;
  }
  pattern(c, GLYPHS[kind] ?? GLYPHS.plateSun!, x + 5, y + 5, { y: O[1] });
}

/** Barrière électrique entre deux bornes (arène de Voltaria). */
export function paintBarrier(c: Surface, x: number, y: number, f: number): void {
  for (const px of [0, 12]) {
    rect(c, x + px, y + 2, 4, 13, K[0]);
    rect(c, x + px + 1, y + 3, 2, 11, T[2]);
    rect(c, x + px + 1, y + 3, 2, 2, f % 2 ? Y[3] : Y[2]);
  }
  const arc = [[0, 1, 0, -1, 0, 1, 2, 1], [1, 0, -1, 0, 1, 0, -1, 0], [0, -1, 0, 1, 2, 1, 0, -1], [-1, 0, 1, 0, -1, 0, 1, 0]][f % 4]!;
  for (const base of [5, 10]) {
    for (let i = 0; i < 8; i++) {
      const j = y + base + arc[(i + base) % 8]!;
      c.px(x + 4 + i, j, K[7]);
      c.px(x + 4 + i, j + 1, Y[3]);
      if ((i + f) % 3 === 0) c.px(x + 4 + i, j - 1, Y[2]);
    }
  }
}

/** Téléporteur : un disque dont l'anneau tourne. */
export function paintTeleporter(c: Surface, x: number, y: number, f: number): void {
  for (let j = 0; j < TILE; j++) {
    for (let i = 0; i < TILE; i++) {
      const r = Math.hypot(i - 7.5, j - 7.5);
      if (r > 7.6) continue;
      const turn = (Math.atan2(j - 7.5, i - 7.5) / (Math.PI * 2) + 1 + f / 4) % 1;
      const lit = turn % 0.5 < 0.2;
      c.px(x + i, y + j, r > 6.7 ? V[0] : r > 5.3 ? (lit ? W[5] : V[2]) : r > 4.3 ? V[1] : r > 2.2 ? (f % 2 ? W[3] : W[2]) : r > 1.2 ? W[4] : K[7]);
    }
  }
}

/** Pont de lianes (arène de Sylvebois), posé sur le gouffre. */
export function paintVine(c: Surface, x: number, y: number): void {
  for (let j = 0; j < TILE; j++) {
    const k = j % 4;
    for (let i = 2; i < 14; i++) if (k < 3) c.px(x + i, y + j, k === 0 ? H[4] : k === 1 ? (i % 4 === 0 ? H[2] : H[3]) : H[1]);
    for (const px of [1, 13]) {
      c.px(x + px, y + j, H[0]);
      c.px(x + px + 1, y + j, j % 3 ? H[2] : H[4]);
    }
  }
  pattern(c, ['l.', 'll', '.l'], x + 14, y + 3, { l: H[3] });
  pattern(c, ['.l', 'll', 'l.'], x, y + 9, { l: H[3] });
  pattern(c, ['.r.', 'ryr', '.r.'], x + 12, y + 11, { r: R[3], y: Y[3] });
}
