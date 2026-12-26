/**
 * Image de la carte de la région (public/sprites/region.png) : mer, terre, taches de biome avec
 * leur décor, et routes en pointillés. Le résultat est ramené à la palette commune, comme les tuiles. Les points des villes sont dessinés par le jeu (visitées ou non).
 */
import { BLOBS, ISLANDS, LAND, REGION_HEIGHT, REGION_WIDTH, SPOTS, project, type Pt, type RegionBlob } from '../../../data-src/world/region';
import { PALETTE_COLORS } from '../../../data-src/palette';
import { Canvas, hex, mix, ramp, type Rgb } from '../creatures/raster';
import { RgbaImage } from './png';

const SEA = hex('#3482ca');
const SHALLOW = hex('#4eb2e2');
const LAND_COLOR = '#9ad068';
const INK = hex('#1a1628');

const COLORS = PALETTE_COLORS.map(hex);
const nearest = new Map<string, Rgb>();

/** Couleur de la palette la plus proche (l'œil est plus sensible au vert, moins au bleu). */
function snap(color: Rgb): Rgb {
  const key = color.join();
  let best = nearest.get(key);
  if (!best) {
    const distance = (c: Rgb) => 3 * (c[0] - color[0]) ** 2 + 4 * (c[1] - color[1]) ** 2 + 2 * (c[2] - color[2]) ** 2;
    best = COLORS.reduce((a, b) => (distance(b) < distance(a) ? b : a));
    nearest.set(key, best);
  }
  return best;
}

const pts = (list: readonly Pt[]) => list.map(project);

function drawBlob(cv: Canvas, blob: RegionBlob): void {
  const r = ramp(blob.color);
  // Contour doux : la tache se fond dans la terre au lieu d'être cernée de noir.
  const soft = { ...r, edge: mix(r.base, INK, 0.28) };
  if (blob.poly) cv.poly(pts(blob.poly), soft, { flat: true });
  if (blob.ellipse) {
    const [x, y] = project(blob.ellipse.at);
    cv.ellipse(x, y, blob.ellipse.rx * 0.1815, blob.ellipse.ry * 0.1815, soft, { flat: true });
  }
}

function tree(cv: Canvas, x: number, y: number, color: string): void {
  cv.rect(x, y + 2, 1, 2, hex('#704828'));
  cv.ellipse(x + 0.5, y, 2.6, 2.6, ramp(color));
}

function peak(cv: Canvas, x: number, base: number, w: number, h: number, rock: string, cap: Rgb): void {
  cv.poly([[x - w, base], [x, base - h], [x + w, base]], ramp(rock));
  const ch = Math.max(2, Math.round(h * 0.35));
  for (let j = 0; j < ch; j++) {
    const half = Math.floor((w * j) / h);
    cv.rect(x - half, base - h + 1 + j, half * 2 + 1, 1, cap);
  }
}

/** Décors : motifs posés à des endroits fixes de chaque tache (jamais sur une ville). */
function drawDecor(cv: Canvas, blob: RegionBlob): void {
  if (!blob.ellipse && blob.decor !== 'waves') return;
  const [cx, cy] = blob.ellipse ? project(blob.ellipse.at) : [0, 0];
  switch (blob.decor) {
    case 'trees':
      for (const [dx, dy] of [[-11, -7], [-3, -11], [6, -7], [11, -1], [-14, 1], [-11, 9], [-1, 11], [8, 8], [3, 4]] as const) tree(cv, Math.round(cx + dx), Math.round(cy + dy), '#38883c');
      return;
    case 'hills':
      for (const [dx, dy] of [[-9, 2], [-3, -3], [12, -2]] as const) cv.ellipse(cx + dx, cy + dy, 3.5, 2.5, ramp('#b08c58'));
      return;
    case 'grass':
      for (const [dx, dy] of [[-18, 0], [-10, 3], [-13, -3], [10, -2], [16, 1], [21, 0]] as const) {
        cv.rect(cx + dx, cy + dy, 1, 2, hex('#58a040'));
        cv.rect(cx + dx + 2, cy + dy, 1, 2, hex('#58a040'));
      }
      return;
    case 'dunes':
      for (const [dx, dy, w] of [[4, -5, 6], [10, 3, 5], [-4, 7, 7]] as const) {
        for (let i = -w; i <= w; i++) cv.rect(cx + dx + i, cy + dy - Math.round((1 - (i / w) ** 2) * 2), 1, 1, hex('#c89438'));
      }
      return;
    case 'volcano':
      cv.poly([[cx - 9, cy + 9], [cx - 3, cy - 7], [cx + 2, cy - 7], [cx + 8, cy + 9]], ramp('#782820'));
      cv.rect(cx - 2, cy - 7, 4, 2, hex('#f8a030'));
      cv.rect(cx - 1, cy - 5, 1, 5, hex('#f06020'));
      return;
    case 'mountains':
      peak(cv, Math.round(cx - 17), Math.round(cy + 6), 6, 11, '#7c90b0', hex('#ffffff'));
      peak(cv, Math.round(cx - 10), Math.round(cy + 8), 5, 8, '#8ca0c0', hex('#ffffff'));
      peak(cv, Math.round(cx + 15), Math.round(cy + 7), 6, 10, '#7c90b0', hex('#ffffff'));
      return;
    case 'aurora':
      for (let i = -9; i <= 9; i++) {
        cv.rect(cx + i, cy + 2 + Math.round(Math.sin(i * 0.7)), 1, 1, hex('#50d8a0'));
        cv.rect(cx + i, cy + 3 + Math.round(Math.sin(i * 0.7)), 1, 1, hex('#a080e8'));
      }
      return;
    case 'clouds':
      for (const [dx, dy] of [[-8, -5], [6, 4], [-6, 5]] as const) {
        cv.ellipse(cx + dx, cy + dy, 4.5, 2, { ...ramp('#ffffff'), edge: hex('#a8b8e0') }, { flat: true });
      }
      return;
    case 'flowers':
      for (const [dx, dy] of [[-8, -1], [-5, 3], [2, -4], [7, 2], [9, -2]] as const) {
        cv.rect(cx + dx, cy + dy, 2, 2, hex('#e84890'));
        cv.rect(cx + dx, cy + dy, 1, 1, hex('#fff080'));
      }
      return;
    case 'buildings':
      for (const [dx, w, h] of [[-9, 3, 7], [-5, 3, 10], [4, 3, 8], [8, 3, 6]] as const) {
        cv.rect(cx + dx, cy - h + 4, w + 1, h + 1, INK);
        cv.rect(cx + dx, cy - h + 5, w, h - 1, hex('#7c84a0'));
        for (let j = 1; j < h - 2; j += 2) cv.rect(cx + dx + 1, cy - h + 5 + j, 1, 1, hex('#f8e870'));
      }
      return;
    case 'bolt':
      for (const [dx, dy] of [[3, -5], [2, -4], [1, -3], [2, -3], [3, -3], [2, -2], [1, -1]] as const) cv.rect(cx - 5 + dx, cy + dy + 1, 1, 1, hex('#fff040'));
      return;
    case 'reeds':
      for (const [dx, dy] of [[-10, -2], [-6, 4], [5, 4], [10, 0], [6, -4], [0, 6]] as const) {
        cv.rect(cx + dx, cy + dy, 1, 3, hex('#506030'));
        cv.rect(cx + dx + 2, cy + dy + 1, 2, 1, hex('#6890a0'));
      }
      return;
    case 'waves':
      for (const p of [[830, 930], [880, 900], [905, 960], [826, 970]] as const) {
        const [x, y] = project(p);
        cv.rect(x, y, 3, 1, hex('#a8d8f8'));
      }
      return;
    default:
      return;
  }
}

