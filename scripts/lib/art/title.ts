/**
 * Écran titre, dessin original : lever du jour sur Ardéval (Mont Zénith enneigé, chaîne du nord, lac,
 * forêts, prairie où se tiennent les trois Pokémon) et logo « ARDÉVAL » aux lettres taillées.
 */
import { PAL } from '../../../data-src/palette';
import { Canvas, clump, ellipse, hash, pattern, rect, type Ball } from './canvas';
import { banded, insidePolygons, ridge, type Point } from './scenery';

export const TITLE_WIDTH = 240;
export const TITLE_HEIGHT = 160;

function paintSky(c: Canvas): void {
  const bands = [[0, PAL.water[1]], [16, PAL.water[2]], [38, PAL.water[3]], [58, PAL.water[4]], [74, PAL.water[5]], [86, PAL.sand[3]]] as const;
  for (let y = 0; y < 100; y++) for (let x = 0; x < TITLE_WIDTH; x++) c.px(x, y, banded(bands, x, y));
  // Le soleil se lève derrière le Mont Zénith.
  ellipse(c, 152, 66, 25, 25, PAL.water[5]);
  ellipse(c, 152, 66, 21, 21, PAL.sand[3]);
  ellipse(c, 152, 66, 17, 17, PAL.ink[7]);
  // Dernières étoiles.
  for (const [x, y] of [[12, 6], [38, 12], [66, 4], [205, 7], [228, 14], [186, 3], [24, 22], [218, 26]] as const) c.px(x, y, PAL.water[4]);
}

function paintClouds(c: Canvas): void {
  const cloud = (x: number, y: number, w: number) => {
    for (let i = 0; i < w; i++) {
      const bump = Math.round(Math.sin((i / w) * Math.PI) * 4 + Math.sin(i * 0.9 + x) * 1.2);
      for (let j = -bump; j <= 1; j++) c.px(x + i, y + j, j === 1 ? PAL.water[4] : j > -bump + 1 ? PAL.ink[6] : PAL.ink[7]);
    }
  };
  cloud(6, 64, 40);
  cloud(30, 70, 34);
  cloud(196, 58, 38);
  cloud(210, 72, 30);
}

function paintMountains(c: Canvas): void {
  // Chaîne lointaine, bleutée.
  const far: readonly Point[] = [[0, 84], [18, 74], [34, 82], [52, 68], [70, 80], [88, 72], [104, 82], [190, 78], [206, 70], [222, 80], [240, 72]];
  for (let x = 0; x < TITLE_WIDTH; x++) {
    const top = ridge(far, x, 3, 2);
    const lit = ridge(far, x + 1, 3, 2) <= top;
    for (let y = top; y < 100; y++) c.px(x, y, y < top + 4 ? (lit ? PAL.ink[7] : PAL.stone[4]) : lit ? PAL.stone[3] : PAL.stone[2]);
  }
  // Mont Zénith : versant éclairé à gauche, ombre à droite, neige déchiquetée.
  const [px, py] = [138, 54];
  for (let y = py; y < 100; y++) {
    const d = y - py;
    const left = Math.round(px - d * 1.25 - hash(y, 1) * 2.4);
    const right = Math.round(px + 1 + d * 1.45 + hash(y, 2) * 2.4);
    const spine = Math.round(px + d * 0.12 + Math.sin(d * 0.5) * 2.2 + hash(y, 5) * 1.6);
    for (let x = left; x <= right; x++) {
      const light = x < spine;
      const snow = d < 14 + Math.sin(x * 0.55) * 3 + hash(x, 7) * 5;
      const gully = hash(Math.floor((x - d * (light ? -0.8 : 0.9)) / 3), Math.floor(d / 8), 11) > 0.72;
      let color: string = snow ? (light ? PAL.ink[7] : PAL.stone[4]) : light ? PAL.stone[2] : PAL.stone[1];
      if (gully) color = snow ? (light ? PAL.stone[4] : PAL.stone[3]) : light ? PAL.stone[1] : PAL.stone[0];
      if (x === left || x === right) color = light ? PAL.stone[3] : PAL.stone[0];
      c.px(x, y, color);
    }
  }
}

function paintLake(c: Canvas): void {
  for (let y = 92; y < 108; y++) {
    for (let x = 0; x < TITLE_WIDTH; x++) {
      const glint = Math.abs(x - 148) < 16 - (y - 92) * 0.5 && hash(Math.floor(x / 3), y, 4) > 0.45;
      const wave = hash(Math.floor((x + y * 3) / 5), y, 9) > 0.82;
      c.px(x, y, glint ? PAL.sand[3] : wave ? PAL.water[4] : y < 95 ? PAL.water[3] : PAL.water[2]);
    }
  }
}

