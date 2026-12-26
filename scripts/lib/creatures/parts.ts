/**
 * NE SERT PLUS : les sprites viennent des PNG de data-src/sprites (voir sources.ts et docs/sprites-pokemon.md).
 *
 * Pièces détachées des sprites : yeux, bouches, oreilles, queues, ailes, cornes, décors de dos.
 * Toutes les mesures sont en pixels pour un sprite plein format (48 px) et multipliées par `k`,
 * la taille du stade (petit, moyen, grand).
 */
import { Canvas, type Ramp, type Rgb, hex, mix, ramp } from './raster';

export type EyeStyle = 'round' | 'dot' | 'angry' | 'sleepy' | 'glow' | 'visor' | 'single' | 'none' | 'cute';

/** Ce qu'un gabarit sait d'une créature. */
export interface Look {
  /** Corps, accent (2e couleur), crème (ventre, museau). */
  b: Ramp;
  a: Ramp;
  c: Ramp;
  eye: EyeStyle;
  /** Détails, ex. « ears:pointy », « tail:flame », « back:bud ». */
  f: ReadonlySet<string>;
  /** Taille du stade (0,6 à 1,05). */
  k: number;
  /** Vue de dos (sprite du joueur en combat). */
  back: boolean;
}

/** Valeur d'un détail « clé:valeur », ou null. */
export function feat(look: Look, key: string): string | null {
  for (const f of look.f) if (f.startsWith(`${key}:`)) return f.slice(key.length + 1);
  return null;
}

export function has(look: Look, flag: string): boolean {
  return look.f.has(flag);
}

const BLACK: Rgb = hex('#181420');
const WHITE: Rgb = hex('#f8f8f0');
const PINK = ramp('#f090a0');
const FLAME = ramp('#f08030');
const FLAME_CORE = ramp('#f8d048');
const LEAF = ramp('#58a848');

// ---------------------------------------------------------------- visage

/** Deux yeux symétriques autour de x. */
export function eyes(cv: Canvas, look: Look, x: number, y: number, gap: number): void {
  if (look.back || look.eye === 'none') return;
  const k = look.k;
  const big = k > 0.85 ? 1 : 0;
  const draw = (ex: number, mirror: boolean): void => {
    switch (look.eye) {
      case 'dot':
        cv.rect(ex - 1, y - 1, 2, 2, BLACK);
        break;
      case 'cute':
        cv.rect(ex - 1, y - 2, 3, 4 + big, BLACK);
        cv.rect(ex - 1, y - 2, 1, 1, WHITE);
        cv.rect(ex + 1, y + 1 + big, 1, 1, WHITE);
        break;
      case 'angry':
        cv.rect(ex - 1, y - 1, 3, 3, BLACK);
        cv.rect(mirror ? ex + 1 : ex - 1, y - 1, 1, 1, WHITE);
        cv.rect(ex - 2, y - 3, 5, 1, look.b.edge);
        cv.rect(mirror ? ex - 2 : ex + 2, y - 2, 1, 1, look.b.edge);
        break;
      case 'sleepy':
        cv.rect(ex - 2, y, 4, 1, BLACK);
        break;
      case 'glow':
        cv.rect(ex - 1, y - 1, 3, 3, look.a.light);
        cv.rect(ex, y, 1, 1, WHITE);
        break;
      case 'visor':
        break;
      case 'single':
        break;
      default:
        cv.rect(ex - 1, y - 2, 3, 4 + big, WHITE);
        cv.rect(mirror ? ex - 1 : ex, y - 1, 2, 3 + big, BLACK);
        cv.rect(mirror ? ex - 1 : ex, y - 1, 1, 1, WHITE);
    }
  };
  if (look.eye === 'visor') {
    cv.rect(x - gap - 2, y - 1, gap * 2 + 5, 3, BLACK);
    cv.rect(x - gap, y, gap * 2 + 1, 1, look.a.light);
    return;
  }
  if (look.eye === 'single') {
    cv.ellipse(x + 0.5, y + 0.5, 3.2, 3.2, ramp(WHITE), { flat: true });
    cv.rect(x - 1, y - 1, 2, 3, BLACK);
    cv.rect(x - 1, y - 1, 1, 1, WHITE);
    return;
  }
  draw(Math.round(x - gap), false);
  draw(Math.round(x + gap), true);
}

