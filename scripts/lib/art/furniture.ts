/** Meubles et équipements des intérieurs. Les cases voisines d'un même meuble se raccordent. */
import { PAL } from '../../../data-src/palette';
import { TILE, frame, hash, pattern, rect, type Surface } from './canvas';
import type { Stage } from './stage';

const { ink: K, earth: E, stone: T, water: W, fire: Y, red: R, grass: H, violet: V, skin: C, sand: S, ochre: O } = PAL;

const BOOKS = [R[2], W[2], H[2], Y[2], V[2], K[5], O[3]];

/** Lieu, déduit de la carte : le mobilier d'une boutique n'est pas celui d'une maison. */
function setting(st: Stage): 'shop' | 'centre' | 'lab' | 'home' {
  if (st.map.id === 'boutique' || st.map.id.includes('grand-magasin')) return 'shop';
  if (st.map.id === 'centre-de-soins') return 'centre';
  return st.theme.innerStyle === 'panel' ? 'lab' : 'home';
}

export function paintShelf(st: Stage, tx: number, ty: number): void {
  const x = tx * TILE;
  const y = ty * TILE;
  const s = st.raised(tx, ty);
  const place = setting(st);
  const same = (dx: number) => st.grid.inside(tx + dx, ty) && st.grid.kind(tx + dx, ty) === 'shelf';
  const metal = place === 'lab' || place === 'shop' || place === 'centre';
  const [dark, mid, light] = metal ? [T[1], T[3], K[6]] : [E[1], E[2], E[4]];
  const top = st.canRise(tx, ty) && st.isSolid(tx, ty - 1) ? y - 7 : y;
  const height = y + 15 - top;
  rect(s, x, top, TILE, height, dark);
  rect(s, x, top, TILE, 3, light);
  rect(s, x, top + 3, TILE, 1, mid);
  const left = same(-1) ? 0 : 1;
  const right = same(1) ? 16 : 15;
  const rows = height > 18 ? 3 : 2;
  const rowH = Math.floor((height - 5) / rows);
  for (let r = 0; r < rows; r++) {
    const ry = top + 4 + r * rowH;
    rect(s, x + left, ry, right - left, rowH - 1, metal ? T[0] : E[0]);
    rect(s, x + left, ry + rowH - 1, right - left, 1, mid);
    const v = hash(tx * 3 + r, ty * 5 + r, 121);
    if (place === 'shop') {
      // Sphères, flacons, boîtes.
      for (let i = 0; i < 3; i++) {
        const cx = x + 1 + i * 5;
        const k = (tx + r * 2 + Math.floor(v * 3)) % 3;
        if (k === 0) pattern(s, ['.rr.', 'rrrr', 'wwww'], cx, ry + rowH - 4, { r: R[2], w: K[7] });
        else if (k === 1) pattern(s, ['.w..', 'bbb.', 'bcb.'], cx, ry + rowH - 4, { w: K[7], b: [V[2], H[3], Y[1]][i]!, c: K[7] });
        else pattern(s, ['oooo', 'oyyo', 'oooo'], cx, ry + rowH - 4, { o: [O[3], W[2], H[2]][i]!, y: Y[3] });
      }
    } else if (place === 'lab') {
      for (let i = 0; i < 4; i++) {
        const cx = x + 1 + i * 4;
        if ((i + r + tx) % 3 === 0) pattern(s, ['.w.', 'gwg', 'ggg'], cx, ry + rowH - 4, { w: K[6], g: [W[3], H[3], V[3]][(r + tx) % 3]! });
        else rect(s, cx, ry + 1, 3, rowH - 2, [W[2], T[3], K[6], R[2]][(i + tx + r) % 4]!);
      }
    } else {
      let cx = x + left;
      let n = Math.floor(v * 20);
      while (cx < x + right) {
        const bw = n % 5 === 0 ? 3 : 2;
        const bh = rowH - 1 - (n % 3 === 0 ? 1 : 0);
        if (n % 7 !== 6) {
          rect(s, cx, ry + rowH - 1 - bh, Math.min(bw, x + right - cx), bh, BOOKS[n % BOOKS.length]!);
          s.px(cx, ry + rowH - bh, K[7]);
        }
        cx += bw;
        n = n * 3 + 1;
        if (n > 9999) n %= 97;
      }
    }
  }
  rect(s, x, y + 15, TILE, 1, K[0]);
  if (!same(-1)) rect(s, x, top, 1, height, dark);
  if (!same(1)) rect(s, x + 15, top, 1, height, dark);
}

