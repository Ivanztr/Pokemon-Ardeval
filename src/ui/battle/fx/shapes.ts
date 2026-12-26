/** Briques des effets de combat : anneaux, traits, gerbes, jets, éclairs. Toutes sont des fonctions du temps. */
import type { Paint } from '../../ambience/particles';
import type { FxName } from './catalogue';
import type { FxPaint, SpriteOptions } from './paint';

export interface Spot {
  x: number;
  y: number;
}

export const clamp01 = (v: number): number => Math.max(0, Math.min(1, v));
/** Avancée de `t` entre deux instants (0 avant, 1 après). */
export const span = (t: number, from: number, to: number): number => clamp01((t - from) / (to - from));
export const lerp = (a: number, b: number, t: number): number => a + (b - a) * t;
export const easeOut = (t: number): number => 1 - (1 - t) ** 2;
export const easeIn = (t: number): number => t * t;

/** Hasard fixe : le même effet se rejoue à l'identique, image après image. */
export function noise(i: number, salt = 0): number {
  let h = (i * 374761393 + salt * 668265263) | 0;
  h = Math.imul(h ^ (h >>> 13), 1274126177);
  return ((h ^ (h >>> 16)) >>> 0) / 4294967296;
}

/** Ellipse creuse, tracée point par point. */
export function ring(p: Paint, x: number, y: number, rx: number, ry: number, color: number, alpha = 1, thick = 1): void {
  if (rx < 1 || alpha <= 0) return;
  const n = Math.max(12, Math.round(rx * 5));
  for (let i = 0; i < n; i++) {
    const a = (i / n) * Math.PI * 2;
    p.rect(x + Math.cos(a) * rx, y + Math.sin(a) * ry, thick, thick, color, alpha);
  }
}

/** Trait épais entre deux points, sur la grille. */
export function line(p: Paint, a: Spot, b: Spot, w: number, color: number, alpha = 1): void {
  const n = Math.max(1, Math.round(Math.max(Math.abs(b.x - a.x), Math.abs(b.y - a.y))));
  const flat = Math.abs(b.x - a.x) > Math.abs(b.y - a.y);
  for (let i = 0; i <= n; i++) {
    const x = lerp(a.x, b.x, i / n);
    const y = lerp(a.y, b.y, i / n);
    if (flat) p.rect(x, y - w / 2, 1, w, color, alpha);
    else p.rect(x - w / 2, y, w, 1, color, alpha);
  }
}

export interface BurstOptions extends SpriteOptions {
  n: number;
  /** Distance atteinte. */
  reach: number;
  /** Chute ajoutée en fin de course. */
  gravity?: number;
  /** Images par seconde, si l'image change en vol. */
  spin?: number;
  salt?: number;
  /** Ouverture de la gerbe : de `from` à `to` radians (tout le tour par défaut). */
  from?: number;
  to?: number;
}

/** Gerbe : `n` dessins partent du centre dans toutes les directions. */
export function gush(p: FxPaint, name: FxName, t: number, at: Spot, o: BurstOptions): void {
  if (t <= 0 || t >= 1) return;
  const from = o.from ?? 0;
  const to = o.to ?? Math.PI * 2;
  for (let i = 0; i < o.n; i++) {
    const a = lerp(from, to, (i + noise(i, o.salt) * 0.7) / o.n);
    const r = o.reach * (0.55 + noise(i, (o.salt ?? 0) + 1) * 0.45) * easeOut(t);
    const x = at.x + Math.cos(a) * r;
    const y = at.y + Math.sin(a) * r * 0.85 + (o.gravity ?? 0) * t * t;
    p.sprite(name, i + (o.spin ?? 0) * t, x, y, { ...o, alpha: (o.alpha ?? 1) * (t > 0.7 ? (1 - t) / 0.3 : 1) });
  }
}

