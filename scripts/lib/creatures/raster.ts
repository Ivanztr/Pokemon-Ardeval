/**
 * Petit moteur de pixel art pour les sprites des Pokémon (style écran couleur portable).
 *
 * Chaque forme (ellipse, polygone, trait épais) est remplie avec trois teintes de sa couleur
 * (clair en haut à gauche, base, ombre en bas à droite) et cernée d'un contour sombre de la
 * même teinte. Les formes sont peintes dans l'ordre : la dernière passe devant, et son contour
 * la détache de ce qu'elle recouvre. Rendu déterministe : mêmes appels, mêmes pixels.
 */
import { RgbaImage } from '../world/png';

export type Rgb = readonly [number, number, number];

export const SPRITE_SIZE = 48;

export function hex(color: string): Rgb {
  const n = Number.parseInt(color.replace('#', ''), 16);
  return [(n >> 16) & 0xff, (n >> 8) & 0xff, n & 0xff];
}

export function mix(a: Rgb, b: Rgb, t: number): Rgb {
  return [
    Math.round(a[0] + (b[0] - a[0]) * t),
    Math.round(a[1] + (b[1] - a[1]) * t),
    Math.round(a[2] + (b[2] - a[2]) * t),
  ];
}

const WHITE: Rgb = [255, 255, 255];
const INK: Rgb = [24, 20, 32];

/** Teintes d'une couleur : clair, base, ombre, contour. */
export interface Ramp {
  light: Rgb;
  base: Rgb;
  dark: Rgb;
  edge: Rgb;
}

export function ramp(color: string | Rgb): Ramp {
  const base = typeof color === 'string' ? hex(color) : color;
  return {
    light: mix(base, WHITE, 0.38),
    base,
    dark: mix(base, INK, 0.32),
    edge: mix(base, INK, 0.72),
  };
}

export interface ShapeOptions {
  /** Pas de contour (taches, ventre fondus dans le corps). */
  noEdge?: boolean;
  /** Pas d'ombrage (aplat). */
  flat?: boolean;
}

type Mask = (x: number, y: number) => boolean;

export class Canvas {
  private readonly px: (Rgb | null)[];

  /**
   * @param origin décalage appliqué aux dessins (formes, rectangles) : on peut dessiner un sprite
   *   de 48 px au centre d'un canevas plus grand pour mesurer ce qui déborderait.
   */
  constructor(
    readonly size = SPRITE_SIZE,
    private readonly origin = 0,
  ) {
    this.px = new Array<Rgb | null>(size * size).fill(null);
  }

  get(x: number, y: number): Rgb | null {
    if (x < 0 || y < 0 || x >= this.size || y >= this.size) return null;
    return this.px[y * this.size + x] ?? null;
  }

  set(x: number, y: number, color: Rgb | null): void {
    if (x < 0 || y < 0 || x >= this.size || y >= this.size) return;
    this.px[y * this.size + x] = color;
  }

  /** Remplit un masque dans sa boîte, avec ombrage et contour. */
  private fill(mask: Mask, box: [number, number, number, number], r: Ramp, opts: ShapeOptions): void {
    const o = this.origin;
    const [x0, y0, x1, y1] = box.map(Math.round) as [number, number, number, number];
    const cx = (x0 + x1) / 2;
    const cy = (y0 + y1) / 2;
    const hw = Math.max(1, (x1 - x0) / 2);
    const hh = Math.max(1, (y1 - y0) / 2);
    const thin = x1 - x0 < 4 || y1 - y0 < 4;
    for (let y = y0 - 1; y <= y1 + 1; y++) {
      for (let x = x0 - 1; x <= x1 + 1; x++) {
        if (!mask(x, y)) continue;
        const edge = !mask(x - 1, y) || !mask(x + 1, y) || !mask(x, y - 1) || !mask(x, y + 1);
        if (edge && !opts.noEdge) {
          this.set(x + o, y + o, r.edge);
          continue;
        }
        if (opts.flat || thin) {
          this.set(x + o, y + o, r.base);
          continue;
        }
        const t = ((x - cx) / hw) * 0.55 + ((y - cy) / hh) * 0.85;
        this.set(x + o, y + o, t < -0.5 ? r.light : t > 0.42 ? r.dark : r.base);
      }
    }
  }

