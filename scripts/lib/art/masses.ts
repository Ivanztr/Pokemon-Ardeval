/**
 * Reliefs continus : falaises, parois de grotte, murs de blocs, murs intérieurs.
 * Une case dont la voisine du dessous n'est pas du relief montre sa face ; les autres, leur dessus.
 * Un rocher isolé devient un bloc arrondi.
 */
import { PAL } from '../../../data-src/palette';
import type { RockStyle, WallStyle } from '../../../data-src/world/biomes';
import { TILE, clump, hash, pattern, rect, type Canvas, type Surface } from './canvas';
import type { Grid } from './grid';
import type { Stage } from './stage';
import { mix, noise, tone } from './texture';

const { ink: K, stone: T, fire: Y, water: W, earth: E, violet: V } = PAL;

const FACETS = [
  'llbbdlllbbddllbb', 'lbbbdllbbbdkllbb', 'lbbddlbbbbdklbbb', 'lbbdkbbbbddkbbbd', 'bbbdkbbbddkdbbbd', 'bbddkbbdddkbbbdd',
  'bbdkdbbddkkbbbdd', 'bddkbbbddkbbbddk', 'bddkbbddkdbbdddk', 'dddkbdddkdbddkkd', 'kdkkddkkkdddkkdk',
];
const PRISMS = [
  'wllbbddkwlbbddkk', 'wllbbddkwllbbddk', 'llbbbddkllbbbddk', 'llbbbddklbbbbddk', 'llbbbddklbbbdddk', 'lbbbdddkbbbbdddk',
  'lbbbddkdbbbbddkd', 'bbbbddkdbbbdddkd', 'bbbddkddbbbddkdd', 'bbdddkdkbbdddkdk', 'kkdkkkkkkkdkkkkk',
];

/** Couleur d'un pixel de la face, `j` de 0 (haut) à 10 (pied). */
function faceColor(style: RockStyle, i: number, j: number, v: number, wx: number): string {
  if (style === 'cliff') return FACETS[j]![(i + v * 6) % 16]!;
  if (style === 'crystal') return PRISMS[j]![(i + v * 4) % 16]!;
  if (style === 'strata') {
    const wave = Math.round(Math.sin(((wx % 32) / 32) * Math.PI * 2) * 1.2);
    const row = Math.max(0, Math.min(10, j + wave));
    const c = 'llbdbblbddk'[row]!;
    return hash(wx >> 1, row, 95) < 0.12 ? (c === 'd' ? 'k' : 'd') : c;
  }
  const line = Math.floor(j / 4);
  const col = (i + (line % 2) * 4) % 8;
  if (j % 4 === 3 || col === 7) return 'k';
  if (j % 4 === 0 && col < 6) return 'l';
  return col === 0 ? 'l' : col > 5 ? 'd' : 'b';
}

/** Cases de roche : la roche, les piliers en masse (murs de l'arène de Dunesol) et ce qui les perce. */
export function rockMember(g: Grid): (x: number, y: number) => boolean {
  const masses = pillarMasses(g);
  return (x, y) => {
    const kind = g.kind(x, y);
    return kind === 'rock' || (kind === 'pillar' && masses.has(Math.max(0, Math.min(g.height - 1, y)) * g.width + Math.max(0, Math.min(g.width - 1, x))));
  };
}

const massCache = new WeakMap<Grid, Set<number>>();

/** Piliers accolés (trois ou plus) : un mur, pas des colonnes. */
export function pillarMasses(g: Grid): Set<number> {
  const known = massCache.get(g);
  if (known) return known;
  const out = new Set<number>();
  const seen = new Set<number>();
  for (let i = 0; i < g.kinds.length; i++) {
    if (g.kinds[i] !== 'pillar' || seen.has(i)) continue;
    const group = [i];
    seen.add(i);
    for (let n = 0; n < group.length; n++) {
      const x = group[n]! % g.width;
      const y = Math.floor(group[n]! / g.width);
      for (const [dx, dy] of [[1, 0], [-1, 0], [0, 1], [0, -1]] as const) {
        const k = (y + dy) * g.width + x + dx;
        if (!g.inside(x + dx, y + dy) || seen.has(k) || g.kinds[k] !== 'pillar') continue;
        seen.add(k);
        group.push(k);
      }
    }
    if (group.length > 2) for (const k of group) out.add(k);
  }
  massCache.set(g, out);
  return out;
}

