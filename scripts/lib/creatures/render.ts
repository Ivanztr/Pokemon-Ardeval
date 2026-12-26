/**
 * Planches des sprites (64 × 64 par case), assemblées à partir des images de data-src/sprites :
 * - public/sprites/creatures-front.png et creatures-back.png : case n−1 = Pokémon n° n ;
 * - public/sprites/awakened.png : pour chaque forme Méga (ordre des données), quatre cases :
 *   face, dos, face fissurée, dos fissuré (Éveil Forcé).
 */
import { RgbaImage, type PngPixels } from '../world/png';
import { Canvas, hex, type Rgb } from './raster';
import { loadSources, type SpriteSources, type View } from './sources';

export const SHEET_COLUMNS = 16;
/** Taille d'une case (CREATURE_SPRITE_SIZE dans src/systems/creature-sprites.ts). */
export const CREATURE_CELL = 64;

function toCanvas(img: PngPixels): Canvas {
  const cv = new Canvas(Math.max(img.width, img.height));
  for (let y = 0; y < img.height; y++) {
    for (let x = 0; x < img.width; x++) {
      const i = (y * img.width + x) * 4;
      if (img.data[i + 3]! > 127) cv.set(x, y, [img.data[i]!, img.data[i + 1]!, img.data[i + 2]!]);
    }
  }
  return cv;
}

/** Agrandit deux fois en arrondissant les escaliers (Scale2x) : aucune couleur nouvelle. */
export function scale2x(cv: Canvas): Canvas {
  const out = new Canvas(cv.size * 2);
  const same = (a: Rgb | null, b: Rgb | null) => (a === null || b === null ? a === b : a[0] === b[0] && a[1] === b[1] && a[2] === b[2]);
  for (let y = 0; y < cv.size; y++) {
    for (let x = 0; x < cv.size; x++) {
      const e = cv.get(x, y);
      const [up, left, right, down] = [cv.get(x, y - 1), cv.get(x - 1, y), cv.get(x + 1, y), cv.get(x, y + 1)];
      const smooth = !same(up, down) && !same(left, right);
      const quad = [
        smooth && same(left, up) ? left : e,
        smooth && same(up, right) ? right : e,
        smooth && same(left, down) ? left : e,
        smooth && same(down, right) ? right : e,
      ];
      quad.forEach((c, i) => {
        if (c) out.set(x * 2 + (i % 2), y * 2 + (i >> 1), c);
      });
    }
  }
  return out;
}

/** Centre un dessin dans sa case et le pose sur l'avant-dernière ligne (tout en bas s'il remplit la case). */
export function place(cv: Canvas): Canvas {
  const out = new Canvas(CREATURE_CELL);
  const b = cv.bounds();
  if (!b) return out;
  const dx = Math.round((CREATURE_CELL - 1 - b.x1 - b.x0) / 2);
  const dy = Math.max(-b.y0, CREATURE_CELL - 2 - b.y1);
  for (let y = b.y0; y <= b.y1; y++) {
    for (let x = b.x0; x <= b.x1; x++) {
      const c = cv.get(x, y);
      if (c) out.set(x + dx, y + dy, c);
    }
  }
  return out;
}

/** Fissures de l'Éveil Forcé, sur le dessin seulement. */
function crack(cv: Canvas): Canvas {
  const out = new Canvas(cv.size);
  out.stamp(cv);
  const b = cv.bounds();
  if (!b) return out;
  const ink = hex('#301018');
  const red = hex('#e02030');
  const at = (u: number, v: number): [number, number] => [Math.round(b.x0 + (b.x1 - b.x0) * u), Math.round(b.y0 + (b.y1 - b.y0) * v)];
  const lines = [
    [at(0.22, 0.12), at(0.34, 0.26), at(0.27, 0.38), at(0.4, 0.54), at(0.34, 0.66)],
    [at(0.8, 0.2), at(0.68, 0.34), at(0.75, 0.48), at(0.62, 0.6)],
    [at(0.45, 0.7), at(0.55, 0.8), at(0.5, 0.92)],
  ];
  const dot = (x: number, y: number, c: Rgb) => {
    if (cv.get(x, y)) out.set(x, y, c);
  };
  for (const pts of lines) {
    for (let i = 0; i + 1 < pts.length; i++) {
      const [x0, y0] = pts[i]!;
      const [x1, y1] = pts[i + 1]!;
      const steps = Math.max(1, Math.abs(x1 - x0), Math.abs(y1 - y0));
      for (let s = 0; s <= steps; s++) {
        const x = Math.round(x0 + ((x1 - x0) * s) / steps);
        const y = Math.round(y0 + ((y1 - y0) * s) / steps);
        dot(x + 1, y, red);
        dot(x, y, ink);
      }
    }
  }
  return out;
}

/** Sprite d'un Pokémon dans sa case ; null si son image manque. */
export function renderPokemon(src: SpriteSources, id: number, view: View): Canvas | null {
  const img = src.pokemon(id, view);
  return img && place(toCanvas(img));
}

export function renderMega(src: SpriteSources, awakeningId: string, view: View): Canvas | null {
  const img = src.mega(awakeningId, view);
  return img && place(scale2x(toCanvas(img)));
}

function sheet(cells: Canvas[]): Buffer {
  const rows = Math.ceil(cells.length / SHEET_COLUMNS);
  const img = new RgbaImage(SHEET_COLUMNS * CREATURE_CELL, rows * CREATURE_CELL);
  cells.forEach((cv, i) => {
    const ox = (i % SHEET_COLUMNS) * CREATURE_CELL;
    const oy = Math.floor(i / SHEET_COLUMNS) * CREATURE_CELL;
    for (let y = 0; y < CREATURE_CELL; y++)
      for (let x = 0; x < CREATURE_CELL; x++) {
        const c = cv.get(x, y);
        if (c) img.set(ox + x, oy + y, [c[0], c[1], c[2], 255]);
      }
  });
  return img.toPng();
}

export interface SpriteBuild {
  outputs: Record<string, Buffer>;
  errors: string[];
}

/** Assemble toutes les planches et vérifie qu'aucun Pokémon n'est oublié ou vide. */
export function buildCreatureSprites(speciesIds: readonly number[], awakenings: readonly { id: string }[]): SpriteBuild {
  const src = loadSources();
  const errors = [...src.errors];
  const checked = (cv: Canvas | null, what: string): Canvas => {
    if (!cv) errors.push(`Sprites : image absente pour ${what} (data-src/sprites)`);
    else if (cv.count() < 120) errors.push(`Sprites : image presque vide pour ${what}`);
    return cv ?? new Canvas(CREATURE_CELL);
  };
  const cells = (view: View) => speciesIds.map((id) => checked(renderPokemon(src, id, view), `le n° ${id}, ${view}`));
  const megas = awakenings.flatMap(({ id }) => {
    const [face, back] = (['face', 'dos'] as const).map((view) => checked(renderMega(src, id, view), `la forme ${id}, ${view}`)) as [Canvas, Canvas];
    return [face, back, crack(face), crack(back)];
  });
  return {
    errors,
    outputs: {
      'public/sprites/creatures-front.png': sheet(cells('face')),
      'public/sprites/creatures-back.png': sheet(cells('dos')),
      'public/sprites/awakened.png': sheet(megas),
    },
  };
}
