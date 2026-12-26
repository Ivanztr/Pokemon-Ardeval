/** Assemble les décors de combat (public/sprites/battle/<biome>.png) : plans, surface d'eau et socles. */
import { PAL } from '../../../../data-src/palette';
import { BIOMES, type Ramp } from '../../../../data-src/world/biomes';
import { BACKDROP, BACKDROP_IMAGE_HEIGHT, planeRect, platformRect, type PlatformSide } from '../../../../src/ui/battle/backdrop-layout';
import { Canvas } from '../canvas';
import type { Scene } from './brush';
import { waterfield } from './grounds';
import { paintPlatform, type PlatformStyle } from './platforms';
import { HORIZON, RECIPES } from './recipes';

const { ink: K, grass: H, leaf: F, earth: E, sand: S, ochre: O, stone: T, water: W, red: R, fire: Y, violet: V, skin: C } = PAL;

const grassy = (top: Ramp, trim: Ramp): PlatformStyle => ({ top, rim: [E[1], E[2]], thick: 3, edge: 'tufts', trim, mark: 'grain' });
const slab = (top: Ramp, rim: Ramp, trim: Ramp = Y, edge: PlatformStyle['edge'] = 'plain'): PlatformStyle => ({ top, rim, thick: 4, edge, trim, mark: 'slabs' });

/** Socle de chaque biome. */
export const PLATFORMS: Record<string, PlatformStyle> = {
  prairie: grassy([E[3], E[4], E[5]], [H[1], H[2], H[4]]),
  hills: grassy([E[2], E[3], E[4]], [H[2], H[3], H[5]]),
  flowers: grassy([E[3], E[4], E[5]], [H[2], H[3], C[4]]),
  plateau: slab([T[2], T[3], T[4]], [T[0], T[1]]),
  cliffs: grassy([T[2], T[3], T[4]], [F[2], F[3], H[4]]),
  clouds: slab([K[4], K[6], K[7]], [V[1], K[4]], [Y[1], Y[2], Y[3]], 'ring'),
  forest: grassy([E[2], E[3], E[4]], [F[1], H[1], H[3]]),
  jungle: grassy([E[3], E[4], E[5]], [H[0], H[1], H[3]]),
  conifer: grassy([E[2], E[3], E[4]], [F[1], F[2], F[4]]),
  marsh: grassy([E[1], E[2], E[3]], [F[1], F[2], F[4]]),
  beach: { top: [S[0], S[1], S[2]], rim: [E[2], S[0]], thick: 3, edge: 'plain', trim: S, mark: 'ripples' },
  sea: { top: [S[1], S[2], S[3]], rim: [S[0], S[1]], thick: 2, edge: 'foam', trim: [W[2], W[3], W[4]], mark: 'grain' },
  lake: grassy([S[0], S[1], S[2]], [H[1], H[2], H[4]]),
  desert: { top: [E[3], S[0], S[1]], rim: [O[1], O[2]], thick: 3, edge: 'plain', trim: S, mark: 'ripples' },
  canyon: slab([O[2], O[4], S[2]], [O[0], O[1]]),
  ruins: slab([E[3], S[1], S[2]], [E[0], E[1]], [E[2], Y[1], Y[2]], 'ring'),
  volcano: { top: [E[0], E[1], E[2]], rim: [K[0], E[0]], thick: 5, edge: 'glow', trim: [R[1], Y[1], Y[2]], mark: 'grain' },
  ashcoast: slab([K[1], K[2], K[3]], [K[0], K[1]]),
  snow: { top: [T[3], K[6], K[7]], rim: [T[1], T[2]], thick: 4, edge: 'snow', trim: [T[2], T[4], K[7]], mark: 'grain' },
  tundra: grassy([E[3], E[4], E[5]], [F[2], F[3], S[3]]),
  aurora: { top: [T[2], T[4], K[7]], rim: [T[0], T[1]], thick: 4, edge: 'snow', trim: [T[1], T[3], T[4]], mark: 'grain' },
  storm: slab([T[1], T[3], T[4]], [K[0], K[1]]),
  city: { top: [K[2], K[3], K[4]], rim: [K[0], T[1]], thick: 4, edge: 'ring', trim: [Y[0], Y[2], Y[3]], mark: 'grid' },
  cave: { top: [E[2], E[3], E[4]], rim: [E[0], E[1]], thick: 4, edge: 'plain', trim: E, mark: 'grain' },
  crystal: slab([K[2], K[3], K[4]], [V[0], V[1]], [V[2], V[3], W[5]], 'ring'),
  forbidden: { top: [K[1], V[1], V[2]], rim: [K[0], V[0]], thick: 5, edge: 'glow', trim: [V[1], V[3], C[4]], mark: 'grain' },
  tower: slab([K[2], K[3], K[4]], [K[0], K[1]]),
  sanctuary: { top: [V[3], K[6], K[7]], rim: [V[1], V[2]], thick: 4, edge: 'ring', trim: [Y[0], Y[1], Y[2]], mark: 'rings' },
  interior: { top: [R[1], R[2], R[3]], rim: [E[1], E[2]], thick: 2, edge: 'fringe', trim: [Y[0], Y[2], Y[3]], mark: 'rings' },
  lab: { top: [T[2], T[3], T[4]], rim: [T[0], T[1]], thick: 4, edge: 'ring', trim: [W[1], W[3], W[4]], mark: 'grid' },
};

