/** Assemble les personnages : corps, tête, coiffure, chapeau, accessoires, monture. Images de 24 × 24 pixels. */
import { PAL } from '../../../../data-src/palette';
import { SKINS, TONES, type Extra, type PersonSource, type ToneName } from '../../../../data-src/people';
import { Canvas, ellipse, pattern, rect, type Key } from '../canvas';
import { BODIES, HEADS, type Rows, type View } from './body';
import { HAIR, HATS } from './hair';

export const FRAME = 24;
export const DIRECTIONS = ['down', 'up', 'left', 'right'] as const;
export const STEPS = 3;
/** Le personnage de 16 × 20 dans l'image de 24 × 24 : centré, pieds en bas. */
const OX = 4;
const OY = 4;
const { ink: K, stone: T, water: W, fire: Y, skin: C, red: R } = PAL;

const mirror = (rows: Rows): Rows => rows.map((r) => [...r].reverse().join(''));

type FaceLayer = Partial<Record<View, { at: number; rows: Rows }>>;

/** Accessoires : `at` est la ligne de départ. Lettres : a, A accessoire ; h, H, l cheveux ; k contour ; g verre ; m masque ; i œil clair ; r rose ; y or. */
const EXTRAS: Record<Exclude<Extra, 'cape' | 'backpack' | 'whiteBeard'>, FaceLayer> = {
  scarf: {
    front: { at: 11, rows: ['...kaaaaaaaak...', '...kaaaaaaAAk...', '......kaAk......', '......kaAk......', '.......kk.......'] },
    back: { at: 11, rows: ['...kaaaaaaaak...', '...kAAAAAAAAk...'] },
    side: { at: 11, rows: ['....kaaaaak.....', '..kkaaaaaAk.....', '.kaaAkkk........', '..kkk...........'] },
  },
  glasses: { front: { at: 7, rows: ['....ggg..ggg....', '...g...gg...g...', '....ggg..ggg....'] }, side: { at: 7, rows: ['.........ggg....', '......ggg...g...', '.........ggg....'] } },
  beard: {
    front: { at: 9, rows: ['..kh........Hk..', '..khhhhkkhhhHk..', '..kkhhhhhhhHkk..', '....khhhhHk.....', '.....kkkk.......'] },
    side: { at: 9, rows: ['.....hh.........', '....khhhhhhhhk..', '....kHhhhhhhk...', '.....kkHhhk.....', '.......kkk......'] },
  },
  moustache: { front: { at: 10, rows: ['....hhhhhhhh....'] }, side: { at: 10, rows: ['.........hhhk...'] } },
  mask: { front: { at: 7, rows: ['.kmmmmmmmmmmmmk.', '.kmmmimmmmimmmk.', '..kmmimmmmimmk..'] }, side: { at: 7, rows: ['.....mmmmmmmmk..', '.....mmmmmimmmk.', '......mmmmimmk..'] } },
  goggles: { front: { at: 4, rows: ['..kkkkkkkkkkkk..', '.kkgGgkkkgGgkkk.', '..kkkkkkkkkkkk..'] }, back: { at: 5, rows: ['.kkkkkkkkkkkkkk.'] }, side: { at: 4, rows: ['..kkkkkkkkkkk...', '..kkkkkkkkgGgk..', '.........kkkk...'] } },
  flower: { front: { at: 2, rows: ['..........r.r...', '...........y....', '..........r.r...'] }, back: { at: 2, rows: ['...r.r..........', '....y...........', '...r.r..........'] }, side: { at: 2, rows: ['.....r.r........', '......y.........', '.....r.r........'] } },
  earrings: { front: { at: 9, rows: ['..y..........y..'] }, side: { at: 9, rows: ['......y.........'] } },
  blush: { front: { at: 10, rows: ['...r........r...'] }, side: { at: 10, rows: ['..........r.....'] } },
};

