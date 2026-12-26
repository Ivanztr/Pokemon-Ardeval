/**
 * Terrains : sols, chemins, sable, eau, lave, glace, nuages, gouffres, planchers, herbes.
 * Chaque matière est un masque aux coins arrondis, peint par-dessus la précédente ; ses bords et ses
 * motifs ne dépendent que des cases voisines et d'une variante par case, pour que les tuiles se répètent.
 * `f` : image de l'animation (0 à 3) pour l'eau, la lave, les courants, les herbes et le vent.
 */
import { PAL } from '../../../data-src/palette';
import type { BiomeTheme } from '../../../data-src/world/biomes';
import { TILE, hash, pattern, rect, type Canvas } from './canvas';
import type { Grid } from './grid';
import { grain, mix, noise, tone } from './texture';

export const FRAMES = 4;

const { ink: K, water: W, fire: Y, ochre: O, earth: E, stone: T } = PAL;
type Inside = (px: number, py: number) => boolean;

/** Cases où un masque peut avoir des pixels : ses cases et leurs voisines (coins rentrants). */
function cellsOf(g: Grid, member: (x: number, y: number) => boolean): Array<[number, number]> {
  const out: Array<[number, number]> = [];
  for (let y = 0; y < g.height; y++) {
    for (let x = 0; x < g.width; x++) {
      let near = false;
      for (let dy = -1; dy <= 1 && !near; dy++) for (let dx = -1; dx <= 1 && !near; dx++) near = member(Math.max(0, Math.min(g.width - 1, x + dx)), Math.max(0, Math.min(g.height - 1, y + dy)));
      if (near) out.push([x, y]);
    }
  }
  return out;
}

function eachPixel(cells: ReadonlyArray<readonly [number, number]>, inside: Inside, paint: (x: number, y: number) => void): void {
  for (const [tx, ty] of cells) {
    for (let y = ty * TILE; y < (ty + 1) * TILE; y++) for (let x = tx * TILE; x < (tx + 1) * TILE; x++) if (inside(x, y)) paint(x, y);
  }
}

/** Nombre de pixels jusqu'à la sortie du masque dans une direction (max + 1 si plus loin). */
function toEdge(inside: Inside, x: number, y: number, dx: number, dy: number, max: number): number {
  for (let i = 1; i <= max; i++) if (!inside(x + dx * i, y + dy * i)) return i;
  return max + 1;
}

/** Variante d'une case : 0 à n − 1, toujours la même pour la même case. */
const variant = (tx: number, ty: number, n: number, seed: number): number => Math.floor(hash(tx, ty, seed) * n);

/** Pose des motifs dans une case, à des places tirées de la variante. */
function scatter(c: Canvas, tx: number, ty: number, v: number, slots: number, place: (x: number, y: number, r: number) => void, seed: number): void {
  for (let i = 0; i < slots; i++) {
    const r = hash(v * 7 + i, seed, 41);
    const x = tx * TILE + ((i % 2) * 8) + Math.floor(hash(v, i, seed) * 4);
    const y = ty * TILE + (Math.floor(i / 2) * 8) + Math.floor(hash(i, v, seed + 1) * 5);
    place(x, y, r);
  }
}

// --- Sol nu --------------------------------------------------------------------------------

/** Couleur du sol nu en un pixel, hors motifs. */
function groundColor(th: BiomeTheme, x: number, y: number): string {
  const [d, b, l] = th.ground as [string, string, string];
  switch (th.groundStyle) {
    case 'grass':
      // Les plaques d'herbe ont un bord en brins : chaque colonne lit le bruit un peu plus haut ou plus bas.
      return tone(d, b, l, noise(x, y + Math.floor(grain(x, y >> 3, 6) * 5), 201), 0.95);
    case 'snow': {
      const n = noise(x, y * 2, 205);
      return grain(x, y, 8) > 0.992 ? K[7] : tone(d, b, l, n, 0.8);
    }
    case 'earth': {
      if (th.tree === 'cactus' && b === th.sand[1]) return dune(d, b, l, x, y);
      const g = grain(x, y, 9);
      return g > 0.975 ? mix(b, l, 0.5) : g < 0.025 ? mix(b, d, 0.6) : tone(d, b, l, noise(x, y, 209), 0.85);
    }
    default: {
      const g = grain(x, y, 10);
      return g > 0.97 ? mix(b, l, 0.45) : g < 0.04 ? mix(b, d, 0.6) : tone(d, b, l, noise(x, y, 213), 0.9);
    }
  }
}

/** Sable : nappes douces et rides laissées par le vent. */
function dune(d: string, b: string, l: string, x: number, y: number): string {
  const n = noise(x, y, 217);
  const ride = Math.sin(((y + n * 26) / 8) * Math.PI * 2);
  const g = grain(x, y, 12);
  if (g > 0.985) return mix(b, d, 0.55);
  if (n > 0.46 && ride > 0.93) return mix(b, d, 0.36);
  if (n > 0.46 && ride < -0.8 && ride > -0.97) return mix(b, l, 0.6);
  return tone(d, b, l, n, 0.55);
}