/** Sur l'eau : un banc de la matière du biome, cerné d'écume. */
function floating(style: PlatformStyle, water: Ramp): PlatformStyle {
  return { ...style, edge: 'foam', trim: [water[2]!, water[3]!, water[4]!], thick: 2 };
}

export function paintBackdrop(biome: string): Canvas {
  const th = BIOMES[biome];
  const recipe = RECIPES[biome];
  const style = PLATFORMS[biome];
  if (!th || !recipe || !style) throw new Error(`Décor de combat absent pour le biome « ${biome} »`);
  const plane = () => new Canvas(BACKDROP.width, BACKDROP.height);
  const scene: Scene = { sky: plane(), clouds: plane(), far: plane(), ground: plane(), water: plane(), th };
  recipe(scene);
  waterfield(scene.water, HORIZON - 1, th.water, 7);

  const sheet = new Canvas(BACKDROP.width, BACKDROP_IMAGE_HEIGHT);
  for (const name of BACKDROP.planes) sheet.blit(scene[name], 0, planeRect(name).y);
  for (const side of ['player', 'foe'] as const satisfies readonly PlatformSide[]) {
    for (const water of [false, true]) {
      const r = platformRect(side, water);
      paintPlatform(sheet, r.x, r.y, r.w, r.h, water ? floating(style, th.water) : style, side === 'foe' ? 4 : 9);
    }
  }
  return sheet;
}

/** Aperçu à plat, comme à l'écran (240 × 116). */
export function flattenBackdrop(sheet: Canvas, water = false): Canvas {
  const out = new Canvas(240, BACKDROP.height);
  const copy = (sx: number, sy: number, w: number, h: number, dx: number, dy: number) => {
    for (let y = 0; y < h; y++) {
      for (let x = 0; x < w; x++) {
        const c = sheet.get(sx + x, sy + y);
        const [px, py] = [dx + x, dy + y];
        if ((c & 0xff) !== 0 && px >= 0 && py >= 0 && px < out.width && py < out.height) out.data[py * out.width + px] = c;
      }
    }
  };
  for (const name of BACKDROP.planes) if (name === 'water' ? water : name !== 'ground' || !water) copy(BACKDROP.margin, planeRect(name).y, 240, BACKDROP.height, 0, 0);
  for (const side of ['foe', 'player'] as const) {
    const r = platformRect(side, water);
    const p = BACKDROP.platforms[side];
    copy(r.x, r.y, r.w, r.h, p.x - r.w / 2, p.y - r.h / 2);
  }
  return out;
}