const BACKPACK: FaceLayer = {
  front: { at: 12, rows: ['....a......a....', '....a......a....', '....A......A....'] },
  back: { at: 12, rows: ['....kkkkkkkk....', '...kaaaaaaaAk...', '...kaAAAAAaAk...', '...kaaayyaaAk...', '...kaaaaaaaAk...', '....kkkkkkkk....'] },
  side: { at: 12, rows: ['.kkkk...........', 'kaaaAk..........', 'kaaaAk..........', 'kAaaAk..........', 'kAAAAk..........', '.kkkk...........'] },
};

const CAPE: FaceLayer = {
  front: { at: 12, rows: ['..kk........kk..', '.kak........kAk.', 'kaak........kAAk', 'kaak........kAAk', 'kaak........kAAk', 'kaaAk......kaAAk', 'kAAAk......kAAAk', '.kkk........kkk.'] },
  back: { at: 11, rows: ['....kkkkkkkk....', '...kaaaaaaaAk...', '..kaaaAaaaaaAk..', '.kaaaaAaaAaaAAk.', 'kaaaaAAaaAaaaAAk', 'kAAAAAAAAAAAAAAk', '.kkkkkkkkkkkkkk.'] },
  side: { at: 12, rows: ['..kkkk..........', '.kaaaAk.........', '.kaaaAk.........', 'kaaaaAk.........', 'kaaaAAk.........', 'kaaaAAk.........', 'kAAAAAk.........', '.kkkkk..........'] },
};

function paintRows(c: Canvas, rows: Rows, key: Key, oy: number, flip: boolean): void {
  pattern(c, rows, OX, OY + oy, key, flip);
}

/** Une image : `step` 0 à l'arrêt, 1 et 2 pour les deux pas. */
export function paintPerson(p: PersonSource, dir: (typeof DIRECTIONS)[number], step: number): Canvas {
  const c = new Canvas(FRAME, FRAME);
  const view: View = dir === 'down' ? 'front' : dir === 'up' ? 'back' : 'side';
  const flip = dir === 'left';
  const tone = (name: ToneName) => TONES[name];
  const [sd, s] = SKINS[p.skin];
  const top = tone(p.top);
  const bottom = tone(p.bottom);
  const accent = tone(p.accent ?? p.top);
  const hair = tone(p.hair[1]);
  const shoes = tone(p.shoes ?? 'dark');
  const body: Key = { k: K[0], s, S: sd, t: top[1], T: top[0], u: top[2], a: accent[1], A: accent[0], n: bottom[1], N: bottom[0], o: shoes[1], w: K[6], W: K[5] };
  const face: Key = { k: K[0], s, S: sd, e: K[0] };
  const hairKey: Key = { k: K[0], h: hair[1], H: hair[0], l: hair[2], a: accent[1] };
  const extraKey: Key = { k: K[0], a: accent[1], A: accent[0], h: hair[1], H: hair[0], l: hair[2], g: p.extras?.includes('glasses') ? K[2] : W[4], G: W[5], m: K[1], i: K[7], r: C[4], y: Y[2], s };
  const extras = p.extras ?? [];
  const mounted = p.mount !== undefined;
  const [capeDark, capeBase] = tone(p.cape ?? p.accent ?? p.top);
  const capeKey: Key = { ...extraKey, a: capeBase, A: capeDark };

  if (p.mount === 'surf') paintMount(c, dir, step);
  if (p.mount === 'bike') paintBike(c, dir, step, false);

  // Le haut du corps s'abaisse d'un pixel quand un pied avance.
  const bob = step === 0 || mounted ? 0 : 1;
  const rise = p.mount === 'surf' ? -4 : p.mount === 'bike' ? -2 : 0;
  const layer = (source: FaceLayer, key: Key) => {
    const l = source[view];
    if (l) paintRows(c, l.rows, key, l.at + bob + rise, flip);
  };
  if (extras.includes('cape') && view !== 'back') layer(CAPE, capeKey);
  if (extras.includes('backpack') && view === 'side') layer(BACKPACK, { ...extraKey, a: TONES.wood[1], A: TONES.wood[0] });

  const forms = BODIES[p.outfit][view];
  let rows: Rows = view === 'side' ? (forms as readonly [Rows, Rows, Rows])[step as 0 | 1 | 2] : (forms as readonly [Rows, Rows])[step === 0 ? 0 : 1];
  if (view !== 'side' && step === 2) rows = mirror(rows);
  if (p.mount === 'surf') rows = rows.slice(0, 5);
  paintRows(c, rows.slice(5), body, 17 + rise, flip);
  paintRows(c, rows.slice(0, 5), body, 12 + bob + rise, flip);

  if (extras.includes('cape') && view === 'back') layer(CAPE, capeKey);
  if (extras.includes('backpack') && view !== 'side') layer(BACKPACK, { ...extraKey, a: TONES.wood[1], A: TONES.wood[0] });

  paintRows(c, HEADS[view], face, bob + rise, flip);
  for (const e of ['blush', 'glasses', 'mask', 'moustache'] as const) if (extras.includes(e)) layer(EXTRAS[e], extraKey);
  if (extras.includes('scarf')) layer(EXTRAS.scarf, extraKey);
  paintRows(c, HAIR[p.hair[0]][view], hairKey, bob + rise, flip);
  if (extras.includes('beard')) layer(EXTRAS.beard, extraKey);
  if (extras.includes('whiteBeard')) layer(EXTRAS.beard, { ...extraKey, h: K[6], H: K[4] });
  if (p.hat) {
    const [shape, color, trim] = p.hat;
    const h = tone(color);
    const w = tone(trim ?? 'white');
    // Les mèches ne traversent pas le chapeau.
    clearAbove(c, OY + bob + rise, HATS[shape][view], flip);
    paintRows(c, HATS[shape][view], { k: K[0], a: h[1], A: h[0], L: h[2], w: w[1], W: w[0], y: Y[2] }, bob + rise, flip);
  }
  for (const e of ['goggles', 'flower', 'earrings'] as const) if (extras.includes(e)) layer(EXTRAS[e], extraKey);
  if (p.mount === 'bike') paintBike(c, dir, step, true);
  return c;
}