export function mouth(cv: Canvas, look: Look, x: number, y: number, style: string | null = feat(look, 'mouth')): void {
  if (look.back) return;
  const ink = look.b.edge;
  switch (style) {
    case 'fang':
      cv.rect(x - 2, y, 5, 1, ink);
      cv.rect(x - 2, y + 1, 1, 1, WHITE);
      cv.rect(x + 2, y + 1, 1, 1, WHITE);
      break;
    case 'open':
      cv.rect(x - 1, y, 3, 2, ink);
      cv.rect(x, y + 1, 1, 1, PINK.base);
      break;
    case 'beak':
      cv.poly([[x - 2.5, y - 1], [x + 3.5, y - 1], [x + 0.5, y + 3]], ramp('#f0b040'));
      break;
    case 'none':
      break;
    default:
      cv.rect(x - 1, y, 1, 1, ink);
      cv.rect(x + 1, y, 1, 1, ink);
      cv.rect(x, y + 1, 1, 1, ink);
  }
}

/** Joues ou taches colorées sous les yeux. */
export function cheeks(cv: Canvas, look: Look, x: number, y: number, gap: number): void {
  if (look.back || !has(look, 'cheeks')) return;
  cv.ellipse(x - gap, y, 1.8, 1.3, look.a, { noEdge: true, flat: true });
  cv.ellipse(x + gap + 1, y, 1.8, 1.3, look.a, { noEdge: true, flat: true });
}

// ---------------------------------------------------------------- tête

/** Oreilles de part et d'autre de x, posées sur une tête de rayon hr dont le haut est en y. */
export function ears(cv: Canvas, look: Look, x: number, y: number, hr: number): void {
  const kind = feat(look, 'ears');
  if (!kind) return;
  const k = look.k;
  const inner = look.back ? look.b : look.f.has('ears:inner-accent') ? look.a : PINK;
  for (const side of [-1, 1]) {
    const bx = x + side * hr * 0.62;
    switch (kind) {
      case 'pointy':
        cv.poly([[bx - 3.5 * k, y + 3 * k], [bx + 3.5 * k, y + 3 * k], [bx + side * 2.5 * k, y - 7 * k]], look.b);
        if (!look.back) cv.poly([[bx - 1.2 * k, y + 2 * k], [bx + 1.8 * k, y + 2 * k], [bx + side * 2 * k, y - 4 * k]], inner, { noEdge: true });
        break;
      case 'long':
        cv.ellipse(bx + side * 2 * k, y - 6 * k, 2.6 * k, 8 * k, look.b);
        if (!look.back) cv.ellipse(bx + side * 2 * k, y - 6 * k, 1.1 * k, 5.5 * k, inner, { noEdge: true, flat: true });
        break;
      case 'round':
        cv.ellipse(bx + side * 1.5 * k, y - 1 * k, 4 * k, 4 * k, look.b);
        if (!look.back) cv.ellipse(bx + side * 1.5 * k, y - 0.5 * k, 2 * k, 2 * k, inner, { noEdge: true, flat: true });
        break;
      case 'floppy':
        cv.ellipse(bx + side * 2.5 * k, y + 6 * k, 2.2 * k, 5 * k, look.a);
        break;
      case 'fin':
        cv.poly([[bx, y + 4 * k], [bx + side * 9 * k, y - 2 * k], [bx + side * 3 * k, y + 7 * k]], look.a);
        break;
      case 'tuft':
        cv.poly([[bx - 2 * k, y + 3 * k], [bx + 2 * k, y + 3 * k], [bx + side * 4 * k, y - 5 * k]], look.a);
        break;
      default:
        break;
    }
  }
}

