/** Charge les cartes générées (public/maps) pour les outils hors du navigateur. */
import { readFileSync } from 'node:fs';
import { WORLD } from '../../../src/data';
import { parseTiledMap, type WorldMapData } from '../../../src/core/world/map-model';
import type { TiledMap } from '../../../src/core/world/tiled';

export function loadMaps(root: string): Map<string, WorldMapData> {
  return new Map(
    WORLD.maps.map((m) => [m.id, parseTiledMap(m.id, JSON.parse(readFileSync(`${root}/public/maps/${m.id}.json`, 'utf8')) as TiledMap)]),
  );
}