function paintGroundCell(c: Canvas, th: BiomeTheme, tx: number, ty: number): void {
  const x0 = tx * TILE;
  const y0 = ty * TILE;
  const [d, b, l] = th.ground as [string, string, string];
  // Même damier de 8 cases que le bruit.
  const [mx, my] = [((tx % 8) + 8) % 8, ((ty % 8) + 8) % 8];
  const v = variant(mx, my, 9, 7);
  if (th.groundStyle === 'paved') {
    const split = v === 0;
    const worn = mix(b, hash(mx, my, 15) < 0.5 ? d : l, hash(my, mx, 16) * 0.3 > 0.16 ? 0.26 : 0.1);
    for (let j = 0; j < TILE; j++) {
      for (let i = 0; i < TILE; i++) {
        const g = grain(x0 + i, y0 + j, 18);
        c.px(x0 + i, y0 + j, g > 0.95 ? mix(worn, l, 0.4) : g < 0.05 ? mix(worn, d, 0.4) : worn);
      }
    }
    for (let i = 0; i < TILE; i++) {
      c.px(x0 + i, y0 + 15, d);
      c.px(x0 + 15, y0 + i, d);
      if (i < 15) {
        c.px(x0 + i, y0, l);
        c.px(x0, y0 + i, l);
      }
      if (split && i > 0 && i < 15) {
        c.px(x0 + 7, y0 + i, d);
        c.px(x0 + 8, y0 + i, l);
      }
    }
    if (v === 4) pattern(c, ['d....', '.d...', '.dd..', '...d.', '...dd'], x0 + 4, y0 + 5, { d });
    if (v === 5) pattern(c, ['.g.', 'ghg', '.gg'], x0 + 12, y0 + 12, { g: PAL.grass[1], h: PAL.grass[2] });
    return;
  }
  if (th.groundStyle === 'marble') {
    const alt = (tx + ty) % 2 === 0;
    const base = alt ? l : b;
    const vein = alt ? b : l;
    for (let j = 0; j < TILE; j++) {
      for (let i = 0; i < TILE; i++) {
        const n = noise(x0 + i, y0 + j, 221);
        // Veines : lignes de niveau du bruit.
        const line = Math.abs(((n * 9) % 1) - 0.5) < 0.05;
        c.px(x0 + i, y0 + j, i === 15 || j === 15 ? d : (i === 0 || j === 0) && !alt ? mix(base, K[7], 0.5) : line ? mix(base, vein, 0.75) : base);
      }
    }
    return;
  }
  for (let y = y0; y < y0 + TILE; y++) for (let x = x0; x < x0 + TILE; x++) c.px(x, y, groundColor(th, x, y));
  // Les détails suivent la vraie place de la case, pour ne pas revenir en grille ; quatre places possibles.
  const spot = Math.floor(hash(tx, ty, 21) * 4);
  const at = (salt: number, n: number) => Math.floor(hash(spot, salt, 19) * n);
  const roll = hash(tx, ty, 23);
  if (th.groundStyle === 'grass') {
    const h = mix(l, K[7], 0.25);
    for (let i = 0; i < 3; i++) {
      const r = hash(mx * 8 + my, i, 25);
      const [x, y] = [x0 + 1 + Math.floor(hash(mx * 8 + my, i, 26) * 11), y0 + 1 + Math.floor(hash(mx * 8 + my, i, 27) * 11)];
      if (r < 0.3) pattern(c, ['l...l', '.l.l.', '.dld.', '..d..'], x, y, { l, d });
      else if (r < 0.5) pattern(c, ['.l..', 'l.l.', '.dd.'], x, y, { l, d });
      else if (r < 0.62) pattern(c, ['d.d', '.d.'], x, y, { d });
    }
    if (roll < 0.06) {
      const [p, m] = th.flowers[at(9, th.flowers.length)]!;
      pattern(c, ['.p.', 'pmp', '.p.', '.d.'], x0 + 3 + at(10, 8), y0 + 3 + at(11, 8), { p: mix(p, l, 0.2), m, d });
    } else if (roll < 0.085) pattern(c, ['.hh.', 'hsss', 'ssst', '.tt.'], x0 + 3 + at(12, 8), y0 + 4 + at(13, 8), { h, s: T[3], t: T[1] });
    else if (roll < 0.18) pattern(c, ['.l.l.', 'lglgl', 'dgdgd', '.d.d.'], x0 + 3 + at(14, 7), y0 + 3 + at(15, 8), { l, g: b, d });
    return;
  }
  if (th.groundStyle === 'snow') {
    if (roll < 0.12) pattern(c, ['...llll...', '.lllllllb.', 'dbbbbbbbdd', '..dddddd..'], x0 + 2 + at(1, 4), y0 + 3 + at(2, 8), { l: K[7], b, d });
    else if (roll < 0.15) pattern(c, ['.w...w.', 'gww.wwg', '.gg.gg.'], x0 + 3 + at(3, 5), y0 + 5 + at(4, 6), { w: th.tall[2]!, g: th.tall[1]! });
    else if (roll < 0.28) pattern(c, ['.dd..', 'd..dd'], x0 + 3 + at(5, 7), y0 + 4 + at(6, 8), { d });
    return;
  }
  // Terre, cendre : cailloux, fissures, petits os du désert.
  const dark = mix(d, K[0], 0.25);
  if (roll < 0.08) pattern(c, ['.lll.', 'lbbbd', 'bbbdd', '.kkk.'], x0 + 2 + at(1, 8), y0 + 3 + at(2, 9), { l, b: mix(b, l, 0.4), d, k: dark });
  else if (roll < 0.17) pattern(c, ['.ll..', 'lbd..', '.k.ll', '...dk'], x0 + 2 + at(3, 8), y0 + 3 + at(4, 9), { l, b, d, k: dark });
  else if (roll < 0.26) pattern(c, ['k......', '.kk....', '...k...', '...kkk.', '.....k.', '......k'], x0 + 2 + at(5, 6), y0 + 3 + at(6, 7), { k: mix(d, K[0], 0.12) });
  else if (roll < 0.275 && th.tree === 'cactus') pattern(c, ['ww....w', '.wwwww.', 'ww....w'], x0 + 3 + at(7, 6), y0 + 5 + at(8, 6), { w: K[6] });
}

