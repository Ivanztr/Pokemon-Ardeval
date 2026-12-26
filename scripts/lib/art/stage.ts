/**
 * Scène de dessin d'une carte : deux toiles, l'une sous les personnages (`below`), l'autre devant eux
 * (`above` : cimes des arbres, faîtes des toits, pointes des herbes).
 *
 * `raised(tx, ty)` donne la surface d'un objet posé sur la case (tx, ty) : ce qui dépasse sur la case du
 * dessus passe devant les personnages si l'on peut marcher sur cette case, sinon reste dans le décor.
 */
import { tileDefAt, type WorldMapData } from '../../../src/core/world/map-model';
import type { BiomeTheme } from '../../../data-src/world/biomes';
import { Canvas, TILE, hash, type Surface } from './canvas';
import { Grid, mutableCells, shownCells } from './grid';

export class Stage {
  readonly below: Canvas;
  readonly above: Canvas;
  private readonly solid: boolean[];
  private readonly keepClear: Set<number>;

  constructor(
    readonly map: WorldMapData,
    readonly grid: Grid,
    readonly theme: BiomeTheme,
    /** Image de l'animation (0 à 3). */
    readonly frame: number,
  ) {
    this.below = new Canvas(map.width * TILE, map.height * TILE);
    this.above = new Canvas(map.width * TILE, map.height * TILE);
    const mutable = mutableCells(map);
    this.solid = map.tiles.map((_, i) => {
      const behavior = tileDefAt(map, i % map.width, Math.floor(i / map.width))?.behavior;
      return (behavior === 'solid' || behavior === 'counter') && !mutable.has(i);
    });
    this.keepClear = new Set([...mutable, ...shownCells(map)]);
  }

  /** Vrai si un objet de la case (tx, ty) peut dépasser sur la case du dessus. */
  canRise(tx: number, ty: number): boolean {
    return ty > 0 && !this.keepClear.has((ty - 1) * this.map.width + tx);
  }

  isSolid(tx: number, ty: number): boolean {
    return !this.grid.inside(tx, ty) || this.solid[ty * this.map.width + tx]!;
  }

  raised(_tx: number, ty: number): Surface {
    const limit = ty * TILE;
    return {
      px: (x, y, color) => {
        if (y >= limit || this.isSolid(Math.floor(x / TILE), Math.floor(y / TILE))) this.below.px(x, y, color);
        else this.above.px(x, y, color);
      },
    };
  }

  /** Ombre ovale posée au sol. */
  shadow(cx: number, cy: number, rx: number, ry: number): void {
    for (let y = -ry; y <= ry; y++) for (let x = -rx; x <= rx; x++) if ((x / rx) ** 2 + (y / ry) ** 2 <= 1) this.below.shade(cx + x, cy + y);
  }

  /** Variante d'une case : 0 à n − 1. */
  variant(tx: number, ty: number, n: number, seed: number): number {
    return Math.floor(hash(tx, ty, seed) * n);
  }
}