/** Jet continu de l'attaquant vers la cible : les dessins se suivent et s'écartent. */
export function stream(p: FxPaint, name: FxName, t: number, a: Spot, b: Spot, o: SpriteOptions & { n: number; spread: number; wave?: number; spin?: number }): void {
  for (let i = 0; i < o.n; i++) {
    const start = (i / o.n) * 0.62;
    const u = span(t, start, start + 0.38);
    if (u <= 0 || u >= 1) continue;
    const off = (noise(i) - 0.5) * o.spread * u;
    p.sprite(name, i + t * (o.spin ?? 12), lerp(a.x, b.x, u) + off * 0.5, lerp(a.y, b.y, u) + off + Math.sin(u * Math.PI * 3 + i) * (o.wave ?? 0), o);
  }
}

/** Rayon : gaine de couleur, cœur clair, bords qui frémissent. */
export function beam(p: FxPaint, t: number, a: Spot, b: Spot, width: number, colors: readonly [outer: number, mid: number, core: number]): void {
  const head = span(t, 0, 0.28);
  const tail = span(t, 0.74, 1);
  if (head <= 0 || tail >= 1) return;
  const s = { x: lerp(a.x, b.x, tail), y: lerp(a.y, b.y, tail) };
  const e = { x: lerp(a.x, b.x, head), y: lerp(a.y, b.y, head) };
  const w = Math.max(1, width * (1 - tail * 0.7) + (Math.floor(t * 40) % 2));
  line(p, s, e, w + 4, colors[0], 0.75);
  line(p, s, e, w, colors[1]);
  line(p, s, e, Math.max(1, w * 0.45), colors[2]);
}

/** Éclair vertical, tronçon par tronçon. */
export function strikeDown(p: FxPaint, frame: number, x: number, toY: number): void {
  for (let y = toY - 12, k = 0; y > -12; y -= 24, k++) p.sprite('bolt', frame + k, x, y);
}

/** Traits verticaux qui montent autour d'une créature. */
export function risingLines(p: FxPaint, t: number, at: Spot, color: number, light: number, n = 14, halfWidth = 26): void {
  for (let i = 0; i < n; i++) {
    const u = (t * 1.7 + noise(i, 3)) % 1;
    const x = at.x + lerp(-halfWidth, halfWidth, noise(i, 4));
    const y = at.y + 26 - u * 58;
    const h = 5 + noise(i, 5) * 7;
    const a = Math.sin(Math.PI * u) * Math.sin(Math.PI * clamp01(t));
    p.rect(x, y, 1, h, color, a);
    p.rect(x, y, 1, 2, light, a);
  }
}

/** Dessins en orbite autour d'une créature (ellipse couchée). */
export function orbit(p: FxPaint, name: FxName, t: number, at: Spot, o: SpriteOptions & { n: number; rx: number; ry: number; turns?: number; rise?: number; spin?: number }): void {
  const fade = Math.min(1, t * 5, (1 - t) * 5);
  for (let i = 0; i < o.n; i++) {
    const a = (i / o.n) * Math.PI * 2 + t * Math.PI * 2 * (o.turns ?? 1);
    p.sprite(name, i + t * (o.spin ?? 8), at.x + Math.cos(a) * o.rx, at.y + Math.sin(a) * o.ry - (o.rise ?? 0) * (t - 0.5), { ...o, alpha: fade * (o.alpha ?? 1) });
  }
}

/** Étoile d'impact, à la couleur donnée. */
export function hitStar(p: FxPaint, t: number, at: Spot, tint: number, scale: 1 | 2 = 1): void {
  if (t <= 0 || t >= 1) return;
  p.sprite('impact', Math.floor(t * 4), at.x, at.y, { tint, scale });
}

/** Bouffées de fumée ou de poussière au sol, de part et d'autre d'un point. */
export function dustOut(p: FxPaint, t: number, at: Spot, tint: number, n = 6, reach = 30): void {
  if (t <= 0 || t >= 1) return;
  for (let i = 0; i < n; i++) {
    const side = i % 2 ? 1 : -1;
    const r = (0.4 + noise(i, 8) * 0.6) * reach * easeOut(t);
    p.sprite('puff', Math.floor(t * 4), at.x + side * r, at.y - noise(i, 9) * 6 - t * 4, { tint, alpha: t > 0.75 ? (1 - t) * 4 : 1 });
  }
}