// --- Chemins, sable ------------------------------------------------------------------------

/** Bord naturel : la limite d'une matière ondule de un ou deux pixels. */
function wander(x: number, y: number): [number, number] {
  return [x + Math.round((noise(x * 2, y * 2, 229) - 0.5) * 6), y + Math.round((noise(x * 2, y * 2, 233) - 0.5) * 6)];
}

function paintPath(c: Canvas, g: Grid, th: BiomeTheme): void {
  // Le chemin passe sous le seuil des portes.
  const member = (x: number, y: number) => g.terrainAt(x, y) === 'path' || (g.kind(x, y) === 'door' && g.terrainAt(x, y + 1) === 'path');
  const cells = cellsOf(g, member);
  if (cells.length === 0) return;
  const smooth = g.mask(member, 6);
  const inside: Inside = th.pathStyle === 'paved' ? smooth : (x, y) => smooth(...wander(x, y));
  const [d, b, l] = th.path as [string, string, string];
  eachPixel(cells, inside, (x, y) => {
    const g0 = grain(x, y, 31);
    let color = g0 > 0.97 ? mix(b, l, 0.55) : g0 < 0.035 ? mix(b, d, 0.55) : tone(d, b, l, noise(x, y, 225), 0.8);
    if (th.pathStyle === 'paved') {
      const row = Math.floor(y / 8);
      const jx = (((x + (row % 2) * 4) % 8) + 8) % 8;
      const slab = grain(Math.floor((x + (row % 2) * 4) / 8), row, 33);
      color = mix(b, slab < 0.5 ? d : l, slab < 0.2 || slab > 0.8 ? 0.3 : 0.1);
      if (y % 8 === 7 || jx === 7) color = d;
      else if (y % 8 === 0 && jx < 6) color = l;
    }
    if (!inside(x, y - 1) || (!inside(x, y - 2) && hash(x >> 1, y & 15, 3) < 0.6)) color = d;
    else if (!inside(x - 1, y) || !inside(x + 1, y)) color = d;
    else if (!inside(x, y + 1)) color = th.pathStyle === 'paved' ? d : l;
    c.px(x, y, color);
  });
  if (th.pathStyle === 'paved') return;
  for (const [tx, ty] of cells) {
    if (!member(tx, ty)) continue;
    scatter(c, tx, ty, variant(tx, ty, 9, 17), 4, (x, y, r) => {
      if (!inside(x - 2, y) || !inside(x + 4, y + 3) || !inside(x, y - 2) || !inside(x + 1, y + 4)) return;
      if (r < 0.2) pattern(c, ['.ll.', 'lbbd', '.dd.'], x, y, { l: mix(l, K[7], 0.3), b: l, d });
      else if (r < 0.36) pattern(c, ['l.', '.l'], x, y, { l });
      else if (r < 0.46) c.px(x, y, d);
    }, 21);
  }
}

function paintSand(c: Canvas, g: Grid, th: BiomeTheme): void {
  const member = g.isTerrain('sand', 'quicksand');
  const cells = cellsOf(g, member);
  if (cells.length === 0) return;
  const smooth = g.mask(member, 6);
  const inside: Inside = (x, y) => smooth(...wander(x, y));
  const [d, b, l] = th.sand as [string, string, string];
  // Désert : le sol nu est déjà du sable, sans bord à marquer.
  const plain = b === th.ground[1];
  eachPixel(cells, inside, (x, y) => {
    const base = dune(d, b, l, x, y);
    if (plain) return c.px(x, y, base);
    const edge = !inside(x, y - 1) || !inside(x - 1, y) || !inside(x + 1, y);
    const soft = !inside(x, y - 2) && hash(x & 15, y & 15, 5) < 0.5;
    c.px(x, y, edge || soft ? d : !inside(x, y + 1) ? l : base);
  });
  for (const [tx, ty] of cells) {
    if (!member(tx, ty)) continue;
    scatter(c, tx, ty, variant(tx, ty, 9, 19), 4, (x, y, r) => {
      if (!inside(x - 1, y) || !inside(x + 6, y + 3) || !inside(x, y - 2) || !inside(x + 1, y + 4)) return;
      if (r < 0.1) pattern(c, ['.ll.', 'lbbd', '.dd.'], x, y, { l, b, d });
    }, 23);
  }
}

/** Laisse de mer : coquillages et étoiles de mer, sur les plages seulement. */
function paintShells(c: Canvas, g: Grid, th: BiomeTheme): void {
  if (th.sand[1] === th.ground[1] || th.tree === 'burnt') return;
  for (let ty = 0; ty < g.height; ty++) {
    for (let tx = 0; tx < g.width; tx++) {
      if (g.terrainAt(tx, ty) !== 'sand' || g.kind(tx, ty) !== 'sand') continue;
      const r = hash(tx, ty, 35);
      const [x, y] = [tx * TILE + 3 + Math.floor(hash(ty, tx, 36) * 3) * 3, ty * TILE + 5];
      if (r < 0.035) pattern(c, ['..r..', 'rrorr', '.rrr.', '.r.r.'], x, y, { r: PAL.red[3], o: Y[3] });
      else if (r < 0.085) pattern(c, ['.ww.', 'wpwp', 'wwww', '.dd.'], x, y, { w: K[7], p: PAL.skin[5], d: th.sand[0]! });
    }
  }
}