/** Ornements du sommet de la tête (centre x, haut y). */
export function headTop(cv: Canvas, look: Look, x: number, y: number, hr: number): void {
  const k = look.k;
  const kind = feat(look, 'top');
  if (!kind) return;
  switch (kind) {
    case 'horn':
      cv.poly([[x - 2.5 * k, y + 3 * k], [x + 2.5 * k, y + 3 * k], [x, y - 9 * k]], look.c);
      break;
    case 'horns':
      for (const s of [-1, 1]) cv.poly([[x + s * hr * 0.3, y + 3 * k], [x + s * hr * 0.75, y + 2 * k], [x + s * hr * 0.9, y - 7 * k]], look.c);
      break;
    case 'curl':
      for (const s of [-1, 1]) {
        cv.ellipse(x + s * hr * 0.95, y + 3 * k, 4.5 * k, 4.5 * k, look.a);
        cv.ellipse(x + s * hr * 0.95, y + 3 * k, 1.8 * k, 1.8 * k, ramp(look.a.dark), { noEdge: true, flat: true });
      }
      break;
    case 'antlers':
      for (const s of [-1, 1]) {
        cv.line(x + s * hr * 0.4, y + 2 * k, x + s * hr * 1.1, y - 7 * k, 2 * k, look.c);
        cv.line(x + s * hr * 0.8, y - 3 * k, x + s * hr * 0.3, y - 8 * k, 1.6 * k, look.c);
      }
      break;
    case 'crest':
      cv.poly([[x - 4 * k, y + 3 * k], [x + 4 * k, y + 3 * k], [x + 2 * k, y - 8 * k], [x - 1 * k, y - 4 * k], [x - 3 * k, y - 7 * k]], look.a);
      break;
    case 'antennae':
      for (const s of [-1, 1]) {
        cv.line(x + s * 2 * k, y + 2 * k, x + s * 6 * k, y - 8 * k, 1.2, ramp(look.b.dark), { flat: true, noEdge: true });
        cv.ellipse(x + s * 6.5 * k, y - 9 * k, 1.8 * k + 0.4, 1.8 * k + 0.4, look.a);
      }
      break;
    case 'leaf':
      cv.line(x, y + 2 * k, x + 1 * k, y - 3 * k, 1.4, ramp('#4a7030'), { flat: true });
      cv.ellipse(x + 4 * k, y - 5 * k, 4.5 * k, 2.4 * k, LEAF);
      break;
    case 'sprout':
      cv.line(x, y + 2 * k, x, y - 4 * k, 1.4, ramp('#4a7030'), { flat: true });
      cv.ellipse(x - 3 * k, y - 5 * k, 3.2 * k, 1.8 * k, LEAF);
      cv.ellipse(x + 3 * k, y - 5 * k, 3.2 * k, 1.8 * k, LEAF);
      break;
    case 'flame':
      cv.poly([[x - 4 * k, y + 3 * k], [x + 4 * k, y + 3 * k], [x + 2 * k, y - 4 * k], [x, y - 9 * k], [x - 2 * k, y - 5 * k]], FLAME);
      cv.poly([[x - 2 * k, y + 3 * k], [x + 2 * k, y + 3 * k], [x, y - 4 * k]], FLAME_CORE, { noEdge: true });
      break;
    case 'gem':
      cv.poly([[x, y - 5 * k], [x + 3 * k, y], [x, y + 3 * k], [x - 3 * k, y]], look.a);
      cv.rect(x - 1, y - 2 * k, 1, 1, WHITE);
      break;
    case 'tuft':
      cv.poly([[x - 4 * k, y + 3 * k], [x + 4 * k, y + 3 * k], [x + 3 * k, y - 4 * k], [x, y - 1 * k], [x - 3 * k, y - 5 * k]], look.a);
      break;
    case 'crown':
      cv.poly([[x - 5 * k, y + 3 * k], [x + 5 * k, y + 3 * k], [x + 5 * k, y - 4 * k], [x + 2.5 * k, y - 1 * k], [x, y - 6 * k], [x - 2.5 * k, y - 1 * k], [x - 5 * k, y - 4 * k]], ramp('#e8c040'));
      break;
    case 'bulb':
      cv.ellipse(x, y - 3 * k, 4 * k, 4.5 * k, look.a);
      cv.rect(x - 1, y - 5 * k, 2, 2, WHITE);
      break;
    case 'cap':
      cv.ellipse(x, y + 1 * k, hr * 1.15, hr * 0.6, look.a);
      if (!look.back) for (const dx of [-0.5, 0.35]) cv.ellipse(x + dx * hr, y - 0.5 * k, 1.6 * k, 1.2 * k, look.c, { noEdge: true, flat: true });
      break;
    case 'halo':
      cv.ellipse(x, y - 4 * k, 6 * k, 2 * k, ramp('#f8e070'));
      cv.ellipse(x, y - 4 * k, 3.5 * k, 0.8 * k, ramp('#fffbe0'), { noEdge: true, flat: true });
      break;
    default:
      break;
  }
}