export function paintCounter(st: Stage, tx: number, ty: number): void {
  const g = st.grid;
  const c = st.below;
  const x = tx * TILE;
  const y = ty * TILE;
  const place = setting(st);
  const same = (dx: number, dy: number) => g.inside(tx + dx, ty + dy) && g.kind(tx + dx, ty + dy) === 'counter';
  const [dark, front, trim, top, light] =
    place === 'centre' ? [R[0], K[6], R[2], C[3], K[7]] : place === 'shop' ? [W[0], K[6], W[2], W[5], K[7]] : place === 'lab' ? [T[0], T[3], W[2], K[6], K[7]] : [E[0], E[2], E[3], E[4], E[5]];
  const open = !same(0, 1);
  rect(c, x, y, TILE, TILE, top);
  if (!same(0, -1)) {
    rect(c, x, y, TILE, 1, dark);
    rect(c, x, y + 1, TILE, 1, light);
  }
  if (open) {
    rect(c, x, y + 7, TILE, 1, light);
    rect(c, x, y + 8, TILE, 7, front);
    rect(c, x, y + 8, TILE, 1, dark);
    rect(c, x, y + 11, TILE, 2, trim);
    rect(c, x, y + 15, TILE, 1, dark);
    if (place === 'home') for (let i = 0; i < TILE; i += 8) rect(c, x + i, y + 9, 1, 6, dark);
  }
  if (!same(-1, 0)) rect(c, x, y, 1, TILE, dark);
  if (!same(1, 0)) rect(c, x + 15, y, 1, TILE, dark);
  // Un objet de temps en temps : caisse, plante, registre.
  if (!open) return;
  const mid = !same(1, 0) ? 'plant' : !same(-1, 0) ? 'till' : null;
  if (mid === 'plant') plant(c, x + 6, y - 1, 5);
  else if (mid === 'till') {
    rect(c, x + 3, y + 1, 9, 5, K[1]);
    rect(c, x + 4, y + 1, 7, 2, W[3]);
    rect(c, x + 4, y + 4, 7, 1, T[3]);
  }
}

function plant(s: Surface, x: number, y: number, pot: number): void {
  pattern(s, ['..g.g..', '.ghghg.', 'ghhghhg', '.ghhhg.', '..ghg..'], x - 1, y, { g: H[1], h: H[3] });
  rect(s, x + 1, y + 5, 4, pot - 2, O[3]);
  rect(s, x + 1, y + 5, 4, 1, O[4]);
}

export function paintTable(st: Stage, tx: number, ty: number): void {
  const g = st.grid;
  const c = st.below;
  const x = tx * TILE;
  const y = ty * TILE;
  const lab = setting(st) === 'lab';
  const same = (dx: number, dy: number) => g.inside(tx + dx, ty + dy) && g.kind(tx + dx, ty + dy) === 'table';
  const [dark, side, top, light] = lab ? [T[0], T[2], K[5], K[7]] : [E[1], E[2], E[4], E[5]];
  const l = same(-1, 0);
  const r = same(1, 0);
  const u = same(0, -1);
  const d = same(0, 1);
  const x0 = x + (l ? 0 : 1);
  const w = TILE - (l ? 0 : 1) - (r ? 0 : 1);
  const h = d ? TILE : 10;
  if (!d) {
    st.shadow(x + 8, y + 14, 8, 1);
    rect(c, x0, y + 10, w, 3, side);
    rect(c, x0, y + 13, w, 1, dark);
    if (!l) rect(c, x + 2, y + 11, 3, 4, dark);
    if (!r) rect(c, x + 11, y + 11, 3, 4, dark);
  }
  rect(c, x0, y, w, h, top);
  if (!u) rect(c, x0, y, w, 1, dark);
  if (!u) rect(c, x0, y + 1, w, 1, light);
  if (!d) rect(c, x0, y + h - 1, w, 1, side);
  if (!l) rect(c, x0, y, 1, d ? TILE : 13, dark);
  if (!r) rect(c, x0 + w - 1, y, 1, d ? TILE : 13, dark);
  const v = (tx * 5 + ty * 3) % 6;
  if (lab) {
    if (v === 0 || v === 3) screen(st, c, x + 3, y - (u ? 0 : 3), tx + ty);
    else if (v === 1) pattern(c, ['.ww...w.', '.gg..www', 'gggg.vvv', 'gGGg.vvv'], x + 4, y + 3, { w: K[7], g: H[4], G: H[2], v: V[3] });
    else if (v === 2) paper(c, x + 4, y + 3);
    else if (v === 4) pattern(c, ['kkkkkkk', 'kbrgybk', 'kkkkkkk'], x + 4, y + 4, { k: T[0], b: W[3], r: R[2], g: H[3], y: Y[2] });
    return;
  }
  if (!l && r && !u) return void plantPot(c, x + 5, y - 1);
  if (v === 1 || v === 4) pattern(c, ['.www.', 'wbbbw', '.www.'], x + 5, y + 3, { w: K[7], b: Y[1] });
  else if (v === 2) paper(c, x + 4, y + 3);
  else if (v === 3) pattern(c, ['rrr..', 'rrrr.', 'rrr.r', 'rrrr.'], x + 5, y + 2, { r: W[2] });
}