function paintQuicksand(c: Canvas, g: Grid, th: BiomeTheme, f: number): void {
  const member = g.isTerrain('quicksand');
  const inside = g.mask(member, 5);
  const [d, b, l] = th.sand as [string, string, string];
  const dark = th.path[0]!;
  eachPixel(cellsOf(g, member), inside, (x, y) => {
    const dx = (((x % 16) + 16) % 16) - 7.5;
    const dy = ((((y % 16) + 16) % 16) - 7.5) * 1.3;
    const turn = Math.atan2(dy, dx) / (Math.PI * 2) + Math.hypot(dx, dy) / 7 - f / FRAMES;
    const band = ((turn % 1) + 1) % 1;
    const rim = !inside(x, y - 1) || !inside(x - 1, y) || !inside(x + 1, y) || !inside(x, y + 1);
    c.px(x, y, rim ? dark : Math.hypot(dx, dy) < 1.6 ? dark : band < 0.3 ? d : band < 0.45 ? l : b);
  });
}

// --- Liquides ------------------------------------------------------------------------------

interface Liquid {
  /** Fond d'ombre, ombre, base, reflet, reflet vif, écume. */
  ramp: readonly string[];
  bank: string;
  bubbles: boolean;
}

const GLINT = [
  { rows: ['.ll.'], dx: 1 },
  { rows: ['.llll.', 'l....l'], dx: 0 },
  { rows: ['.ww...', 'l..lll'], dx: 0 },
  { rows: [], dx: 0 },
] as const;

/** Eau du large : plus sombre loin des bords, avec des mailles de lumière qui ondulent. */
function waterColor(wa: readonly string[], inside: Inside, x: number, y: number, f: number): string {
  const far = [[14, 0], [-14, 0], [0, 14], [0, -20], [10, 10], [-10, 10]].filter(([dx, dy]) => inside(x + dx!, y + dy!)).length;
  const deep = far === 6 ? mix(wa[2]!, wa[1]!, noise(x, y, 241) > 0.5 ? 0.42 : 0.28) : far >= 4 ? mix(wa[2]!, wa[1]!, 0.12) : mix(wa[2]!, wa[3]!, 0.35);
  const turn = (f / FRAMES) * Math.PI * 2;
  const a = (Math.PI * 2) / 64;
  const w1 = Math.sin(x * a * 2 + Math.sin(y * a * 3 + turn) * 1.5);
  const w2 = Math.sin(y * a * 4 + Math.sin(x * a * 2 - turn) * 1.7);
  const net = Math.abs(w1 + w2);
  return net < 0.09 ? mix(deep, wa[3]!, 0.75) : net < 0.2 ? mix(deep, wa[3]!, 0.32) : deep;
}

/** Surface d'eau ou de lave : berge haute dans l'ombre au nord, écume sur les autres bords, reflets animés. */
function paintLiquid(c: Canvas, g: Grid, member: (x: number, y: number) => boolean, liquid: Liquid, f: number): void {
  const cells = cellsOf(g, member);
  if (cells.length === 0) return;
  const inside = g.mask(member, 7);
  const wa = liquid.ramp as [string, string, string, string, string, string];
  const pulse = f % 2 === 0;
  for (const [tx, ty] of cells) {
    for (let y = ty * TILE; y < (ty + 1) * TILE; y++) {
      for (let x = tx * TILE; x < (tx + 1) * TILE; x++) {
        if (!inside(x, y)) {
          if (inside(x, y + 1) || inside(x + 1, y) || inside(x - 1, y) || inside(x, y - 1)) c.px(x, y, liquid.bank);
          continue;
        }
        const up = toEdge(inside, x, y, 0, -1, 7);
        let color: string = liquid.bubbles ? tone(wa[1], wa[2], wa[3], noise(x, y, 237), 1.1) : waterColor(wa, inside, x, y, f);
        if (up <= 3) color = liquid.bank;
        else if (up === 4) color = wa[0];
        else if (up <= 6 || (up === 7 && (x + y) % 2 === 0)) color = wa[1];
        else {
          const side = Math.min(toEdge(inside, x, y, -1, 0, 3), toEdge(inside, x, y, 1, 0, 3), toEdge(inside, x, y, 0, 1, 3));
          if (side === 1) color = wa[5];
          else if (side === 2) color = pulse ? wa[4] : wa[3];
          else if (side === 3 && pulse) color = wa[3];
        }
        c.px(x, y, color);
      }
    }
    if (!member(tx, ty)) continue;
    const v = variant(tx, ty, 6, 27);
    for (let i = 0; i < 2; i++) {
      const ox = tx * TILE + 1 + Math.floor(hash(v, i, 28) * 8);
      const oy = ty * TILE + 2 + i * 8 + Math.floor(hash(i, v, 29) * 3);
      if (hash(v, i, 30) > 0.72) continue;
      const far = [-3, 0, 4, 8].every((a) => inside(ox + a, oy) && inside(ox + a, oy + 4) && inside(ox + a, oy - 7));
      if (!far) continue;
      if (liquid.bubbles && i === 1) {
        if ((f + v) % 4 < 2) pattern(c, ['.oo.', 'owwo', '.oo.'], ox, oy - 1, { o: wa[3], w: wa[4] });
        else if ((f + v) % 4 === 2) pattern(c, ['w..w', '....', 'w..w'], ox, oy - 1, { w: wa[3] });
        continue;
      }
      const g0 = GLINT[(f + v + i * 2) % 4]!;
      pattern(c, g0.rows, ox + g0.dx, oy, { l: wa[3], w: wa[4] });
    }
  }
}

