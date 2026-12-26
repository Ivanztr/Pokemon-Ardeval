/** Effets sur une seule créature : lueur du lanceur, hausses et baisses, soins, problèmes de statut. */
import type { MajorStatus, TypeId } from '../../../data/schema';
import type { FxPaint } from './paint';
import { clamp01, easeIn, gush, lerp, noise, orbit, ring, risingLines, type Spot } from './shapes';

/** Couleurs d'un type pour les lueurs : ton franc, ton clair (palette commune). */
export const TYPE_TONES: Record<TypeId, readonly [number, number]> = {
  normal: [0xe0bc78, 0xfcf2d0],
  fire: [0xec7a30, 0xfce87c],
  water: [0x3482ca, 0x8cdaec],
  grass: [0x6ab658, 0xd2ea90],
  electric: [0xf8b242, 0xfce87c],
  ice: [0x8cdaec, 0xd0f4f4],
  fighting: [0xde4c46, 0xf4846a],
  poison: [0x7e52b6, 0xae84de],
  ground: [0xd4a874, 0xf4dca2],
  flying: [0x4eb2e2, 0xccd8e0],
  psychic: [0xee86a6, 0xfcc6ce],
  bug: [0x9ad068, 0xd2ea90],
  rock: [0xc0925a, 0xe0bc78],
  ghost: [0x523484, 0xae84de],
  dragon: [0x523484, 0x4eb2e2],
  dark: [0x4a4a6a, 0x9aa0b8],
  steel: [0x9aa0b8, 0xe4eaee],
  fairy: [0xee86a6, 0xfcc6ce],
};

/** Une attaque à distance se prépare : la lumière afflue vers le lanceur. */
export function drawCast(p: FxPaint, t: number, at: Spot, type: TypeId): void {
  const [tone, light] = TYPE_TONES[type];
  for (let i = 0; i < 12; i++) {
    const u = clamp01(t * 1.5 - noise(i, 21) * 0.5);
    if (u <= 0 || u >= 1) continue;
    const a = noise(i, 22) * Math.PI * 2;
    const r = 36 * (1 - easeIn(u));
    p.sprite('glint', i + t * 8, at.x + Math.cos(a) * r, at.y + Math.sin(a) * r * 0.85, { tint: i % 2 ? tone : light, alpha: u });
  }
  ring(p, at.x, at.y + 22, 10 + t * 20, 3 + t * 5, light, 1 - t);
}

/** Flèches qui montent (hausse) ou descendent (baisse). */
export function drawStat(p: FxPaint, t: number, at: Spot, up: boolean): void {
  const tone = up ? 0x4eb2e2 : 0xde4c46;
  const light = up ? 0xd0f4f4 : 0xfcc6ce;
  if (up) risingLines(p, t, at, tone, light, 10, 24);
  for (let i = 0; i < 6; i++) {
    const u = clamp01(t * 1.6 - i * 0.1);
    if (u <= 0 || u >= 1) continue;
    const y = up ? lerp(24, -26, u) : lerp(-26, 22, u);
    p.sprite('arrow', 0, at.x + [-22, 14, -6, 24, -14, 5][i]!, at.y + y, { tint: i % 2 ? light : tone, flipY: !up, alpha: Math.sin(Math.PI * u) });
  }
}

export function drawHeal(p: FxPaint, t: number, at: Spot): void {
  ring(p, at.x, at.y + 22 - t * 44, 26, 7, 0xd2ea90, Math.sin(Math.PI * t), 1);
  for (let i = 0; i < 7; i++) {
    const u = clamp01(t * 1.6 - i * 0.09);
    if (u <= 0 || u >= 1) continue;
    p.sprite(i % 3 === 2 ? 'glint' : 'plus', i + t * 8, at.x + (noise(i, 31) - 0.5) * 50, at.y + 22 - u * 44, { tint: i % 2 ? 0x9ad068 : 0xd2ea90, alpha: Math.sin(Math.PI * u) });
  }
}

/** Problème de statut qui s'installe ; null : confusion ou graine parasite. */
export function drawStatus(p: FxPaint, t: number, at: Spot, status: MajorStatus | null): void {
  const fade = Math.min(1, t * 5, (1 - t) * 5);
  const rise = (i: number, speed = 1.4) => (t * speed + i * 0.17) % 1;
  switch (status) {
    case 'brn':
      for (let i = 0; i < 6; i++) p.sprite('flame', i + t * 16, at.x - 23 + i * 9, at.y + 14 - (i % 2) * 7, { alpha: fade });
      return;
    case 'par':
      for (let i = 0; i < 6; i++) p.sprite('spark', Math.floor(t * 18) + i, at.x + (noise(i, Math.floor(t * 10)) - 0.5) * 54, at.y + (noise(i, 40 + Math.floor(t * 10)) - 0.5) * 44, { tint: 0xfce87c, alpha: fade });
      return;
    case 'frz':
      for (const [i, dx] of [-19, 0, 19].entries()) p.sprite('crystal', Math.min(2, t * 6), at.x + dx, at.y + 12, { alpha: fade, flipX: i === 2 });
      return;
    case 'slp':
      for (let i = 0; i < 3; i++) p.sprite('zed', 0, at.x + 10 + i * 9 + Math.sin(rise(i) * 6) * 2, at.y - 8 - rise(i) * 24, { alpha: Math.sin(Math.PI * rise(i)) * fade });
      return;
    case null:
      orbit(p, 'star', t, near(at, -22), { n: 4, rx: 20, ry: 6, turns: 1.4, spin: 6, tint: 0xfce87c });
      return;
    default:
      for (let i = 0; i < 7; i++) p.sprite('bubble', rise(i) > 0.85 ? 2 : rise(i) > 0.4 ? 1 : 0, at.x + (noise(i, 51) - 0.5) * 48, at.y + 18 - rise(i) * 38, { alpha: fade });
      return;
  }
}

const near = (s: Spot, dy: number): Spot => ({ x: s.x, y: s.y + dy });

/** Bouffée de poussière et éclats, pour un atterrissage. */
export function drawBurst(p: FxPaint, t: number, at: Spot, tint: number, reach = 30): void {
  gush(p, 'glint', t, at, { n: 10, reach, tint, spin: 5 });
  ring(p, at.x, at.y, t * reach, t * reach * 0.8, tint, 1 - t, 2);
}