function paintHills(c: Canvas): void {
  const wood: readonly Point[] = [[0, 82], [26, 88], [52, 93], [84, 98], [110, 102], [240, 102]];
  const wood2: readonly Point[] = [[0, 104], [150, 104], [172, 99], [198, 91], [222, 86], [240, 80]];
  for (const [line, seed] of [[wood, 21], [wood2, 33]] as const) {
    for (let x = 0; x < TITLE_WIDTH; x++) {
      const base = ridge(line, x, seed, 1);
      // Cimes de sapins serrées.
      const tip = [3, 2, 1, 0, 1, 2][(x + seed) % 6]! + Math.round(hash(Math.floor((x + seed) / 6), seed) * 2);
      for (let y = base + tip; y < 112; y++) c.px(x, y, y - base - tip < 2 ? PAL.leaf[3] : (x + seed) % 6 < 3 ? PAL.leaf[2] : PAL.leaf[1]);
    }
  }
}

const FLOWER = ['.a.', 'aba', '.a.'] as const;

function paintMeadow(c: Canvas): void {
  const line: readonly Point[] = [[0, 104], [40, 108], [90, 106], [150, 107], [200, 105], [240, 102]];
  for (let x = 0; x < TITLE_WIDTH; x++) {
    const top = ridge(line, x, 41, 1.4);
    for (let y = top; y < TITLE_HEIGHT; y++) {
      const d = y - top;
      const band = d < 1 ? PAL.grass[5] : banded([[0, PAL.grass[4]], [16, PAL.grass[3]], [38, PAL.grass[2]]], x, d);
      c.px(x, y, band);
    }
  }
  // Touffes, fleurs, sol tondu sous les Pokémon.
  for (let i = 0; i < 90; i++) {
    const x = Math.floor(hash(i, 1, 50) * TITLE_WIDTH);
    const y = 110 + Math.floor(hash(i, 2, 50) * 48);
    const dark = y < 124 ? PAL.grass[3] : y < 146 ? PAL.grass[2] : PAL.grass[1];
    pattern(c, ['a.a', '.a.'], x, y, { a: dark });
  }
  for (let i = 0; i < 26; i++) {
    const x = Math.floor(hash(i, 3, 60) * (TITLE_WIDTH - 4));
    const y = 113 + Math.floor(hash(i, 4, 60) * 42);
    const petals = [PAL.ink[7], PAL.skin[4], PAL.fire[3], PAL.water[5]][i % 4]!;
    pattern(c, FLOWER, x, y, { a: petals, b: i % 4 === 2 ? PAL.fire[1] : PAL.fire[2] });
  }
}

/** Grands arbres du premier plan, qui encadrent l'image. */
function paintTrees(c: Canvas): void {
  const ramp = [PAL.leaf[0], PAL.grass[1], PAL.grass[2], PAL.grass[3], PAL.grass[4]];
  const crown = (cx: number, cy: number, seed: number) => {
    const balls: Ball[] = [];
    for (let i = 0; i < 11; i++) {
      const a = (i / 11) * Math.PI * 2;
      balls.push({ x: cx + Math.cos(a) * 15, y: cy + Math.sin(a) * 11, r: 9 + hash(i, seed) * 4, z: Math.sin(a) + 1 });
    }
    balls.push({ x: cx - 2, y: cy - 3, r: 14, z: 3 });
    clump(c, 0, 0, balls, ramp, seed);
  };
  for (const [x, y, seed, flip] of [[6, 92, 3, 1], [234, 88, 8, -1]] as const) {
    rect(c, x - 4, y + 10, 9, 44, PAL.earth[1]);
    rect(c, x - 3, y + 10, 3, 44, flip > 0 ? PAL.earth[2] : PAL.earth[3]);
    rect(c, x + 1, y + 10, 3, 44, flip > 0 ? PAL.earth[3] : PAL.earth[2]);
    for (const [dx, h] of [[-6, 3], [5, 3], [-4, 1], [4, 1]] as const) rect(c, x + dx, y + 54 - h, 2, h, PAL.earth[1]);
    crown(x, y, seed);
  }
}

export function paintTitle(): Canvas {
  const c = new Canvas(TITLE_WIDTH, TITLE_HEIGHT);
  paintSky(c);
  paintMountains(c);
  paintClouds(c);
  paintLake(c);
  paintHills(c);
  paintMeadow(c);
  paintTrees(c);
  return c;
}

// --- Logo ------------------------------------------------------------------------------------------

