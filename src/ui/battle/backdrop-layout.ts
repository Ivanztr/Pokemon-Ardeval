/**
 * Découpage des images de décor de combat (public/sprites/battle/<biome>.png), partagé par le script
 * qui les peint (scripts/lib/art/battle) et par l'écran de combat.
 *
 * Une image empile cinq plans de même taille, puis deux rangées de socles (à terre, sur l'eau) :
 *   ciel · nuages (qui dérivent) · lointain · sol · eau (à la place du sol quand on combat en surf).
 * Les plans débordent de `margin` pixels de chaque côté : ils glissent à l'ouverture du combat,
 * les plus proches plus vite que les plus lointains.
 */
export const BACKDROP = {
  width: 304,
  height: 116,
  margin: 32,
  planes: ['sky', 'clouds', 'far', 'ground', 'water'],
  /** Taille des socles, et leur centre à l'écran. */
  platforms: {
    player: { width: 124, height: 30, x: 62, y: 112 },
    foe: { width: 100, height: 26, x: 180, y: 65 },
  },
} as const;

export type BackdropPlane = (typeof BACKDROP.planes)[number];
export type PlatformSide = keyof typeof BACKDROP.platforms;

export interface Rect {
  x: number;
  y: number;
  w: number;
  h: number;
}

const ROW = BACKDROP.platforms.player.height;
const PLATFORMS_Y = BACKDROP.height * BACKDROP.planes.length;

export const BACKDROP_IMAGE_HEIGHT = PLATFORMS_Y + ROW * 2;

/** Cadre d'un plan dans l'image. */
export function planeRect(plane: BackdropPlane): Rect {
  return { x: 0, y: BACKDROP.planes.indexOf(plane) * BACKDROP.height, w: BACKDROP.width, h: BACKDROP.height };
}

/** Cadre d'un socle dans l'image (`water` : socle posé sur l'eau). */
export function platformRect(side: PlatformSide, water: boolean): Rect {
  const { width: w, height: h } = BACKDROP.platforms[side];
  return { x: side === 'player' ? 0 : BACKDROP.platforms.player.width, y: PLATFORMS_Y + (water ? ROW : 0), w, h };
}