export function paintBoulder(s: Surface, x: number, y: number, ramp: readonly string[], snow: boolean, v = 0): void {
  clump(s, x, y, v % 2 ? [{ x: 9.4, y: 7.4, r: 5.6, z: 0 }, { x: 5.4, y: 9.6, r: 4.8, z: 1 }] : [{ x: 6.6, y: 7.2, r: 5.8, z: 0 }, { x: 11, y: 10, r: 4.4, z: 1 }], ramp, v + 9, 0.12);
  rect(s, x + 3, y + 14, 10, 1, ramp[0]!);
  pattern(s, ['.k', 'k.', 'kk'], x + 8, y + 7, { k: ramp[1]! });
  if (snow) pattern(s, ['....wwwww...', '..wwwwwwwww.', '.wwwwwwwwwww', '.sww.swwwsw.', '..s...s.s...'], x + 1 + (v % 2 ? 2 : 0), y + 1, { w: K[7], s: T[4] });
}

function paintRockCells(st: Stage): void {
  const g = st.grid;
  const th = st.theme;
  const c = st.below;
  const member = rockMember(g);
  const style: RockStyle = th.rockStyle;
  const square = style === 'blocks';
  const inside = g.mask(member, square ? 0 : 5);
  const [k, d, b, l, w] = th.rock as [string, string, string, string, string];
  const tones: Record<string, string> = { k, d, b, l, w };
  // Le dessus d'une masse est plus sombre que sa crête, pour que le chemin ressorte.
  const [top, mark, glint] = th.snow ? [T[4], T[3], K[7]] : [d === k ? b : d, k, b];

  for (let ty = 0; ty < g.height; ty++) {
    for (let tx = 0; tx < g.width; tx++) {
      const x0 = tx * TILE;
      const y0 = ty * TILE;
      if (!member(tx, ty)) {
        // Coins rentrants arrondis.
        if (!square) for (let y = y0; y < y0 + TILE; y++) for (let x = x0; x < x0 + TILE; x++) if (inside(x, y)) c.px(x, y, k);
        continue;
      }
      const alone = !member(tx - 1, ty) && !member(tx + 1, ty) && !member(tx, ty - 1) && !member(tx, ty + 1);
      if (alone && !square) {
        st.shadow(x0 + 9, y0 + 14, 7, 2);
        paintBoulder(c, x0, y0, th.rock, th.snow, st.variant(tx, ty, 2, 111));
        continue;
      }
      const face = ty < g.height - 1 && !member(tx, ty + 1);
      const v = st.variant(tx, ty, 3, 113);
      for (let j = 0; j < TILE; j++) {
        for (let i = 0; i < TILE; i++) {
          const x = x0 + i;
          const y = y0 + j;
          if (!inside(x, y)) continue;
          const rim = !inside(x - 1, y) || !inside(x + 1, y) || !inside(x, y - 1);
          // Dessus nuancé, plus sombre loin du bord.
          let color = square ? mix(top, mark, st.variant(tx, ty, 3, 117) * 0.12) : tone(mark, top, glint, noise(x, y, 257), 0.5);
          if (face && j >= 5) {
            color = j === 5 ? (th.snow ? T[4] : w) : tones[faceColor(style, i, j - 5, v, x)]!;
            if (th.snow && j === 6 && hash(x >> 1, v, 96) < 0.55) color = K[7];
            if (j === 15 || !inside(x, y + 1)) color = k;
          } else if (!inside(x, y - 2) || !inside(x - 2, y)) color = th.snow ? K[7] : l;
          else if (!inside(x + 2, y)) color = mark;
          c.px(x, y, rim ? k : color);
        }
      }
      const room = inside(x0 - 1, y0 + 8) && inside(x0 + 16, y0 + 8) && inside(x0 + 8, y0 - 1);
      if (!face || room) topMarks(c, x0, y0, v, st.variant(tx, ty, 5, 115), face, square, mark, glint);
    }
  }
}

/** Fissures et cailloux sur le dessus des masses. */
function topMarks(c: Canvas, x0: number, y0: number, v: number, w: number, face: boolean, square: boolean, dark: string, light: string): void {
  if (square) {
    if (face) return;
    for (let i = 0; i < TILE; i++) {
      c.px(x0 + i, y0 + 7, dark);
      c.px(x0 + i, y0 + 15, dark);
      if (i < 7) c.px(x0 + 3, y0 + i, dark);
      else if (i > 7 && i < 15) c.px(x0 + 11, y0 + i, dark);
    }
    return;
  }
  if (face) return;
  if (w === 0) pattern(c, ['dd....', '..dd..', '...ddd', '....l.'], x0 + 3 + v, y0 + 5, { d: dark, l: light });
  else if (w === 1) pattern(c, ['.ll.', 'l..d', '.dd.'], x0 + 6 - v, y0 + 8, { d: dark, l: light });
  else if (w === 2) pattern(c, ['ll..', '.ld.'], x0 + 9 - v * 2, y0 + 3, { d: dark, l: light });
  else if (w === 3) pattern(c, ['d..', '.d.', '.dd'], x0 + 4 + v * 2, y0 + 9, { d: dark });
}

