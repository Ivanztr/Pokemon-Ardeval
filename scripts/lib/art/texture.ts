/**
 * Matières : tons intermédiaires entre deux couleurs de la palette, et bruit doux qui se répète.
 * Le bruit a une période de 128 px (8 cases) : deux cases placées pareil dans ce damier ont la même
 * texture, ce qui garde des jeux de tuiles de taille raisonnable.
 */
import { hash } from './canvas';

export const PERIOD = 128;
const wrap = (v: number, n = PERIOD): number => ((v % n) + n) % n;

const mixes = new Map<string, string>();

/** Ton entre `a` et `b` (t = 0 : a ; t = 1 : b). */
export function mix(a: string, b: string, t: number): string {
  const key = `${a}${b}${t}`;
  let out = mixes.get(key);
  if (out === undefined) {
    const [ca, cb] = [Number.parseInt(a.slice(1), 16), Number.parseInt(b.slice(1), 16)];
    let v = 0;
    for (const s of [16, 8, 0]) v = (v << 8) | Math.round(((ca >> s) & 255) * (1 - t) + ((cb >> s) & 255) * t);
    out = `#${v.toString(16).padStart(6, '0')}`;
    mixes.set(key, out);
  }
  return out;
}

const fields = new Map<number, Float32Array>();

function octave(x: number, y: number, size: number, seed: number): number {
  const n = PERIOD / size;
  const [gx, gy] = [Math.floor(x / size), Math.floor(y / size)];
  const smooth = (t: number) => t * t * (3 - 2 * t);
  const [u, v] = [smooth(x / size - gx), smooth(y / size - gy)];
  const at = (i: number, j: number) => hash(wrap(i, n), wrap(j, n), seed);
  return (at(gx, gy) * (1 - u) + at(gx + 1, gy) * u) * (1 - v) + (at(gx, gy + 1) * (1 - u) + at(gx + 1, gy + 1) * u) * v;
}

/** Bruit doux, 0 à 1, de période 128 px. */
export function noise(x: number, y: number, seed: number): number {
  let f = fields.get(seed);
  if (!f) {
    f = new Float32Array(PERIOD * PERIOD);
    for (let j = 0; j < PERIOD; j++) for (let i = 0; i < PERIOD; i++) f[j * PERIOD + i] = octave(i, j, 32, seed) * 0.5 + octave(i, j, 16, seed + 1) * 0.32 + octave(i, j, 4, seed + 2) * 0.18;
    fields.set(seed, f);
  }
  return f[wrap(y) * PERIOD + wrap(x)]!;
}

/** Hasard par pixel, de même période que le bruit. */
export const grain = (x: number, y: number, seed: number): number => hash(wrap(x), wrap(y), seed);

/** Nuance d'une matière selon le bruit : `k` règle le contraste. */
export function tone(d: string, b: string, l: string, n: number, k = 1): string {
  if (n > 0.63) return mix(b, l, 0.42 * k);
  if (n > 0.55) return mix(b, l, 0.2 * k);
  if (n < 0.34) return mix(b, d, 0.42 * k);
  if (n < 0.43) return mix(b, d, 0.2 * k);
  return b;
}