function plantPot(s: Surface, x: number, y: number): void {
  pattern(s, ['.p.y.', 'pyppy', '.pgp.', '..g..', '.bbb.', '.bBb.', '.bbb.'], x, y, { p: C[4], y: Y[3], g: H[2], b: W[3], B: W[5] });
}

function paper(s: Surface, x: number, y: number): void {
  pattern(s, ['wwwwww', 'wkkkww', 'wwwwww', 'wkkkkw', 'wwwwww'], x, y, { w: K[7], k: K[4] });
}

function screen(st: Stage, s: Surface, x: number, y: number, seed: number): void {
  rect(s, x, y, 10, 8, T[0]);
  rect(s, x + 1, y + 1, 8, 5, W[1]);
  const shift = (st.frame + seed) % 4;
  for (let i = 0; i < 8; i++) s.px(x + 1 + i, y + 2 + ((i + shift) % 4 === 0 ? 2 : (i + shift) % 4 === 2 ? 0 : 1), W[5]);
  rect(s, x + 3, y + 8, 4, 1, T[1]);
}

/** PC et terminaux : un écran qui clignote doucement. */
export function paintTerminal(st: Stage, tx: number, ty: number): void {
  const x = tx * TILE;
  const y = ty * TILE;
  const s = st.raised(tx, ty);
  const top = st.isSolid(tx, ty - 1) || st.canRise(tx, ty) ? y - 5 : y;
  st.shadow(x + 8, y + 14, 7, 2);
  rect(s, x + 1, y + 7, 14, 8, T[0]);
  rect(s, x + 2, y + 8, 12, 6, T[2]);
  rect(s, x + 2, y + 8, 12, 1, T[4]);
  rect(s, x + 3, y + 10, 10, 1, K[1]);
  rect(s, x + 3, y + 12, 6, 1, K[1]);
  s.px(x + 12, y + 12, st.frame % 4 < 2 ? H[4] : H[1]);
  rect(s, x + 1, top, 14, y + 7 - top, K[1]);
  rect(s, x + 2, top + 1, 12, y + 5 - top, W[1]);
  rect(s, x + 2, top + 1, 12, 1, W[3]);
  const cursor = st.frame % 4 < 2;
  pattern(s, ['ww.www.w', '........', 'www.ww..'], x + 4, top + 3, { w: W[5] });
  if (cursor) rect(s, x + 11, top + 5, 2, 1, K[7]);
}