// --- Murs intérieurs ------------------------------------------------------------------------

export function innerMember(g: Grid): (x: number, y: number) => boolean {
  return (x, y) => {
    const kind = g.kind(x, y);
    if (kind === 'innerWall') return true;
    // Une porte percée dans un mur en fait partie.
    return kind === 'door' && (g.kind(x - 1, y) === 'innerWall' || g.kind(x + 1, y) === 'innerWall');
  };
}

function innerFace(c: Surface, x0: number, y0: number, style: WallStyle, ramp: readonly string[], outline: string): void {
  const [d, b, l] = ramp as [string, string, string];
  for (let j = 3; j < TILE; j++) {
    for (let i = 0; i < TILE; i++) {
      let color = b;
      if (style === 'plaster') {
        if (j === 3) color = l;
        else if (j === 11) color = E[4];
        else if (j > 11) color = i % 8 === 7 ? E[2] : E[3];
      } else if (style === 'panel') {
        if (j === 3) color = l;
        else if (j === 10) color = d;
        else if (j > 10) color = j === 11 ? l : i % 16 === 15 ? outline : d;
        else if (i === 15) color = d;
      } else if (style === 'brick') {
        const line = Math.floor((j - 3) / 4);
        const col = (i + (line % 2) * 4) % 8;
        const brick = hash(Math.floor((i + (line % 2) * 4) / 8), line, 119);
        color = (j - 3) % 4 === 3 || col === 7 ? d : (j - 3) % 4 === 0 ? l : mix(b, brick < 0.5 ? d : l, 0.18);
      } else {
        const rib = i % 8;
        color = j === 3 ? l : j > 12 ? d : rib === 0 ? l : rib === 7 ? d : b;
        if (j === 12) color = l;
      }
      if (j === 15) color = outline;
      c.px(x0 + i, y0 + j, color);
    }
  }
}

/** Décoration des murs intérieurs : fenêtre, tableau, torche, écran selon le style. */
function wallDecoration(st: Stage, tx: number, ty: number): void {
  const th = st.theme;
  const c = st.below;
  const x = tx * TILE;
  const y = ty * TILE;
  const below = st.grid.kind(tx, ty + 1);
  if (below !== 'floor' && below !== 'carpet') return;
  const turn = (tx * 5 + ty * 3) % 7;
  if (th.innerStyle === 'plaster') {
    if (turn === 1 || turn === 4) {
      rect(c, x + 3, y + 3, 10, 8, E[1]);
      rect(c, x + 4, y + 4, 8, 6, W[4]);
      pattern(c, ['www...w.', 'ww...ww.', 'w...ww..'], x + 4, y + 4, { w: K[7] });
      rect(c, x + 8, y + 4, 1, 6, E[2]);
      rect(c, x + 3, y + 10, 10, 1, E[5]);
      for (const cx of [x + 1, x + 13]) {
        rect(c, cx, y + 3, 2, 8, th.fabric[1]!);
        rect(c, cx, y + 3, 1, 8, th.fabric[2]!);
      }
      rect(c, x + 1, y + 3, 14, 1, th.fabric[0]!);
    } else if (turn === 2) {
      rect(c, x + 4, y + 4, 8, 6, E[1]);
      rect(c, x + 5, y + 5, 6, 4, W[3]);
      rect(c, x + 5, y + 7, 6, 2, PAL.grass[3]);
      pattern(c, ['.w', 'ww'], x + 8, y + 6, { w: K[5] });
    }
  } else if (th.innerStyle === 'panel') {
    if (turn === 1) {
      rect(c, x + 3, y + 4, 10, 5, T[0]);
      rect(c, x + 4, y + 5, 8, 3, W[2]);
      pattern(c, ['..g...g.', 'gg.g.g.g', '....g...'], x + 4, y + 5, { g: W[5] });
    } else if (turn === 4) for (let i = 0; i < 3; i++) rect(c, x + 5, y + 5 + i * 2, 6, 1, T[2]);
  } else if (th.innerStyle === 'brick') {
    if (turn === 1 || turn === 5) {
      const f = st.frame;
      rect(c, x + 7, y + 8, 2, 4, E[1]);
      rect(c, x + 6, y + 8, 4, 1, E[3]);
      pattern(c, f % 2 ? ['..o..', '.oy..', '.oyo.', '.oyy.'] : ['..o..', '..yo.', '.oyo.', '.yyo.'], x + 5, y + 4, { o: Y[1], y: Y[3] });
    }
  } else if (turn === 1 || turn === 4) {
    rect(c, x + 5, y + 3, 6, 8, th.fabric[0]!);
    rect(c, x + 6, y + 3, 4, 8, th.fabric[1]!);
    pattern(c, ['.y.', 'yyy', '.y.'], x + 6, y + 5, { y: th.fabric[2]! });
    pattern(c, ['ff..ff', '.f..f.'], x + 5, y + 11, { f: th.fabric[0]! });
  }
}