function paintPool(c: Canvas, g: Grid, th: BiomeTheme, f: number): void {
  const member = g.isTerrain('pool');
  const cells = cellsOf(g, member);
  if (cells.length === 0) return;
  paintLiquid(c, g, member, { ramp: th.water, bank: K[4], bubbles: false }, 3);
  for (const [tx, ty] of cells) {
    if (!member(tx, ty)) continue;
    paintCurrentCell(c, g.kind(tx, ty), tx * TILE, ty * TILE, f, th.water[5]!, th.water[1]!);
  }
}

/** Chevrons qui avancent dans le sens du courant (4 images de 4 pixels : la boucle est parfaite). */
export function paintCurrentCell(c: Canvas, kind: string, x0: number, y0: number, f: number, light: string, dark: string): void {
  const s = f * 4;
  for (let k = 0; k < 16; k += 8) {
    for (let i = 0; i < 4; i++) {
      const put = (u: number, v: number) => {
        const a = (((u + s + k) % 16) + 16) % 16;
        const along = kind === 'currentEast' || kind === 'currentSouth' ? a : 15 - a;
        for (const [d, color] of [[0, light], [-1, dark]] as const) {
          const w = kind === 'currentEast' || kind === 'currentSouth' ? along + d : along - d;
          if (w < 0 || w > 15) continue;
          if (kind === 'currentEast' || kind === 'currentWest') c.px(x0 + w, y0 + v, color);
          else c.px(x0 + v, y0 + w, color);
        }
      };
      put(i, 4 + i);
      put(i, 11 - i);
    }
  }
}

function paintSwamp(c: Canvas, g: Grid, th: BiomeTheme, f: number): void {
  const member = g.isTerrain('swamp');
  const cells = cellsOf(g, member);
  if (cells.length === 0) return;
  const inside = g.mask(member, 7);
  const [, , b, l, w] = th.water as [string, string, string, string, string];
  eachPixel(cells, inside, (x, y) => {
    const rim = !inside(x, y - 1) || !inside(x - 1, y) || !inside(x + 1, y);
    const second = !inside(x, y - 2) || !inside(x, y - 3);
    c.px(x, y, rim ? th.bank : second ? th.water[1]! : !inside(x, y + 1) ? l : b);
  });
  for (const [tx, ty] of cells) {
    if (!member(tx, ty)) continue;
    const v = variant(tx, ty, 6, 37);
    const x0 = tx * TILE;
    const y0 = ty * TILE;
    const g0 = GLINT[(f + v) % 4]!;
    if (inside(x0 + 2, y0 + 1) && inside(x0 + 13, y0 + 15)) pattern(c, g0.rows, x0 + 7 + (v % 3), y0 + 11, { l, w });
    if (v === 1 || v === 4) reeds(c, x0 + 2 + v, y0 + 2, th, (f + v) % 4);
    if (v === 3) pattern(c, ['.gg.', 'ghhg', '.ggd'], x0 + 4, y0 + 6, { g: PAL.grass[2], h: PAL.grass[3], d: PAL.grass[1] });
  }
}

function reeds(c: Canvas, x: number, y: number, th: BiomeTheme, f: number): void {
  const lean = f === 1 || f === 2 ? 1 : 0;
  for (const [dx, h] of [[0, 8], [3, 11], [6, 7]] as const) {
    const base = y + 12;
    for (let i = 0; i < h; i++) c.px(x + dx + (i > h - 4 ? lean : 0), base - i, i < 2 ? th.tall[0]! : i < h - 3 ? th.tall[2]! : th.tall[3]!);
    c.px(x + dx + 1, base - 2, th.tall[1]!);
  }
}

// --- Glace, roche brûlante, nuages, gouffre ------------------------------------------------

function paintIce(c: Canvas, g: Grid, th: BiomeTheme): void {
  const member = g.isTerrain('ice');
  const cells = cellsOf(g, member);
  if (cells.length === 0) return;
  const inside = g.mask(member, 5);
  eachPixel(cells, inside, (x, y) => {
    const up = toEdge(inside, x, y, 0, -1, 3);
    let color: string = W[4];
    if (up === 1) color = th.bank;
    else if (up <= 3) color = W[3];
    else if (!inside(x - 1, y) || !inside(x + 1, y)) color = W[3];
    else if (!inside(x, y + 1)) color = K[7];
    c.px(x, y, color);
  });
  for (const [tx, ty] of cells) {
    if (!member(tx, ty)) continue;
    const v = variant(tx, ty, 7, 47);
    const x0 = tx * TILE;
    const y0 = ty * TILE;
    const shine = (x: number, y: number, n: number, color: string) => {
      for (let i = 0; i < n; i++) if (inside(x - i, y + i - 3) && inside(x - i, y + i + 1)) c.px(x - i, y + i, color);
    };
    if (v < 3) {
      shine(x0 + 9 + v, y0 + 4, 5, W[5]);
      shine(x0 + 11 + v, y0 + 4, 3, K[7]);
    }
    if (v === 3) shine(x0 + 6, y0 + 8, 3, W[5]);
    if (v === 5) pattern(c, ['d....', '.dd..', '..dd.', '....d'], x0 + 4, y0 + 6, { d: W[3] });
  }
}

function paintHot(c: Canvas, g: Grid, f: number): void {
  const member = g.isTerrain('hot');
  const cells = cellsOf(g, member);
  if (cells.length === 0) return;
  const inside = g.mask(member, 4);
  eachPixel(cells, inside, (x, y) => {
    const rim = !inside(x, y - 1) || !inside(x - 1, y) || !inside(x + 1, y) || !inside(x, y + 1);
    c.px(x, y, rim ? K[0] : O[0]);
  });
  for (const [tx, ty] of cells) if (member(tx, ty)) paintHotCell(c, tx * TILE, ty * TILE, f, variant(tx, ty, 2, 53) === 1);
}

