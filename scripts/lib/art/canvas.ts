/**
 * Toile de pixel art : pose de pixels, rectangles, motifs écrits en texte, ombres.
 * Une couleur est un code « #rrggbb » de la palette ; un pixel jamais posé reste transparent.
 */
import { RgbaImage } from '../world/png';

export const TILE = 16;

const cache = new Map<string, number>();

/** « #rrggbb » → entier 0xRRGGBBAA. */
export function pack(color: string): number {
  let v = cache.get(color);
  if (v === undefined) {
    v = ((Number.parseInt(color.slice(1), 16) << 8) | 0xff) >>> 0;
    cache.set(color, v);
  }
  return v;
}

/** Bruit déterministe 0–1 : mêmes coordonnées, même valeur. */
export function hash(x: number, y: number, seed = 0): number {
  let h = (x * 374761393 + y * 668265263 + seed * 1442695040) | 0;
  h = Math.imul(h ^ (h >>> 13), 1274126177);
  return ((h ^ (h >>> 16)) >>> 0) / 4294967296;
}

/** Couleurs d'un motif : caractère → couleur (un caractère absent laisse le pixel tel quel). */
export type Key = Readonly<Record<string, string>>;

/** Ce sur quoi on dessine : une toile, ou une vue décalée d'une toile. */
export interface Surface {
  px(x: number, y: number, color: string): void;
}

export class Canvas implements Surface {
  readonly data: Uint32Array;

  constructor(
    readonly width: number,
    readonly height: number,
  ) {
    this.data = new Uint32Array(width * height);
  }

  px(x: number, y: number, color: string): void {
    if (x < 0 || y < 0 || x >= this.width || y >= this.height) return;
    this.data[y * this.width + x] = pack(color);
  }

  get(x: number, y: number): number {
    return x < 0 || y < 0 || x >= this.width || y >= this.height ? 0 : this.data[y * this.width + x]!;
  }

  /** Assombrit un pixel déjà posé (ombre au sol, tirée vers le bleu). */
  shade(x: number, y: number): void {
    if (x < 0 || y < 0 || x >= this.width || y >= this.height) return;
    const i = y * this.width + x;
    const c = this.data[i]!;
    if ((c & 0xff) === 0) return;
    const r = Math.round((c >>> 24) * 0.7);
    const g = Math.round(((c >>> 16) & 0xff) * 0.72);
    const b = Math.round(((c >>> 8) & 0xff) * 0.86);
    this.data[i] = ((r << 24) | (g << 16) | (b << 8) | 0xff) >>> 0;
  }

  /** Copie `source` (pixels transparents ignorés), éventuellement en miroir. */
  blit(source: Canvas, ox: number, oy: number, flip = false): void {
    for (let y = 0; y < source.height; y++) {
      for (let x = 0; x < source.width; x++) {
        const c = source.data[y * source.width + (flip ? source.width - 1 - x : x)]!;
        if ((c & 0xff) === 0) continue;
        const px = ox + x;
        const py = oy + y;
        if (px >= 0 && py >= 0 && px < this.width && py < this.height) this.data[py * this.width + px] = c;
      }
    }
  }

  toImage(scale = 1): RgbaImage {
    const img = new RgbaImage(this.width * scale, this.height * scale);
    for (let y = 0; y < img.height; y++) {
      for (let x = 0; x < img.width; x++) {
        const c = this.data[Math.floor(y / scale) * this.width + Math.floor(x / scale)]!;
        const i = (y * img.width + x) * 4;
        img.data[i] = c >>> 24;
        img.data[i + 1] = (c >>> 16) & 0xff;
        img.data[i + 2] = (c >>> 8) & 0xff;
        img.data[i + 3] = c & 0xff;
      }
    }
    return img;
  }
}

export function rect(s: Surface, x: number, y: number, w: number, h: number, color: string): void {
  for (let j = y; j < y + h; j++) for (let i = x; i < x + w; i++) s.px(i, j, color);
}

/** Cadre d'un pixel d'épaisseur. */
export function frame(s: Surface, x: number, y: number, w: number, h: number, color: string): void {
  rect(s, x, y, w, 1, color);
  rect(s, x, y + h - 1, w, 1, color);
  rect(s, x, y, 1, h, color);
  rect(s, x + w - 1, y, 1, h, color);
}

/** Motif écrit en texte, un caractère par pixel. */
export function pattern(s: Surface, rows: readonly string[], x: number, y: number, key: Key, flip = false): void {
  for (let j = 0; j < rows.length; j++) {
    const row = rows[j]!;
    for (let i = 0; i < row.length; i++) {
      const color = key[row[flip ? row.length - 1 - i : i]!];
      if (color) s.px(x + i, y + j, color);
    }
  }
}

export function ellipse(s: Surface, cx: number, cy: number, rx: number, ry: number, color: string): void {
  for (let y = Math.floor(cy - ry); y <= cy + ry; y++) {
    for (let x = Math.floor(cx - rx); x <= cx + rx; x++) {
      if (((x + 0.5 - cx) / rx) ** 2 + ((y + 0.5 - cy) / ry) ** 2 <= 1) s.px(x, y, color);
    }
  }
}

export interface Ball {
  x: number;
  y: number;
  r: number;
  /** Rang : la boule de plus haut rang passe devant. */
  z: number;
}

/**
 * Volume fait de boules éclairées en haut à gauche (feuillages, buissons, nuages).
 * `ramp` : contour, ombre, base, lumière, éclat.
 */
export function clump(s: Surface, ox: number, oy: number, balls: readonly Ball[], ramp: readonly string[], seed: number, grain = 0.34): void {
  const top = (x: number, y: number): Ball | null => {
    let best: Ball | null = null;
    for (const b of balls) {
      const dx = x + 0.5 - b.x;
      const dy = y + 0.5 - b.y;
      if (dx * dx + dy * dy <= b.r * b.r && (!best || b.z >= best.z)) best = b;
    }
    return best;
  };
  const x0 = Math.floor(Math.min(...balls.map((b) => b.x - b.r)));
  const x1 = Math.ceil(Math.max(...balls.map((b) => b.x + b.r)));
  const y0 = Math.floor(Math.min(...balls.map((b) => b.y - b.r)));
  const y1 = Math.ceil(Math.max(...balls.map((b) => b.y + b.r)));
  const mid = (y0 + y1) / 2;
  const half = (y1 - y0) / 2;
  for (let y = y0; y <= y1; y++) {
    for (let x = x0; x <= x1; x++) {
      const b = top(x, y);
      if (!b) continue;
      const edge = !top(x - 1, y) || !top(x + 1, y) || !top(x, y - 1) || !top(x, y + 1);
      const nx = (x + 0.5 - b.x) / b.r;
      const ny = (y + 0.5 - b.y) / b.r;
      const v = -nx * 0.45 - ny * 0.75 - ((y - mid) / half) * 0.45 + (hash(x >> 1, y, seed) - 0.5) * grain;
      let i = v > 0.95 ? 4 : v > 0.35 ? 3 : v > -0.35 ? 2 : 1;
      if (edge) i = y > mid ? 0 : Math.min(i, 1);
      s.px(ox + x, oy + y, ramp[i]!);
    }
  }
}