function paintInnerWalls(st: Stage): void {
  const g = st.grid;
  const th = st.theme;
  const c = st.below;
  const member = innerMember(g);
  const [line, cap] = th.innerTop as [string, string];
  const light = th.inner[0]!;
  for (let ty = 0; ty < g.height; ty++) {
    for (let tx = 0; tx < g.width; tx++) {
      if (!member(tx, ty)) continue;
      const x0 = tx * TILE;
      const y0 = ty * TILE;
      const face = ty < g.height - 1 && !member(tx, ty + 1);
      const h = face ? 3 : TILE;
      rect(c, x0, y0, TILE, h, cap);
      if (!member(tx - 1, ty)) rect(c, x0, y0, 1, h, line);
      if (!member(tx + 1, ty)) rect(c, x0 + 15, y0, 1, h, line);
      if (!member(tx, ty - 1)) {
        rect(c, x0, y0, TILE, 1, line);
        if (!face) rect(c, x0 + 1, y0 + 1, 14, 1, light);
      }
      if (!face) continue;
      rect(c, x0, y0 + 2, TILE, 1, line);
      innerFace(c, x0, y0, th.innerStyle, th.inner, line);
      if (!member(tx - 1, ty)) rect(c, x0, y0, 1, TILE, line);
      if (!member(tx + 1, ty)) rect(c, x0 + 15, y0, 1, TILE, line);
      if (g.kind(tx, ty) === 'innerWall') wallDecoration(st, tx, ty);
    }
  }
}

/** Ombre des reliefs sur le sol, au pied des faces et à droite des murs. */
export function paintMassShadows(st: Stage): void {
  const g = st.grid;
  const rock = rockMember(g);
  const inner = innerMember(g);
  // Un rocher isolé a déjà son ombre ronde.
  const alone = (x: number, y: number) => st.theme.rockStyle !== 'blocks' && !rock(x - 1, y) && !rock(x + 1, y) && !rock(x, y - 1) && !rock(x, y + 1);
  const high = (x: number, y: number) => (rock(x, y) && !alone(x, y)) || inner(x, y);
  for (let ty = 0; ty < g.height; ty++) {
    for (let tx = 0; tx < g.width; tx++) {
      if (high(tx, ty)) continue;
      const t = g.terrainAt(tx, ty);
      if (t === 'water' || t === 'lava' || t === 'gap' || t === 'cloud' || t === 'pool' || t === 'swamp') continue;
      const x0 = tx * TILE;
      const y0 = ty * TILE;
      const up = ty > 0 && high(tx, ty - 1);
      if (up) for (let j = 0; j < 6; j++) for (let i = 0; i < TILE; i++) if (j < 4 || (i + j) % 2 === 0) st.below.shade(x0 + i, y0 + j);
      if (tx > 0 && high(tx - 1, ty)) for (let j = up ? 6 : 0; j < TILE; j++) for (let i = 0; i < 3; i++) if (i < 2 || j % 2 === 0) st.below.shade(x0 + i, y0 + j);
    }
  }
}

export function paintMasses(st: Stage): void {
  paintRockCells(st);
  paintInnerWalls(st);
}