function paintHotCell(c: Canvas, x0: number, y0: number, f: number, flip: boolean): void {
  const glow = f % 4 < 2 ? Y[1] : Y[0];
  const core = f % 4 === 1 ? Y[3] : Y[2];
  pattern(c, [
    '................', '..ppppp..pppp...', '..ppppo..pppo...', '..pppoo.gppoo...', '..oooo.gg.oo....', '......gwg.......', 'gg...gg..gg..pp.', '.wgggg....wggpo.',
    '...gg.pppp..g.o.', '..gg..ppppo.gg..', '.pp.g.pppoo..g..', '.ppog..ooo..ww..', '.poo.g....gg..g.', '.oo..wgggg..pp..', '......g....pppo.', '................',
  ], x0, y0, { p: O[1], o: E[0], g: glow, w: core }, flip);
}

/** Mer de nuages : le bord du sol tombe, les nuages moutonnent en contrebas. */
function paintClouds(c: Canvas, g: Grid, th: BiomeTheme): void {
  const member = g.isTerrain('cloud');
  const cells = cellsOf(g, member);
  if (cells.length === 0) return;
  const inside = g.mask(member, 8);
  eachPixel(cells, inside, (x, y) => {
    const up = toEdge(inside, x, y, 0, -1, 9);
    const wave = Math.round(Math.sin(((x % 16) / 16) * Math.PI * 2) * 1.2);
    if (up <= 5 + wave) c.px(x, y, up === 1 ? th.ground[0]! : up <= 2 ? th.rock[3]! : up <= 4 ? th.rock[2]! : th.rock[1]!);
    else if (up <= 7 + wave) c.px(x, y, W[4]);
    else c.px(x, y, !inside(x - 1, y) || !inside(x + 1, y) || !inside(x, y + 1) ? W[4] : K[7]);
  });
  for (const [tx, ty] of cells) {
    if (!member(tx, ty)) continue;
    const v = variant(tx, ty, 5, 57);
    const x0 = tx * TILE;
    const y0 = ty * TILE;
    const puff = (x: number, y: number, r: number) => {
      for (let j = -r; j <= r; j++) {
        for (let i = -r; i <= r; i++) {
          const q = i * i + j * j;
          if (q > r * r + 1 || !inside(x + i, y + j) || toEdge(inside, x + i, y + j, 0, -1, 8) <= 8) continue;
          const low = j > 0 && q > (r - 1.4) * (r - 1.4);
          if (low) c.px(x + i, y + j, W[5]);
        }
      }
    };
    puff(x0 + 4 + (v % 3), y0 + 5 + (v % 2), 4);
    puff(x0 + 12 - (v % 2), y0 + 11 + (v % 3), 5);
    if (v === 2) puff(x0 + 5, y0 + 14, 3);
  }
}

function paintGap(c: Canvas, g: Grid, th: BiomeTheme): void {
  const member = g.isTerrain('gap');
  const cells = cellsOf(g, member);
  if (cells.length === 0) return;
  const inside = g.mask(member, 5);
  eachPixel(cells, inside, (x, y) => {
    const up = toEdge(inside, x, y, 0, -1, 14);
    let color: string = K[0];
    if (up <= 2) color = th.ground[0]!;
    else if (up <= 6) color = (x + (up > 4 ? 3 : 0)) % 8 === 0 ? th.trunk[0]! : th.trunk[2]!;
    else if (up <= 9) color = (x + 5) % 8 === 0 ? K[0] : th.trunk[1]!;
    else if (up <= 12 && (x + y) % 2 === 0) color = th.trunk[0]!;
    else if (!inside(x - 1, y) || !inside(x + 1, y)) color = th.trunk[0]!;
    c.px(x, y, color);
  });
}

// --- Planchers -----------------------------------------------------------------------------