function dashed(cv: Canvas, path: readonly Pt[]): void {
  let travelled = 0;
  const list = pts(path);
  for (let i = 1; i < list.length; i++) {
    const [x0, y0] = list[i - 1]!;
    const [x1, y1] = list[i]!;
    const length = Math.hypot(x1 - x0, y1 - y0);
    for (let s = 0; s < length; s += 0.5) {
      if (Math.floor((travelled + s) / 2) % 2 === 1) continue;
      const x = Math.round(x0 + ((x1 - x0) * s) / length);
      const y = Math.round(y0 + ((y1 - y0) * s) / length);
      cv.set(x, y, hex('#ffffff'));
      const below = cv.get(x, y + 1);
      if (below && below.join() !== '255,255,255') cv.set(x, y + 1, mix(below, INK, 0.45));
    }
    travelled += length;
  }
}

export function paintRegion(): Buffer {
  const cv = new Canvas(REGION_WIDTH);
  cv.rect(0, 0, REGION_WIDTH, REGION_WIDTH, SEA);
  for (let y = 3; y < REGION_HEIGHT; y += 7) for (let x = (y * 5) % 17; x < REGION_WIDTH; x += 17) cv.rect(x, y, 3, 1, SHALLOW);
  // Haut-fond autour des terres, puis la terre.
  const shallow = { light: SHALLOW, base: SHALLOW, dark: SHALLOW, edge: SHALLOW };
  const land = pts(LAND);
  for (const [dx, dy] of [[-2, 0], [2, 0], [0, -2], [0, 2], [-1, 2], [1, 2]] as const) cv.poly(land.map(([x, y]) => [x + dx, y + dy] as const), shallow, { flat: true });
  for (const blob of ISLANDS.slice(0, 2)) {
    const [x, y] = project(blob.ellipse!.at);
    cv.ellipse(x, y, blob.ellipse!.rx * 0.1815 + 2, blob.ellipse!.ry * 0.1815 + 2, shallow, { flat: true });
  }
  cv.poly(land, { ...ramp(LAND_COLOR), edge: hex('#2a6a46') }, { flat: true });
  for (const blob of [...BLOBS, ...ISLANDS]) drawBlob(cv, blob);
  for (const blob of BLOBS) drawDecor(cv, blob);
  const [ix, iy] = project([118, 536]);
  cv.rect(ix - 1, iy - 3, 3, 1, hex('#f89030'));
  for (const spot of SPOTS) if (spot.path) dashed(cv, spot.path);

  const img = new RgbaImage(REGION_WIDTH, REGION_HEIGHT);
  for (let y = 0; y < REGION_HEIGHT; y++)
    for (let x = 0; x < REGION_WIDTH; x++) {
      const c = snap(cv.get(x, y) ?? SEA);
      img.set(x, y, [c[0], c[1], c[2], 255]);
    }
  return img.toPng();
}