  ellipse(cx: number, cy: number, rx: number, ry: number, r: Ramp, opts: ShapeOptions = {}): void {
    if (rx <= 0 || ry <= 0) return;
    const mask: Mask = (x, y) => {
      const dx = (x + 0.5 - cx) / rx;
      const dy = (y + 0.5 - cy) / ry;
      return dx * dx + dy * dy <= 1;
    };
    this.fill(mask, [cx - rx, cy - ry, cx + rx, cy + ry], r, opts);
  }

  poly(points: readonly (readonly [number, number])[], r: Ramp, opts: ShapeOptions = {}): void {
    const xs = points.map((p) => p[0]);
    const ys = points.map((p) => p[1]);
    const mask: Mask = (x, y) => {
      const px = x + 0.5;
      const py = y + 0.5;
      let inside = false;
      for (let i = 0, j = points.length - 1; i < points.length; j = i++) {
        const [xi, yi] = points[i] as readonly [number, number];
        const [xj, yj] = points[j] as readonly [number, number];
        if (yi > py !== yj > py && px < ((xj - xi) * (py - yi)) / (yj - yi) + xi) inside = !inside;
      }
      return inside;
    };
    this.fill(mask, [Math.min(...xs), Math.min(...ys), Math.max(...xs), Math.max(...ys)], r, opts);
  }

  /** Trait épais à bouts ronds (pattes, queues, antennes). */
  line(x0: number, y0: number, x1: number, y1: number, width: number, r: Ramp, opts: ShapeOptions = {}): void {
    const half = width / 2;
    const dx = x1 - x0;
    const dy = y1 - y0;
    const len2 = dx * dx + dy * dy || 1;
    const mask: Mask = (x, y) => {
      const px = x + 0.5 - x0;
      const py = y + 0.5 - y0;
      const t = Math.max(0, Math.min(1, (px * dx + py * dy) / len2));
      const ex = px - t * dx;
      const ey = py - t * dy;
      return ex * ex + ey * ey <= half * half;
    };
    this.fill(mask, [Math.min(x0, x1) - half, Math.min(y0, y1) - half, Math.max(x0, x1) + half, Math.max(y0, y1) + half], r, opts);
  }

  /** Rectangle plein, sans ombrage (détails). */
  rect(x: number, y: number, w: number, h: number, color: Rgb): void {
    for (let j = 0; j < h; j++) for (let i = 0; i < w; i++) this.set(Math.round(x) + i + this.origin, Math.round(y) + j + this.origin, color);
  }

  /** Copie miroir horizontale (vue de dos tournée dans l'autre sens). */
  mirrored(): Canvas {
    const out = new Canvas(this.size);
    for (let y = 0; y < this.size; y++) for (let x = 0; x < this.size; x++) out.set(this.size - 1 - x, y, this.get(x, y));
    return out;
  }

  /** Superpose un autre canevas (pixels non vides). */
  stamp(other: Canvas): void {
    for (let y = 0; y < this.size; y++)
      for (let x = 0; x < this.size; x++) {
        const c = other.get(x, y);
        if (c) this.set(x, y, c);
      }
  }

  /** Nombre de pixels peints. */
  count(): number {
    return this.px.filter((p) => p !== null).length;
  }

  /** Boîte englobante des pixels peints, ou null. */
  bounds(): { x0: number; y0: number; x1: number; y1: number } | null {
    let x0 = this.size, y0 = this.size, x1 = -1, y1 = -1;
    for (let y = 0; y < this.size; y++)
      for (let x = 0; x < this.size; x++)
        if (this.get(x, y)) {
          x0 = Math.min(x0, x); y0 = Math.min(y0, y); x1 = Math.max(x1, x); y1 = Math.max(y1, y);
        }
    return x1 < 0 ? null : { x0, y0, x1, y1 };
  }

  /** Décale tout le dessin (recentrage). */
  shifted(dx: number, dy: number): Canvas {
    const out = new Canvas(this.size);
    for (let y = 0; y < this.size; y++) for (let x = 0; x < this.size; x++) out.set(x + dx, y + dy, this.get(x, y));
    return out;
  }

  toImage(): RgbaImage {
    const img = new RgbaImage(this.size, this.size);
    for (let y = 0; y < this.size; y++)
      for (let x = 0; x < this.size; x++) {
        const c = this.get(x, y);
        if (c) img.set(x, y, [c[0], c[1], c[2], 255]);
      }
    return img;
  }
}