// ---------------------------------------------------------------- queues

/** Queue partant de (x, y) vers le côté `side` (−1 gauche, 1 droite). */
export function tail(cv: Canvas, look: Look, x: number, y: number, side = 1): void {
  const kind = feat(look, 'tail');
  if (!kind) return;
  const k = look.k;
  const tx = x + side * 12 * k;
  switch (kind) {
    case 'thin':
      cv.line(x, y, tx, y - 8 * k, 2 * k, look.b);
      break;
    case 'curl':
      cv.line(x, y, tx, y - 4 * k, 2.4 * k, look.b);
      cv.ellipse(tx, y - 8 * k, 3.5 * k, 3.5 * k, look.b);
      cv.ellipse(tx, y - 8 * k, 1.4 * k, 1.4 * k, ramp(look.b.dark), { noEdge: true, flat: true });
      break;
    case 'bushy':
      cv.ellipse(x + side * 8 * k, y - 8 * k, 5.5 * k, 9 * k, look.b);
      cv.ellipse(x + side * 9 * k, y - 14 * k, 3 * k, 3 * k, look.c, { noEdge: true });
      break;
    case 'flame':
      cv.line(x, y, tx, y - 6 * k, 2.6 * k, look.b);
      cv.poly([[tx - 4 * k, y - 4 * k], [tx + 4 * k, y - 4 * k], [tx + 2 * k, y - 12 * k], [tx, y - 17 * k], [tx - 2 * k, y - 12 * k]], FLAME);
      cv.poly([[tx - 2 * k, y - 5 * k], [tx + 2 * k, y - 5 * k], [tx, y - 11 * k]], FLAME_CORE, { noEdge: true });
      break;
    case 'leaf':
      cv.line(x, y, tx, y - 6 * k, 2 * k, look.b);
      cv.ellipse(tx + side * 2 * k, y - 10 * k, 3.5 * k, 6 * k, LEAF);
      break;
    case 'bolt':
      cv.poly([[x, y], [x + side * 6 * k, y - 6 * k], [x + side * 3 * k, y - 7 * k], [x + side * 11 * k, y - 15 * k], [x + side * 8 * k, y - 8 * k], [x + side * 11 * k, y - 7 * k], [x + side * 4 * k, y + 1 * k]], look.a);
      break;
    case 'club':
      cv.line(x, y, tx, y - 4 * k, 3 * k, look.b);
      cv.ellipse(tx, y - 5 * k, 4.5 * k, 4 * k, look.a);
      break;
    case 'fin':
      cv.poly([[x, y - 2 * k], [tx, y - 10 * k], [tx - side * 2 * k, y], [tx, y + 6 * k]], look.a);
      break;
    case 'spike':
      cv.poly([[x, y - 3 * k], [x, y + 3 * k], [tx + side * 2 * k, y - 4 * k]], look.b);
      break;
    case 'stinger':
      cv.line(x, y, tx, y - 10 * k, 2.6 * k, look.b);
      cv.poly([[tx - 2 * k, y - 10 * k], [tx + 2 * k, y - 10 * k], [tx + side * 1 * k, y - 16 * k]], look.c);
      break;
    case 'ribbon':
      cv.line(x, y, x + side * 6 * k, y - 10 * k, 2 * k, look.a);
      cv.line(x + side * 6 * k, y - 10 * k, tx, y - 4 * k, 2 * k, look.a);
      break;
    case 'feather':
      for (const a of [-1, 0, 1]) cv.ellipse(x + side * (7 + a) * k, y - (6 - a * 4) * k, 6 * k, 2.2 * k, a === 0 ? look.a : look.b);
      break;
    case 'puff':
      cv.ellipse(x + side * 5 * k, y - 3 * k, 4 * k, 4 * k, look.c);
      break;
    default:
      break;
  }
}