/** Efface les cheveux au-dessus et autour de la calotte d'un chapeau. */
function clearAbove(c: Canvas, top: number, hat: Rows, flip: boolean): void {
  hat.forEach((raw, j) => {
    if (j > 3) return;
    const row = flip ? [...raw].reverse().join('') : raw;
    const from = row.search(/[^.]/);
    if (from < 0) return;
    const to = row.length - 1 - [...row].reverse().join('').search(/[^.]/);
    for (let x = 0; x < 16; x++) if (x < from || x > to) c.data[(top + j) * FRAME + OX + x] = 0;
  });
}

/** Pokémon aquatique qui porte le joueur : un dos rond, une tête aux yeux doux, l'écume autour. */
function paintMount(c: Canvas, dir: (typeof DIRECTIONS)[number], step: number): void {
  const wave = step === 1 ? 1 : 0;
  const oval = (cx: number, cy: number, rx: number, ry: number) => {
    ellipse(c, cx, cy, rx, ry, K[0]);
    ellipse(c, cx, cy, rx - 1, ry - 1, W[1]);
    ellipse(c, cx - 1, cy - 1, rx - 2.4, ry - 2, W[2]);
  };
  if (dir === 'down' || dir === 'up') {
    oval(12, 18, 10.5, 5.5);
    if (dir === 'down') {
      oval(12, 20, 6.5, 4);
      for (const x of [8, 15]) {
        rect(c, x, 19, 1, 2, K[0]);
        c.px(x, 18, W[4]);
      }
      rect(c, 10, 22, 4, 1, W[4]);
    } else {
      pattern(c, ['.k...k.', 'kbk.kbk', 'kbbkbbk', '.kbbbk.', '..kkk..'], 9, 18, { k: K[0], b: W[2] });
    }
  } else {
    const x = dir === 'right' ? 0 : 1;
    const at = (n: number) => (x ? 23 - n : n);
    oval(12, 19, 10.5, 4.5);
    oval(x ? 5 : 19, 16.5, 4.6, 4.2);
    rect(c, at(20), 15, 1, 2, K[0]);
    c.px(at(20), 14, W[4]);
    pattern(c, ['kk...', 'kbk..', '.kbkk', '..kbb'], x ? 19 : 0, 14, { k: K[0], b: W[2] }, x === 1);
  }
  for (let i = 0; i < FRAME; i++) {
    const y = 22 + ((i + wave) % 4 < 2 ? 0 : 1);
    if (i > 1 && i < 22) {
      c.px(i, y, W[5]);
      if (y < 23) c.px(i, 23, W[3]);
    }
  }
}