export function paintFloorCell(c: Canvas, th: BiomeTheme, tx: number, ty: number): void {
  const [d, b, l] = th.floor as [string, string, string];
  const x0 = tx * TILE;
  const y0 = ty * TILE;
  rect(c, x0, y0, TILE, TILE, b);
  if (th.floorStyle === 'wood') {
    for (let row = 0; row < 4; row++) {
      const y = y0 + row * 4;
      // Chaque lame a sa teinte, et un fil du bois.
      const cut = [3, 11, 7, 15][(row + ty) % 4]!;
      for (let i = 0; i < TILE; i++) {
        const board = hash((((tx * 2 + (i > cut ? 1 : 0)) % 8) + 8) % 8, (((ty * 4 + row) % 16) + 16) % 16, 43);
        const wood = mix(b, board < 0.5 ? d : l, board < 0.22 || board > 0.8 ? 0.34 : 0.12);
        for (let j = 0; j < 4; j++) c.px(x0 + i, y + j, noise((x0 + i) >> 1, (y + j) * 5, 245) < 0.36 ? mix(wood, d, 0.3) : wood);
      }
      rect(c, x0, y + 3, TILE, 1, d);
      for (let i = 0; i < TILE; i++) c.px(x0 + i, y, mix(b, l, 0.7));
      const joint = ((row * 7 + ty * 28 + tx * 16) % 24 + 24) % 24;
      const at = [3, 11, 7, 15][(row + ty) % 4]!;
      if (joint < 14) {
        c.px(x0 + at, y, d);
        c.px(x0 + at, y + 1, d);
        c.px(x0 + at, y + 2, d);
      }
    }
  } else if (th.floorStyle === 'tile') {
    for (let j = 0; j < 2; j++) {
      for (let i = 0; i < 2; i++) {
        const x = x0 + i * 8;
        const y = y0 + j * 8;
        if ((i + j) % 2 === 0) rect(c, x, y, 8, 8, l);
        const face = (i + j) % 2 === 0 ? l : b;
        for (let k = 0; k < 4; k++) c.px(x + 1 + k, y + 4 - k, mix(face, K[7], 0.45));
        rect(c, x, y + 7, 8, 1, d);
        rect(c, x + 7, y, 1, 8, d);
      }
    }
  } else if (th.floorStyle === 'stone') {
    const v = variant(tx, ty, 4, 67);
    for (let j = 0; j < TILE; j++) for (let i = 0; i < TILE; i++) c.px(x0 + i, y0 + j, tone(d, b, l, noise(x0 + i, y0 + j, 249), 0.6));
    rect(c, x0, y0 + 15, TILE, 1, d);
    rect(c, x0 + 15, y0, 1, TILE, d);
    rect(c, x0, y0, 15, 1, l);
    rect(c, x0, y0, 1, 15, l);
    if (v < 2) {
      rect(c, x0, y0 + 7, 15, 1, d);
      rect(c, x0, y0 + 8, 15, 1, l);
      rect(c, x0 + (v ? 5 : 9), y0, 1, 7, d);
      rect(c, x0 + (v ? 11 : 4), y0 + 8, 1, 7, d);
    }
    if (v === 3) pattern(c, ['d....', '.d...', '.dd..', '...d.'], x0 + 6, y0 + 5, { d });
  } else {
    if ((tx + ty) % 2 === 0) rect(c, x0, y0, TILE, TILE, l);
    rect(c, x0, y0 + 15, TILE, 1, d);
    rect(c, x0 + 15, y0, 1, TILE, d);
    const v = variant(tx, ty, 4, 68);
    const vein = (tx + ty) % 2 === 0 ? b : l;
    pattern(c, v % 2 ? ['....vv', '..vv..', 'vv....'] : ['v.....', '.vv...', '...vvv'], x0 + 2 + v, y0 + 3 + v * 2, { v: vein });
  }
}

// --- Herbes et fleurs ----------------------------------------------------------------------

const sway = (tx: number, ty: number, f: number): number => ((f + tx + ty) % 4 === 1 ? 1 : 0);

/** Brins d'une touffe : décalage, hauteur, penchant (−1 à gauche, 1 à droite). */
const TUFT = [[0, 5, -1], [1, 8, -1], [2, 6, 0], [3, 10, 0], [4, 7, 1], [5, 9, 1], [6, 5, 1]] as const;

/** Touffe dont le pied est en (x, y) ; la pointe penche avec le vent. */
function tuft(put: (x: number, y: number, color: string) => void, x: number, y: number, th: BiomeTheme, r: number, lean: number): void {
  const [a, b, c, d] = th.tall as [string, string, string, string];
  const flip = r < 0.5;
  for (const [i, h0, bend] of TUFT) {
    const h = h0 + (hash(i, Math.floor(r * 97), 53) < 0.4 ? -1 : 1);
    for (let k = 0; k < h; k++) {
      const t = k / h;
      const dx = Math.round(bend * t * t * 2) + (t > 0.6 ? lean : 0);
      put(x + (flip ? 6 - i - dx : i + dx), y - k, k === 0 ? mix(a, b, 0.4) : t < 0.4 ? (i % 2 ? b : mix(a, b, 0.5)) : t < 0.75 ? (i % 2 ? c : b) : k === h - 1 || i % 2 ? d : c);
    }
  }
}

function paintTallGrass(below: Canvas, above: Canvas, g: Grid, th: BiomeTheme, f: number): void {
  const member = (x: number, y: number) => g.kind(x, y) === 'tallGrass';
  const cells = cellsOf(g, member);
  if (cells.length === 0) return;
  // Pied sombre et irrégulier sous les touffes.
  const smooth = g.mask(member, 6);
  const [a, b] = th.tall as [string, string];
  eachPixel(cells, (x, y) => smooth(...wander(x, y - 1)), (x, y) => below.px(x, y, noise(x, y, 253) > 0.5 ? mix(b, th.ground[0]!, 0.35) : mix(a, b, 0.55)));
  for (let ty = 0; ty < g.height; ty++) {
    for (let tx = 0; tx < g.width; tx++) {
      if (!member(tx, ty) || !g.inside(tx, ty)) continue;
      const [x0, y0] = [tx * TILE, ty * TILE];
      const [mx, my] = [((tx % 8) + 8) % 8, ((ty % 8) + 8) % 8];
      const lean = sway(tx, ty, f);
      for (let row = 0; row < 3; row++) {
        for (let i = 0; i < 3; i++) {
          const r = hash(mx * 3 + i, my * 3 + row, 55);
          const x = x0 + i * 5 + (row % 2 ? 2 : 0) + Math.floor(r * 3) - 1;
          const y = y0 + 5 + row * 5;
          const put = (px: number, py: number, color: string) => {
            // Rien ne sort sur le côté d'un carré d'herbes, ni sur ce qui est posé au-dessus.
            if ((px < x0 && !member(tx - 1, ty)) || (px >= x0 + TILE && !member(tx + 1, ty))) return;
            if (py < y0 && !member(tx, ty - 1) && py < y0 - 3) return;
            below.px(px, py, color);
          };
          tuft(put, x, y, th, r, lean);
        }
      }
    }
  }
  // Devant les pieds de qui traverse : le bas des touffes, repris tel quel du dessin du dessous.
  for (let ty = 0; ty < g.height; ty++) {
    for (let tx = 0; tx < g.width; tx++) {
      if (!member(tx, ty) || !g.inside(tx, ty)) continue;
      for (let i = 0; i < TILE; i++) {
        const x = tx * TILE + i;
        const top = 9 + Math.floor(grain(x, ty, 57) * 3);
        for (let y = ty * TILE + top; y < (ty + 1) * TILE; y++) above.data[y * above.width + x] = below.data[y * below.width + x]!;
      }
    }
  }
}