// ---------------------------------------------------------------- ailes

/** Paire d'ailes centrée en x, accrochée en y (derrière le corps). */
export function wings(cv: Canvas, look: Look, x: number, y: number, span: number): void {
  const kind = feat(look, 'wings');
  if (!kind) return;
  const k = look.k;
  for (const s of [-1, 1]) {
    const tip = x + s * span * k;
    switch (kind) {
      case 'feather':
        cv.poly([[x + s * 3 * k, y - 2 * k], [tip, y - 10 * k], [tip - s * 1 * k, y - 4 * k], [tip - s * 2 * k, y + 2 * k], [x + s * 5 * k, y + 8 * k]], look.b);
        cv.poly([[tip - s * 2 * k, y - 4 * k], [tip - s * 1 * k, y - 8 * k], [tip - s * 5 * k, y + 2 * k]], look.a, { noEdge: true });
        break;
      case 'bat':
        cv.poly([[x + s * 3 * k, y - 4 * k], [tip, y - 9 * k], [tip - s * 2 * k, y + 2 * k], [tip - s * 5 * k, y - 1 * k], [tip - s * 8 * k, y + 5 * k], [x + s * 4 * k, y + 4 * k]], look.a);
        break;
      case 'insect':
        cv.ellipse(x + s * span * 0.55 * k, y - 6 * k, span * 0.55 * k, 7 * k, ramp(mix(look.a.base, [240, 248, 255], 0.55)));
        cv.ellipse(x + s * span * 0.45 * k, y + 5 * k, span * 0.4 * k, 4.5 * k, ramp(mix(look.a.base, [240, 248, 255], 0.4)));
        break;
      case 'moth':
        cv.ellipse(x + s * span * 0.55 * k, y - 5 * k, span * 0.6 * k, 9 * k, look.a);
        if (!look.back) cv.ellipse(x + s * span * 0.6 * k, y - 6 * k, 2.6 * k, 2.6 * k, look.c, { noEdge: true });
        cv.ellipse(x + s * span * 0.4 * k, y + 6 * k, span * 0.38 * k, 5 * k, look.b);
        break;
      case 'leaf':
        cv.ellipse(x + s * span * 0.55 * k, y - 2 * k, span * 0.55 * k, 4 * k, LEAF);
        break;
      case 'fin':
        cv.poly([[x + s * 2 * k, y - 3 * k], [tip, y + 2 * k], [x + s * 3 * k, y + 6 * k]], look.a);
        break;
      default:
        break;
    }
  }
}

// ---------------------------------------------------------------- dos

