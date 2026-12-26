/**
 * Images des cartes : chaque carte est peinte entière (scripts/lib/art), puis découpée en tuiles de
 * 16 × 16. Les tuiles identiques d'un même biome sont mises en commun, et rangées dans
 * public/tilesets/<biome>.png après celles du catalogue.
 *
 * Une case animée (eau, lave, herbes…) devient une tuile à 4 images, écrite comme une animation Tiled.
 */
import { createHash } from 'node:crypto';
import type { WorldMapData } from '../../../src/core/world/map-model';
import type { TiledFrame } from '../../../src/core/world/tiled';
import { TILES } from '../../../src/core/world/tiles';
import type { BiomeTheme } from '../../../data-src/world/biomes';
import { Canvas, TILE } from '../art/canvas';
import { paintCatalogue } from '../art/catalogue';
import { paintMap } from '../art/map-painter';
import { FRAMES } from '../art/terrain';

export const TILESET_COLUMNS = 32;
/** Durée d'une image de l'animation, en millisecondes. */
export const FRAME_MS = 280;

export interface MapVisual {
  /** Numéros de tuile Tiled (0 : vide) du décor, sous les personnages. */
  decor: number[];
  /** Même chose pour les cimes, devant les personnages. */
  tops: number[];
}

export interface BiomeVisuals {
  png: Buffer;
  width: number;
  height: number;
  count: number;
  /** Tuile → images de son animation. */
  animations: Map<number, TiledFrame[]>;
  maps: Map<string, MapVisual>;
}

class TileSheet {
  readonly tiles: Uint32Array[] = [];
  readonly animations = new Map<number, TiledFrame[]>();
  private readonly known = new Map<string, number>();
  private readonly sequences = new Map<string, number>();

  add(tile: Uint32Array): number {
    this.tiles.push(tile);
    return this.tiles.length - 1;
  }

  private static key(tile: Uint32Array): string {
    return createHash('sha1').update(new Uint8Array(tile.buffer, tile.byteOffset, tile.byteLength)).digest('base64');
  }

  private single(tile: Uint32Array, key: string): number {
    let id = this.known.get(key);
    if (id === undefined) this.known.set(key, (id = this.add(tile)));
    return id;
  }

  /** Numéro de la tuile montrant ces images à la suite. */
  sequence(frames: readonly Uint32Array[]): number {
    const keys = frames.map((f) => TileSheet.key(f));
    if (keys.every((k) => k === keys[0])) return this.single(frames[0]!, keys[0]!);
    const all = keys.join('|');
    let id = this.sequences.get(all);
    if (id === undefined) {
      id = this.add(frames[0]!);
      this.sequences.set(all, id);
      this.animate(id, [id, ...frames.slice(1).map((f, i) => (keys[i + 1] === keys[0] ? id! : this.single(f, keys[i + 1]!)))]);
    }
    return id;
  }

  animate(id: number, tileIds: readonly number[]): void {
    this.animations.set(id, tileIds.map((tileid) => ({ tileid, duration: FRAME_MS })));
  }
}

function cell(source: Canvas, tx: number, ty: number): Uint32Array {
  const out = new Uint32Array(TILE * TILE);
  for (let y = 0; y < TILE; y++) out.set(source.data.subarray((ty * TILE + y) * source.width + tx * TILE, (ty * TILE + y) * source.width + (tx + 1) * TILE), y * TILE);
  return out;
}

const isEmpty = (tile: Uint32Array): boolean => tile.every((c) => c === 0);

export function compileBiome(theme: BiomeTheme, maps: readonly WorldMapData[]): BiomeVisuals {
  const sheet = new TileSheet();
  // Catalogue : sa place est fixe (les cartes désignent ces tuiles par leur rang).
  const catalogue = Array.from({ length: FRAMES }, (_, f) => paintCatalogue(theme, f).map((c) => c.data));
  for (const tile of catalogue[0]!) sheet.add(tile);
  TILES.forEach((_, id) => {
    const frames = catalogue.map((c) => c[id]!);
    if (frames.every((f) => f.every((c, i) => c === frames[0]![i]))) return;
    sheet.animate(id, [id, ...frames.slice(1).map((f) => sheet.sequence([f]))]);
  });

  const visuals = new Map<string, MapVisual>();
  for (const map of maps) {
    const painted = Array.from({ length: FRAMES }, (_, f) => paintMap(map, theme, f));
    const decor: number[] = [];
    const tops: number[] = [];
    for (let y = 0; y < map.height; y++) {
      for (let x = 0; x < map.width; x++) {
        decor.push(sheet.sequence(painted.map((p) => cell(p.below, x, y))) + 1);
        const above = painted.map((p) => cell(p.above, x, y));
        tops.push(above.every(isEmpty) ? 0 : sheet.sequence(above) + 1);
      }
    }
    visuals.set(map.id, { decor, tops });
  }

  const rows = Math.ceil(sheet.tiles.length / TILESET_COLUMNS);
  const image = new Canvas(TILESET_COLUMNS * TILE, rows * TILE);
  sheet.tiles.forEach((tile, id) => {
    const ox = (id % TILESET_COLUMNS) * TILE;
    const oy = Math.floor(id / TILESET_COLUMNS) * TILE;
    for (let y = 0; y < TILE; y++) image.data.set(tile.subarray(y * TILE, (y + 1) * TILE), (oy + y) * image.width + ox);
  });
  return { png: image.toImage().toPng(), width: image.width, height: image.height, count: sheet.tiles.length, animations: sheet.animations, maps: visuals };
}