/** Porte percée dans un mur intérieur ou une paroi. */
export function paintInnerDoor(st: Stage, tx: number, ty: number): void {
  const c = st.below;
  const x = tx * TILE;
  const y = ty * TILE;
  const th = st.theme;
  if (th.innerStyle === 'panel') {
    rect(c, x + 1, y + 1, 14, 15, T[0]);
    rect(c, x + 2, y + 2, 12, 14, T[3]);
    rect(c, x + 2, y + 2, 12, 2, T[4]);
    rect(c, x + 7, y + 2, 2, 14, T[0]);
    rect(c, x + 3, y + 6, 3, 4, W[3]);
    rect(c, x + 10, y + 6, 3, 4, W[3]);
    rect(c, x + 2, y + 13, 12, 1, Y[2]);
  } else {
    const marble = th.innerStyle === 'marble';
    const [dark, mid, light] = marble ? [V[0], V[2], V[3]] : [E[0], E[2], E[3]];
    for (let j = 0; j < 15; j++) {
      const half = j === 0 ? 4 : j === 1 ? 6 : 7;
      for (let i = -half; i < half; i++) c.px(x + 8 + i, y + 1 + j, i === -half || i === half - 1 || j === 0 ? dark : i === 0 || i === -1 ? dark : i === -half + 1 || i === 1 ? light : mid);
    }
    c.px(x + 5, y + 9, Y[2]);
    c.px(x + 10, y + 9, Y[2]);
    if (marble) pattern(c, ['.y.', 'yYy', '.y.'], x + 6, y + 3, { y: Y[2], Y: Y[3] });
  }
  rect(c, x + 1, y + 15, 14, 1, th.floor[2]!);
}

/**
 * Entrée de grotte : une bouche percée dans la paroi du dessus, un halo de jour au bord sud (sortie),
 * ou un petit tertre au milieu du terrain.
 */
export function paintCaveEntrance(st: Stage, tx: number, ty: number): void {
  const g = st.grid;
  const c = st.below;
  const x = tx * TILE;
  const y = ty * TILE;
  const rock = rockMember(g);
  const [k, d, b, l, w] = st.theme.rock as [string, string, string, string, string];
  const wall = (cx: number, cy: number) => rock(cx, cy) || g.kind(cx, cy) === 'crystal' || g.kind(cx, cy) === 'innerWall';
  if (ty > 0 && wall(tx, ty - 1)) {
    // Bouche sombre dans la face, marches qui s'y enfoncent.
    for (let j = 0; j < 14; j++) {
      const half = j < 2 ? 4 + j : 7;
      for (let i = -half; i < half; i++) c.px(x + 8 + i, y - 12 + j, i === -half || i === half - 1 || j === 0 ? k : i === -half + 1 || j === 1 ? w : K[0]);
    }
    for (let s = 0; s < 3; s++) {
      rect(c, x + 2, y + 2 + s * 4, 12, 3, s === 0 ? d : s === 1 ? b : l);
      rect(c, x + 2, y + 5 + s * 4, 12, 1, k);
    }
    rect(c, x + 1, y + 2, 1, 12, k);
    rect(c, x + 14, y + 2, 1, 12, k);
    return;
  }
  if ((ty === g.height - 1 || wall(tx, ty + 1)) && g.map.kind === 'dungeon') {
    // Sortie : la lumière du dehors.
    pattern(c, [
      '....yyyyyyyy....', '...yyyyyyyyyy...', '..yyyywwwwyyyy..', '..yywwwwwwwwyy..', '.yywwwwwwwwwwyy.', '.yywwwwwwwwwwyy.', '.ywwwwwwwwwwwwy.', '.ywwwwwwwwwwwwy.',
      'yywwwwwwwwwwwwyy', 'yywwwwwwwwwwwwyy', 'ywwwwwwwwwwwwwwy', 'ywwwwwwwwwwwwwwy', 'ywwwwwwwwwwwwwwy', 'ywwwwwwwwwwwwwwy', 'ywwwwwwwwwwwwwwy', 'ywwwwwwwwwwwwwwy',
    ], x, y, { y: Y[3], w: K[7] });
    // L'ouverture dans la paroi du bord.
    rect(c, x + 1, y + 16, 14, 16, k);
    rect(c, x + 2, y + 16, 12, 16, Y[3]);
    rect(c, x + 4, y + 16, 8, 16, K[7]);
    return;
  }
  // Tertre avec son ouverture.
  const s = st.raised(tx, ty);
  st.shadow(x + 9, y + 14, 10, 2);
  const rise = st.canRise(tx, ty) ? 8 : 0;
  clump(s, x, y, [{ x: 8, y: 6 - rise, r: 7, z: 0 }, { x: 2.5, y: 9.5 - rise / 3, r: 5.4, z: 1 }, { x: 13.5, y: 9.5 - rise / 3, r: 5.4, z: 1 }], st.theme.rock, 3, 0.14);
  for (let j = 0; j < 13; j++) {
    const half = j === 0 ? 3 : j === 1 ? 4 : 5;
    for (let i = -half; i < half; i++) c.px(x + 8 + i, y + 3 + j, i === -half || i === half - 1 || j === 0 ? k : K[0]);
  }
  rect(c, x + 3, y + 14, 10, 2, d);
  rect(c, x + 3, y + 14, 10, 1, b);
}