export function paintBed(st: Stage, tx: number, ty: number): void {
  const x = tx * TILE;
  const y = ty * TILE;
  const s = st.raised(tx, ty);
  const f = st.theme.fabric;
  const top = st.isSolid(tx, ty - 1) ? y - 6 : y;
  rect(s, x + 1, top, 14, y + 15 - top, E[1]);
  rect(s, x + 2, top + 1, 12, 2, E[3]);
  rect(s, x + 2, top + 3, 12, 6, K[6]);
  rect(s, x + 3, top + 3, 10, 4, K[7]);
  rect(s, x + 3, top + 7, 10, 1, K[5]);
  rect(s, x + 2, top + 9, 12, y + 13 - top - 9, f[1]!);
  rect(s, x + 2, top + 9, 12, 2, K[7]);
  rect(s, x + 2, top + 11, 12, 1, f[0]!);
  for (let j = top + 12; j < y + 13; j++) for (let i = 0; i < 12; i++) if ((i + j) % 6 === 0) s.px(x + 2 + i, j, f[2]!);
  rect(s, x + 2, y + 13, 12, 1, E[3]);
  frame(s, x + 1, top, 14, y + 15 - top, E[1]);
  rect(s, x + 1, y + 15, 14, 1, K[0]);
}

/** Miroir sur pied : cadre doré, reflet bleu. */
export function paintMirror(st: Stage, tx: number, ty: number): void {
  const x = tx * TILE;
  const y = ty * TILE;
  const s = st.raised(tx, ty);
  const top = st.canRise(tx, ty) ? y - 7 : y;
  st.shadow(x + 9, y + 14, 6, 2);
  for (let j = top; j < y + 12; j++) {
    const k = j - top;
    const half = k === 0 ? 3 : k === 1 ? 5 : 6;
    for (let i = -half; i < half; i++) {
      const edge = i === -half || i === half - 1 || k === 0 || j === y + 11;
      const inner = i === -half + 1 || i === half - 2 || k === 1 || j === y + 10;
      const shine = (((i + k) % 9) + 9) % 9;
      s.px(x + 8 + i, j, edge ? E[1] : inner ? Y[2] : shine < 2 ? K[7] : shine === 4 ? W[5] : W[4]);
    }
  }
  rect(s, x + 4, y + 12, 8, 1, Y[2]);
  rect(s, x + 3, y + 13, 10, 2, E[1]);
  rect(s, x + 4, y + 13, 8, 1, Y[1]);
}

/** Tapis d'un seul tenant, bordé d'un galon. */
export function paintCarpet(st: Stage, tx: number, ty: number): void {
  const g = st.grid;
  const x = tx * TILE;
  const y = ty * TILE;
  const c = st.below;
  const [d, b, l] = st.theme.fabric as [string, string, string];
  const same = (dx: number, dy: number) => g.inside(tx + dx, ty + dy) && g.kind(tx + dx, ty + dy) === 'carpet';
  rect(c, x, y, TILE, TILE, b);
  if ((tx + ty) % 2 === 0) pattern(c, ['...d...', '..dld..', '.dlbld.', '..dld..', '...d...'], x + 4, y + 5, { d, l, b });
  const edge = (px: number, py: number, w: number, h: number, color: string) => rect(c, x + px, y + py, w, h, color);
  if (!same(-1, 0)) (edge(0, 0, 1, 16, d), edge(2, 0, 1, 16, Y[2]));
  if (!same(1, 0)) (edge(15, 0, 1, 16, d), edge(13, 0, 1, 16, Y[2]));
  if (!same(0, -1)) (edge(0, 0, 16, 1, d), edge(same(-1, 0) ? 0 : 2, 2, 16 - (same(-1, 0) ? 0 : 2) - (same(1, 0) ? 0 : 2), 1, Y[2]));
  if (!same(0, 1)) (edge(0, 15, 16, 1, d), edge(same(-1, 0) ? 0 : 2, 13, 16 - (same(-1, 0) ? 0 : 2) - (same(1, 0) ? 0 : 2), 1, Y[2]));
}

/** Paillasson de sortie, avec une flèche vers le dehors. */
export function paintMat(st: Stage, tx: number, ty: number): void {
  const x = tx * TILE;
  const y = ty * TILE;
  const c = st.below;
  const [d, b, l] = st.theme.fabric as [string, string, string];
  rect(c, x + 1, y + 2, 14, 11, d);
  rect(c, x + 2, y + 3, 12, 9, b);
  frame(c, x + 3, y + 4, 10, 7, l);
  pattern(c, ['wwwwww', '.wwww.', '..ww..'], x + 5, y + 6, { w: S[3] });
  for (let i = 0; i < TILE; i++) {
    c.px(x + i, y + 14, i % 2 ? K[7] : Y[3]);
    c.px(x + i, y + 15, K[7]);
  }
}