/** Décor porté sur le dos, dessiné derrière le corps (centre x, haut du corps y). */
export function backDecor(cv: Canvas, look: Look, x: number, y: number, w: number): void {
  const kind = feat(look, 'back');
  if (!kind) return;
  const k = look.k;
  switch (kind) {
    case 'bud':
      cv.ellipse(x, y - 2 * k, 6 * k, 6.5 * k, LEAF);
      cv.ellipse(x, y - 5 * k, 2.5 * k, 3 * k, ramp('#f0a0b8'), { noEdge: true });
      break;
    case 'bush':
      for (const dx of [-0.6, 0, 0.6]) cv.ellipse(x + dx * w, y - 3 * k - (dx === 0 ? 3 * k : 0), 6 * k, 5.5 * k, LEAF);
      for (const dx of [-0.4, 0.45]) cv.ellipse(x + dx * w, y - 5 * k, 1.6 * k, 1.6 * k, ramp('#f0d050'), { noEdge: true });
      break;
    case 'spikes':
      for (const dx of [-0.6, -0.2, 0.2, 0.6]) cv.poly([[x + dx * w - 3 * k, y + 3 * k], [x + dx * w + 3 * k, y + 3 * k], [x + dx * w * 1.2, y - 7 * k]], look.a);
      break;
    case 'shell':
      cv.ellipse(x, y + 4 * k, w * 1.05, w * 0.85, look.a);
      if (!look.back) break;
      for (const dx of [-0.4, 0, 0.4]) cv.ellipse(x + dx * w, y + 4 * k, 3 * k, 3 * k, ramp(look.a.dark), { noEdge: true });
      break;
    case 'sail':
      cv.poly([[x - w * 0.7, y + 4 * k], [x + w * 0.7, y + 4 * k], [x + w * 0.3, y - 9 * k], [x - w * 0.2, y - 6 * k]], look.a);
      break;
    case 'crystals':
      for (const dx of [-0.55, 0, 0.55]) cv.poly([[x + dx * w - 2.5 * k, y + 3 * k], [x + dx * w + 2.5 * k, y + 3 * k], [x + dx * w + 1 * k, y - (dx === 0 ? 10 : 6) * k], [x + dx * w - 1.5 * k, y - (dx === 0 ? 8 : 5) * k]], look.a);
      break;
    case 'flowers':
      for (const dx of [-0.6, 0, 0.6]) {
        cv.ellipse(x + dx * w, y - (dx === 0 ? 4 : 1) * k, 4 * k, 4 * k, look.a);
        cv.ellipse(x + dx * w, y - (dx === 0 ? 4 : 1) * k, 1.5 * k, 1.5 * k, ramp('#f8e070'), { noEdge: true });
      }
      break;
    case 'mane':
      cv.ellipse(x, y + 4 * k, w * 1.1, w * 0.75, look.a);
      break;
    case 'flame':
      cv.poly([[x - w * 0.8, y + 4 * k], [x + w * 0.8, y + 4 * k], [x + w * 0.5, y - 6 * k], [x + w * 0.1, y - 1 * k], [x - w * 0.2, y - 9 * k], [x - w * 0.5, y - 2 * k]], FLAME);
      cv.poly([[x - w * 0.4, y + 4 * k], [x + w * 0.4, y + 4 * k], [x, y - 4 * k]], FLAME_CORE, { noEdge: true });
      break;
    case 'bubbles':
      cv.ellipse(x - w * 0.6, y - 3 * k, 3 * k, 3 * k, ramp('#a8d8f8'));
      cv.ellipse(x + w * 0.5, y - 6 * k, 2.2 * k, 2.2 * k, ramp('#a8d8f8'));
      break;
    case 'cannons':
      for (const s of [-1, 1]) cv.line(x + s * w * 0.6, y + 4 * k, x + s * w * 0.95, y - 6 * k, 4.5 * k, ramp('#a08060'));
      break;
    case 'pearl':
      cv.ellipse(x, y + 5 * k, w * 1.1, w * 0.8, look.a);
      if (!look.back) break;
      cv.ellipse(x, y + 1 * k, 4 * k, 4 * k, ramp('#f0ecf8'));
      break;
    default:
      break;
  }
}

export { PINK, FLAME, FLAME_CORE, LEAF, WHITE, BLACK };
export type { Ramp };