/** Contours des lettres, sur 26 pixels de haut ; le second contour est le creux de la lettre. */
const LETTERS: Readonly<Record<string, { w: number; shapes: ReadonlyArray<readonly Point[]> }>> = {
  A: { w: 22, shapes: [[[0, 26], [8, 0], [14, 0], [22, 26], [15, 26], [13.4, 20], [8.6, 20], [7, 26]], [[9.4, 15], [12.6, 15], [11, 8]]] },
  R: { w: 21, shapes: [[[1, 0], [13, 0], [19, 4], [19, 12], [15.4, 15.6], [21, 26], [13.4, 26], [9.4, 17], [8, 17], [8, 26], [1, 26]], [[8, 5.5], [11, 5.5], [12.6, 7], [12.6, 10], [11, 11.5], [8, 11.5]]] },
  D: { w: 20, shapes: [[[1, 0], [12, 0], [20, 7], [20, 19], [12, 26], [1, 26]], [[8, 6], [10.4, 6], [13.4, 9.4], [13.4, 16.6], [10.4, 20], [8, 20]]] },
  E: { w: 19, shapes: [[[1, 0], [18, 0], [16.4, 6], [8, 6], [8, 10], [15, 10], [14, 15.6], [8, 15.6], [8, 20], [18.6, 20], [17, 26], [1, 26]]] },
  V: { w: 22, shapes: [[[0, 0], [7.4, 0], [11, 16.4], [14.8, 0], [22, 0], [14, 26], [8, 26]]] },
  L: { w: 18, shapes: [[[1, 0], [8, 0], [8, 19.6], [18, 19.6], [16.4, 26], [1, 26]]] },
};
const ACCENT: readonly Point[] = [[6.5, -3], [10.5, -10], [17.5, -10], [12.5, -3]];
const PAD = 5;
const LETTER_TOP = 15;
const GAP = 2;

export const LOGO_WIDTH = PAD * 2 + [...'ARDEVAL'].reduce((w, l) => w + LETTERS[l]!.w + GAP, -GAP);
export const LOGO_HEIGHT = LETTER_TOP + 26 + PAD + 2;

export function paintLogo(): Canvas {
  const c = new Canvas(LOGO_WIDTH, LOGO_HEIGHT);
  const body = new Set<number>();
  const accent = new Set<number>();
  const key = (x: number, y: number) => y * 1000 + x;
  let ox = PAD;
  [...'ARDEVAL'].forEach((letter, index) => {
    const { w, shapes } = LETTERS[letter]!;
    for (let y = -12; y < 27; y++) {
      for (let x = -1; x <= w; x++) {
        if (insidePolygons(x + 0.5, y + 0.5, shapes)) body.add(key(ox + x, LETTER_TOP + y));
        if (index === 3 && insidePolygons(x + 0.5, y + 0.5, [ACCENT])) accent.add(key(ox + x, LETTER_TOP + y));
      }
    }
    ox += w + GAP;
  });
  const filled = (x: number, y: number) => body.has(key(x, y)) || accent.has(key(x, y));
  /** Distance (en carré) au pixel de lettre le plus proche, jusqu'à `r`. */
  const near = (x: number, y: number, r: number) => {
    for (let j = -r; j <= r; j++) for (let i = -r; i <= r; i++) if (i * i + j * j <= r * r + 1 && filled(x + i, y + j)) return true;
    return false;
  };
  const sweep = (test: (x: number, y: number) => boolean, color: string) => {
    for (let y = 0; y < c.height; y++) for (let x = 0; x < c.width; x++) if (test(x, y)) c.px(x, y, color);
  };
  // Du plus large au plus serré : ombre, liseré sombre, halo bleu, liseré.
  sweep((x, y) => near(x, y - 2, 4), PAL.ink[0]);
  sweep((x, y) => near(x, y, 4), PAL.ink[0]);
  sweep((x, y) => near(x, y, 3), PAL.water[1]);
  sweep((x, y) => near(x, y + 1, 2) && near(x, y, 3), PAL.water[2]);
  sweep((x, y) => near(x, y, 1), PAL.ink[0]);
  const gold = [[0, PAL.sand[3]], [8, PAL.fire[3]], [15, PAL.fire[2]], [22, PAL.fire[1]]] as const;
  sweep((x, y) => body.has(key(x, y)), PAL.fire[2]);
  for (let y = 0; y < c.height; y++) {
    for (let x = 0; x < c.width; x++) {
      if (body.has(key(x, y))) {
        let color = banded(gold, x, y - LETTER_TOP);
        if (!filled(x, y + 1) || !filled(x + 1, y)) color = PAL.fire[0];
        if (!filled(x, y - 1) || !filled(x - 1, y)) color = PAL.ink[7];
        c.px(x, y, color);
      } else if (accent.has(key(x, y))) {
        // L'accent est un éclat de prisme.
        const t = LETTER_TOP - 3 - y;
        c.px(x, y, !filled(x, y - 1) || !filled(x - 1, y) ? PAL.ink[7] : t > 4 ? PAL.water[4] : t > 2 ? PAL.violet[3] : PAL.skin[4]);
      }
    }
  }
  return c;
}
