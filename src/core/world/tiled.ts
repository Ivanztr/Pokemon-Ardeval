/**
 * Format Tiled JSON (sous-ensemble utilisé par Ardéval), version 1.10.
 * Les cartes de public/maps/ sont écrites dans ce format par scripts/build-data.ts :
 * elles s'ouvrent dans l'éditeur Tiled (calques de tuiles « sol », la logique, puis « decor » et
 * « cimes », les images ; calque d'objets « objets » ; jeu de tuiles intégré qui pointe vers
 * public/tilesets/<biome>.png).
 */
export interface TiledProperty {
  name: string;
  type: 'string' | 'int' | 'bool' | 'float';
  value: string | number | boolean;
}

export interface TiledTileLayer {
  id: number;
  name: string;
  type: 'tilelayer';
  width: number;
  height: number;
  x: 0;
  y: 0;
  opacity: 1;
  visible: true;
  data: number[];
}

export interface TiledObject {
  id: number;
  name: string;
  type: string;
  x: number;
  y: number;
  width: number;
  height: number;
  rotation: 0;
  visible: true;
  properties?: TiledProperty[];
}

export interface TiledObjectLayer {
  id: number;
  name: string;
  type: 'objectgroup';
  draworder: 'topdown';
  x: 0;
  y: 0;
  opacity: 1;
  visible: true;
  objects: TiledObject[];
}

export interface TiledFrame {
  tileid: number;
  /** En millisecondes. */
  duration: number;
}

export interface TiledTilesetTile {
  id: number;
  /** Tuile du catalogue : nom et propriétés. */
  type?: string;
  properties?: TiledProperty[];
  /** Tuile animée (eau, lave, herbes…). */
  animation?: TiledFrame[];
}

export interface TiledTileset {
  firstgid: number;
  name: string;
  image: string;
  imagewidth: number;
  imageheight: number;
  tilewidth: number;
  tileheight: number;
  tilecount: number;
  columns: number;
  margin: 0;
  spacing: 0;
  tiles: TiledTilesetTile[];
}

export interface TiledMap {
  type: 'map';
  version: string;
  tiledversion: string;
  orientation: 'orthogonal';
  renderorder: 'right-down';
  infinite: false;
  width: number;
  height: number;
  tilewidth: number;
  tileheight: number;
  nextlayerid: number;
  nextobjectid: number;
  properties: TiledProperty[];
  layers: Array<TiledTileLayer | TiledObjectLayer>;
  tilesets: TiledTileset[];
}

/** Calque logique : une tuile du catalogue par case. Le décor peint le recouvre. */
export const GROUND_LAYER = 'sol';
/** Décor peint, sous les personnages. */
export const DECOR_LAYER = 'decor';
export const OBJECT_LAYER = 'objets';
/** Cimes et faîtes, devant les personnages. */
export const TOPS_LAYER = 'cimes';

export function propertyValue(props: readonly TiledProperty[] | undefined, name: string): string | number | boolean | undefined {
  return props?.find((p) => p.name === name)?.value;
}

export function stringProperty(props: readonly TiledProperty[] | undefined, name: string): string | null {
  const value = propertyValue(props, name);
  return typeof value === 'string' && value !== '' ? value : null;
}
