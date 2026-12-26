/**
 * Planche des effets de combat (public/sprites/battle-fx.png), peinte par scripts/lib/art/battle/fx-sheet.ts.
 * Une ligne par dessin, une case par image. Les dessins `tint` sont en gris et prennent la couleur qu'on
 * leur donne (celle du type de l'attaque, par exemple) ; les autres ont déjà leurs couleurs.
 */
interface FxSprite {
  w: number;
  h: number;
  frames: number;
  tint?: true;
}

export const FX_SPRITES = {
  // Teintés à la volée.
  impact: { w: 32, h: 32, frames: 4, tint: true },
  puff: { w: 20, h: 20, frames: 4, tint: true },
  slash: { w: 36, h: 36, frames: 4, tint: true },
  claw: { w: 36, h: 36, frames: 4, tint: true },
  fangs: { w: 34, h: 15, frames: 1, tint: true },
  crescent: { w: 14, h: 24, frames: 2, tint: true },
  orb: { w: 18, h: 18, frames: 2, tint: true },
  glint: { w: 11, h: 11, frames: 3, tint: true },
  spark: { w: 14, h: 14, frames: 3, tint: true },
  shard: { w: 9, h: 16, frames: 2, tint: true },
  arrow: { w: 9, h: 11, frames: 1, tint: true },
  plus: { w: 9, h: 9, frames: 1, tint: true },
  star: { w: 11, h: 11, frames: 2, tint: true },
  note: { w: 11, h: 13, frames: 2, tint: true },
  // Dessinés en couleurs.
  flame: { w: 14, h: 18, frames: 4 },
  flameDragon: { w: 14, h: 18, frames: 4 },
  flameGhost: { w: 14, h: 18, frames: 4 },
  drop: { w: 7, h: 9, frames: 2 },
  splash: { w: 32, h: 22, frames: 4 },
  bubble: { w: 11, h: 11, frames: 3 },
  leaf: { w: 11, h: 9, frames: 4 },
  bolt: { w: 22, h: 24, frames: 3 },
  icicle: { w: 9, h: 18, frames: 1 },
  crystal: { w: 22, h: 26, frames: 3 },
  flake: { w: 11, h: 11, frames: 2 },
  fist: { w: 19, h: 17, frames: 1 },
  sludge: { w: 15, h: 13, frames: 3 },
  splat: { w: 30, h: 16, frames: 2 },
  clod: { w: 11, h: 10, frames: 2 },
  spike: { w: 18, h: 28, frames: 3 },
  rock: { w: 19, h: 17, frames: 2 },
  pebble: { w: 6, h: 5, frames: 2 },
  feather: { w: 15, h: 9, frames: 3 },
  bug: { w: 9, h: 8, frames: 2 },
  web: { w: 34, h: 34, frames: 1 },
  ghost: { w: 28, h: 28, frames: 2 },
  gear: { w: 19, h: 19, frames: 2 },
  plate: { w: 15, h: 15, frames: 1 },
  eye: { w: 28, h: 16, frames: 3 },
  heart: { w: 11, h: 10, frames: 2 },
  coin: { w: 8, h: 8, frames: 4 },
  zed: { w: 7, h: 7, frames: 1 },
  /** Sphère d'Ardéval : fermée, penchée à gauche, penchée à droite, ouverte, scellée. */
  ball: { w: 15, h: 15, frames: 5 },
} as const satisfies Record<string, FxSprite>;

export type FxName = keyof typeof FX_SPRITES;
export const FX_NAMES = Object.keys(FX_SPRITES) as FxName[];

export const FX_TEXTURE = 'battle-fx';

interface Cell {
  x: number;
  y: number;
  w: number;
  h: number;
}

/** Place de chaque dessin : les lignes se suivent dans l'ordre du catalogue. */
const TOPS = new Map<FxName, number>();
let bottom = 0;
let right = 0;
for (const name of FX_NAMES) {
  const s = FX_SPRITES[name];
  TOPS.set(name, bottom);
  bottom += s.h;
  right = Math.max(right, s.w * s.frames);
}
export const FX_SHEET = { width: right, height: bottom } as const;

export function fxCell(name: FxName, frame: number): Cell {
  const s = FX_SPRITES[name];
  return { x: frame * s.w, y: TOPS.get(name)!, w: s.w, h: s.h };
}