const FLOWER_SPOTS = [
  [[2, 1], [9, 3], [4, 9], [11, 10]],
  [[4, 2], [11, 1], [2, 10], [9, 9]],
  [[1, 4], [8, 1], [6, 10], [12, 7]],
] as const;

function paintFlowerCell(c: Canvas, th: BiomeTheme, tx: number, ty: number): void {
  const v = variant(tx, ty, 6, 77);
  FLOWER_SPOTS[v % 3]!.forEach(([dx, dy], i) => {
    const [p, m] = th.flowers[(i + v) % th.flowers.length]!;
    pattern(c, ['.p.', 'pmp', '.p.', '.s.', 's..'], tx * TILE + dx, ty * TILE + dy, { p, m, s: th.ground[0]! });
  });
}

// --- Rebords et vent -----------------------------------------------------------------------

function paintLedge(c: Canvas, g: Grid, th: BiomeTheme, tx: number, ty: number): void {
  const x0 = tx * TILE;
  const y0 = ty * TILE;
  const kind = g.kind(tx, ty);
  const [face, low] = th.groundStyle === 'snow' ? [T[3], T[2]] : [th.path[0]!, th.bank];
  if (kind === 'ledgeDown') {
    const left = g.kind(tx - 1, ty) === kind && tx > 0;
    const right = g.kind(tx + 1, ty) === kind && tx < g.width - 1;
    for (let x = 0; x < TILE; x++) {
      const cut = Math.max(left ? 0 : 4 - x, right ? 0 : x - 11);
      if (cut > 3) continue;
      const top = 6 + Math.max(0, cut);
      c.px(x0 + x, y0 + top, th.ground[2]!);
      c.px(x0 + x, y0 + top + 1, th.ground[0]!);
      for (let y = top + 2; y < 13 - Math.max(0, cut - 1); y++) c.px(x0 + x, y0 + y, y < top + 4 ? face : (x + y * 3) % 7 === 0 ? face : low);
      c.px(x0 + x, y0 + 13 - Math.max(0, cut - 1), K[1]);
    }
    return;
  }
  const toLeft = kind === 'ledgeLeft';
  for (let y = 0; y < TILE; y++) {
    for (let i = 0; i < 6; i++) {
      const x = toLeft ? 5 - i : 10 + i;
      c.px(x0 + x, y0 + y, i === 0 ? th.ground[2]! : i === 1 ? th.ground[0]! : i < 4 ? face : i === 4 ? low : K[1]);
    }
  }
}

function paintWindCell(c: Canvas, tx: number, ty: number, east: boolean, f: number): void {
  const rows = ['.....ww...', 'llllll..w.', '......lw..', '..........', '.llllll...'];
  const v = variant(tx, ty, 2, 87);
  const shift = f * 4;
  for (const [oy, off] of [[1 + v, 0], [9 - v, 8]] as const) {
    rows.forEach((row, j) => {
      [...row].forEach((ch, i) => {
        if (ch === '.') return;
        const u = (i + off + shift) % 16;
        c.px(tx * TILE + (east ? u : 15 - u), ty * TILE + oy + j, ch === 'w' ? K[7] : W[5]);
      });
    });
  }
}

// --- Assemblage ----------------------------------------------------------------------------

export function paintTerrain(below: Canvas, above: Canvas, g: Grid, th: BiomeTheme, f: number): void {
  for (let ty = 0; ty < g.height; ty++) {
    for (let tx = 0; tx < g.width; tx++) {
      const t = g.terrainAt(tx, ty);
      if (t === 'void') rect(below, tx * TILE, ty * TILE, TILE, TILE, K[0]);
      else if (t === 'floor' || t === 'pool') paintFloorCell(below, th, tx, ty);
      else paintGroundCell(below, th, tx, ty);
    }
  }
  paintSand(below, g, th);
  paintShells(below, g, th);
  paintPath(below, g, th);
  paintQuicksand(below, g, th, f);
  paintIce(below, g, th);
  paintSwamp(below, g, th, f);
  paintLiquid(below, g, g.isTerrain('water'), { ramp: th.water, bank: th.bank, bubbles: false }, f);
  paintPool(below, g, th, f);
  paintLiquid(below, g, g.isTerrain('lava'), { ramp: [O[0], Y[0], Y[1], Y[2], Y[3], Y[3]], bank: E[0], bubbles: true }, f);
  paintHot(below, g, f);
  paintClouds(below, g, th);
  paintGap(below, g, th);
  for (let ty = 0; ty < g.height; ty++) {
    for (let tx = 0; tx < g.width; tx++) {
      const kind = g.kind(tx, ty);
      if (kind === 'flowers') paintFlowerCell(below, th, tx, ty);
      else if (kind.startsWith('ledge')) paintLedge(below, g, th, tx, ty);
      else if (kind === 'windEast' || kind === 'windWest') paintWindCell(below, tx, ty, kind === 'windEast', f);
    }
  }
  paintTallGrass(below, above, g, th, f);
}