/** Vélo rouge ; `front` : ce qui passe devant le cycliste (guidon, roue avant de face). */
function paintBike(c: Canvas, dir: (typeof DIRECTIONS)[number], step: number, front: boolean): void {
  if (dir === 'left' || dir === 'right') {
    const m = (x: number) => (dir === 'left' ? 23 - x : x);
    if (!front) {
      for (const cx of [5, 18]) {
        for (let y = -4; y <= 4; y++) {
          for (let x = -4; x <= 4; x++) {
            const r = Math.hypot(x, y);
            if (r < 4.4 && r > 2.9) c.px(m(cx) + x, 19 + y, K[0]);
            else if (r <= 2.9 && (x === 0 || y === 0) && step % 2 === 0) c.px(m(cx) + x, 19 + y, T[3]);
            else if (r <= 2.9 && Math.abs(x) === Math.abs(y) && step % 2 === 1) c.px(m(cx) + x, 19 + y, T[3]);
          }
        }
      }
      const line = (x0: number, y0: number, x1: number, y1: number, color: string) => {
        const n = Math.max(Math.abs(x1 - x0), Math.abs(y1 - y0));
        for (let i = 0; i <= n; i++) c.px(m(Math.round(x0 + ((x1 - x0) * i) / n)), Math.round(y0 + ((y1 - y0) * i) / n), color);
      };
      line(5, 19, 9, 16, R[1]);
      line(9, 16, 16, 15, R[2]);
      line(5, 19, 12, 20, R[1]);
      line(12, 20, 16, 15, R[2]);
      line(18, 19, 16, 12, R[2]);
      return;
    }
    rect(c, Math.min(m(15), m(17)), 12, 3, 1, K[0]);
    return;
  }
  if (!front && dir === 'up') return;
  if (front === (dir === 'down') || dir === 'up') {
    rect(c, 5, 15, 14, 1, K[0]);
    rect(c, 4, 14, 3, 2, K[1]);
    rect(c, 17, 14, 3, 2, K[1]);
    rect(c, 10, 16, 4, 7, K[0]);
    rect(c, 11, 16, 2, 7, step % 2 ? K[2] : K[3]);
    rect(c, 10, 15, 4, 3, R[2]);
    if (dir === 'down') rect(c, 11, 15, 2, 2, Y[3]);
    else rect(c, 11, 16, 2, 1, R[3]);
  }
}

/** Silhouette spectrale de la Tour des Âmes. */
export function paintGhost(dir: (typeof DIRECTIONS)[number], step: number): Canvas {
  const c = new Canvas(FRAME, FRAME);
  const V = PAL.violet;
  const lift = step === 1 ? 1 : 0;
  const rows = ['.....kkkkkk.....', '...kkvvvvvvkk...', '..kvvwwvvvvvvk..', '..kvwvvvvvvvvk..', '.kvvvvvvvvvvvvk.', '.kvvvvvvvvvvvdk.', '.kvvvvvvvvvvvdk.', '.kvvvvvvvvvvvdk.', '.kvvvvvvvvvvddk.', '.kvvvvvvvvvvddk.', '..kvvvvvvvvddk..', '..kvvvvvvvvddk..', '...kvvvvvvddk...', '...kvdkvvdkdk...', '....kk.kdk.k....', '........k.......'];
  pattern(c, rows, OX, 4 - lift, { k: V[0], v: V[2], w: V[4], d: V[1] });
  if (dir !== 'up') {
    const dx = dir === 'left' ? -2 : dir === 'right' ? 2 : 0;
    for (const x of [8, 13]) {
      rect(c, x + dx, 10 - lift, 3, 3, K[7]);
      c.px(x + 1 + Math.sign(dx), 11 - lift, R[2]);
    }
    rect(c, 10 + dx, 15 - lift, 4, 1, V[0]);
  }
  return c;
}
