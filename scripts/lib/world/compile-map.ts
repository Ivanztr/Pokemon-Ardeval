/**
 * Compilation des cartes ASCII (data-src/world/maps) en modèles de carte et en JSON Tiled.
 *
 * 1. `parseMapSource` lit le dessin et la légende (erreurs : lignes inégales, caractère inconnu,
 *    marqueur sans légende, légende inutilisée, identifiants en double).
 * 2. `resolveConnections` calcule les décalages entre cartes voisines en alignant les ouvertures.
 * 3. `toTiled` écrit le JSON Tiled : « sol » (la logique), « decor » et « cimes » (les images, voir
 *    visuals.ts), « objets », et le jeu de tuiles intégré.
 */
import { TILES, BOULDER_CHAR, isMarkerChar, tileIndexOfChar } from '../../../src/core/world/tiles';
import { OPPOSITE, type Dir } from '../../../src/core/world/geometry';
import { behaviorAt, type MapObject, type Overlay, type WorldMapData } from '../../../src/core/world/map-model';
import type { Point } from '../../../src/core/world/geometry';
import { DECOR_LAYER, GROUND_LAYER, OBJECT_LAYER, TOPS_LAYER, type TiledMap, type TiledObject, type TiledProperty, type TiledTileLayer, type TiledTilesetTile } from '../../../src/core/world/tiled';
import type { WorldMapIndexEntry } from '../../../src/data/schema';
import type { MapSrc, ObjectSrc } from '../../../data-src/world/define';
import { TILE } from '../art/canvas';
import { TILESET_COLUMNS, type BiomeVisuals } from './visuals';

export const CENTRE_MAP = 'centre-de-soins';

export interface CompiledMap {
  src: MapSrc;
  model: WorldMapData;
}

function defaultId(object: ObjectSrc, char: string): string {
  return 'id' in object && object.id ? object.id : `${object.type}-${char}`;
}

/**
 * Tuile sous un personnage ou un objet, dans un intérieur : sans tuile précisée (« , », l'herbe ou le
 * sol du biome), il se tient sur le même sol que les cases voisines.
 */
function indoorTile(rows: readonly string[], x: number, y: number, tile: string): string {
  if (tile !== ',') return tile;
  const around = [rows[y]?.[x - 1], rows[y]?.[x + 1], rows[y - 1]?.[x], rows[y + 1]?.[x]].filter((c) => c === ',' || c === '_' || c === '-' || c === '.' || c === ':');
  return around.includes(',') ? ',' : (around[0] ?? ',');
}

/** Lit une carte source. Les erreurs sont ajoutées à `errors` (préfixées par l'id de la carte). */
export function parseMapSource(src: MapSrc, errors: string[]): CompiledMap {
  const err = (msg: string) => errors.push(`Carte ${src.id} : ${msg}`);
  const height = src.rows.length;
  const width = src.rows[0]?.length ?? 0;
  if (height === 0 || width === 0) err('dessin vide');
  const tiles: number[] = [];
  const objects: MapObject[] = [];
  const usedMarkers = new Set<string>();
  const groundIndex = tileIndexOfChar(',') ?? 0;

  src.rows.forEach((row, y) => {
    if ([...row].length !== width) err(`ligne ${y} de longueur ${[...row].length} (attendu ${width})`);
    [...row].forEach((char, x) => {
      const tileIndex = tileIndexOfChar(char);
      if (tileIndex !== undefined) {
        tiles.push(tileIndex);
        return;
      }
      if (char === BOULDER_CHAR) {
        tiles.push(groundIndex);
        objects.push({ type: 'boulder', id: `boulder-${x}-${y}`, x, y, showIf: null });
        return;
      }
      if (!isMarkerChar(char)) {
        err(`caractère inconnu « ${char} » en (${x}, ${y})`);
        tiles.push(groundIndex);
        return;
      }
      const marker = src.legend?.[char];
      if (!marker) {
        err(`marqueur « ${char} » en (${x}, ${y}) absent de la légende`);
        tiles.push(groundIndex);
        return;
      }
      if (usedMarkers.has(char)) err(`marqueur « ${char} » utilisé deux fois`);
      usedMarkers.add(char);
      const under = tileIndexOfChar(src.kind === 'interior' ? indoorTile(src.rows, x, y, marker.tile) : marker.tile);
      if (under === undefined) err(`marqueur « ${char} » : tuile « ${marker.tile} » inconnue`);
      tiles.push(under ?? groundIndex);
      for (const object of [marker.object, ...(marker.also ?? [])]) {
        const showIf = 'showIf' in object && object.showIf ? object.showIf : null;
        if (marker.also && !showIf && object.type !== 'blocker') err(`marqueur « ${char} » : plusieurs objets sur la case, il leur faut un showIf`);
        objects.push({ ...object, id: defaultId(object, char), x, y, showIf } as MapObject);
      }
    });
  });

  for (const char of Object.keys(src.legend ?? {})) {
    if (!usedMarkers.has(char)) err(`marqueur « ${char} » de la légende absent du dessin`);
  }
  const ids = new Set<string>();
  for (const o of objects) {
    if (ids.has(o.id)) err(`identifiant d'objet en double : ${o.id}`);
    ids.add(o.id);
  }

  const model: WorldMapData = {
    id: src.id,
    name: src.name,
    biome: src.biome,
    kind: src.kind,
    width,
    height,
    tiles,
    objects,
    connections: {},
    encounters: src.encounters ?? null,
    weather: src.weather ?? null,
    effects: src.effects ?? [],
    calmIf: src.calmIf ?? null,
    city: null,
    generic: src.generic ?? false,
    refuge: src.refuge ?? false,
    overlays: parseOverlays(src, width, height, err),
  };
  if (src.city) {
    const centreDoor = objects.find((o) => o.type === 'warp' && o.to === CENTRE_MAP);
    model.city = { shop: src.city.shop, fly: src.city.fly ?? (centreDoor ? { x: centreDoor.x, y: centreDoor.y + 1 } : null) };
    if (!centreDoor && src.city.shop !== null) err('ville sans porte de Centre de Soins');
    if (!model.city.fly) err("ville sans case d'arrivée d'Envol");
  }
  return { src, model };
}

/**
 * Tuiles conditionnelles : chaque calque a la taille de la carte ; une espace laisse la case
 * telle quelle, tout autre caractère est la tuile posée quand la condition est vraie.
 */
function parseOverlays(src: MapSrc, width: number, height: number, err: (msg: string) => void): Overlay[] {
  const out: Overlay[] = [];
  (src.overlays ?? []).forEach((layer, n) => {
    if (layer.rows.length !== height) err(`calque conditionnel ${n} : ${layer.rows.length} lignes (attendu ${height})`);
    const byKind = new Map<string, Point[]>();
    layer.rows.forEach((row, y) => {
      const chars = [...row];
      if (chars.length !== width) err(`calque conditionnel ${n}, ligne ${y} de longueur ${chars.length} (attendu ${width})`);
      chars.forEach((char, x) => {
        if (char === ' ') return;
        const index = tileIndexOfChar(char);
        if (index === undefined) {
          err(`calque conditionnel ${n} : tuile « ${char} » inconnue en (${x}, ${y})`);
          return;
        }
        const kind = TILES[index]!.kind;
        byKind.set(kind, [...(byKind.get(kind) ?? []), { x, y }]);
      });
    });
    if (byKind.size === 0) err(`calque conditionnel ${n} vide`);
    for (const [tile, cells] of byKind) out.push({ if: layer.if, tile, cells });
  });
  return out;
}

// --- Liaisons ------------------------------------------------------------------------------

/** Cases du bord `dir` (dans l'ordre), et si on peut les franchir. */
function edgeCells(model: WorldMapData, dir: Dir): boolean[] {
  const cells: boolean[] = [];
  const along = dir === 'up' || dir === 'down' ? model.width : model.height;
  for (let i = 0; i < along; i++) {
    const x = dir === 'left' ? 0 : dir === 'right' ? model.width - 1 : i;
    const y = dir === 'up' ? 0 : dir === 'down' ? model.height - 1 : i;
    const b = behaviorAt(model, x, y);
    cells.push(b !== null && b !== 'solid' && b !== 'counter' && b !== 'cut' && b !== 'ledgeDown' && b !== 'ledgeLeft' && b !== 'ledgeRight');
  }
  return cells;
}

function runs(cells: boolean[]): Array<{ start: number; length: number }> {
  const out: Array<{ start: number; length: number }> = [];
  let start = -1;
  cells.forEach((open, i) => {
    if (open && start < 0) start = i;
    if (!open && start >= 0) {
      out.push({ start, length: i - start });
      start = -1;
    }
  });
  if (start >= 0) out.push({ start, length: cells.length - start });
  return out;
}

/** Calcule et vérifie les liaisons de toutes les cartes. */
export function resolveConnections(maps: Map<string, CompiledMap>, errors: string[]): void {
  for (const { src, model } of maps.values()) {
    for (const side of Object.keys(src.connections ?? {}) as Dir[]) {
      const conn = src.connections?.[side];
      if (conn === undefined) continue;
      const targetId = typeof conn === 'string' ? conn : conn.map;
      const target = maps.get(targetId);
      const err = (msg: string) => errors.push(`Carte ${src.id}, bord ${side} → ${targetId} : ${msg}`);
      if (!target) {
        err('carte voisine inconnue');
        continue;
      }
      const back = target.src.connections?.[OPPOSITE[side]];
      const backId = back === undefined ? null : typeof back === 'string' ? back : back.map;
      if (backId !== src.id) err(`la carte voisine ne revient pas ici par son bord ${OPPOSITE[side]}`);
      const mine = edgeCells(model, side);
      const theirs = edgeCells(target.model, OPPOSITE[side]);
      let offset: number;
      if (typeof conn !== 'string') {
        offset = conn.offset;
      } else {
        const a = runs(mine);
        const b = runs(theirs);
        if (a.length !== 1 || b.length !== 1) {
          err(`décalage à préciser (ouvertures : ${a.length} ici, ${b.length} en face)`);
          continue;
        }
        if (a[0]!.length !== b[0]!.length) err(`ouvertures de tailles différentes (${a[0]!.length} ici, ${b[0]!.length} en face)`);
        offset = b[0]!.start - a[0]!.start;
      }
      mine.forEach((open, i) => {
        if (open && !theirs[i + offset]) err(`la case ${i} du bord arrive sur un obstacle en face (décalage ${offset})`);
      });
      model.connections[side] = { map: targetId, offset };
    }
  }
}

// --- JSON Tiled ----------------------------------------------------------------------------

const prop = (name: string, value: string | boolean): TiledProperty => ({
  name,
  type: typeof value === 'boolean' ? 'bool' : 'string',
  value,
});

export function toTiled(model: WorldMapData, visuals: BiomeVisuals): TiledMap {
  const props: TiledProperty[] = [prop('name', model.name), prop('biome', model.biome), prop('kind', model.kind)];
  if (model.encounters) props.push(prop('encounters', model.encounters));
  if (model.weather) props.push(prop('weather', model.weather));
  if (model.effects.length > 0) props.push(prop('effects', model.effects.join(',')));
  if (model.calmIf) props.push(prop('calmIf', model.calmIf));
  if (model.city) props.push(prop('city', JSON.stringify(model.city)));
  if (Object.keys(model.connections).length > 0) props.push(prop('connections', JSON.stringify(model.connections)));
  if (model.generic) props.push(prop('generic', true));
  if (model.refuge) props.push(prop('refuge', true));
  if (model.overlays.length > 0) props.push(prop('overlays', JSON.stringify(model.overlays)));

  const objects: TiledObject[] = model.objects.map((o, i) => {
    const { id, type, x, y, ...rest } = o;
    const data: Record<string, unknown> = { ...rest };
    if (data.showIf === null) delete data.showIf;
    return {
      id: i + 1,
      name: id,
      type,
      x: x * TILE,
      y: y * TILE,
      width: TILE,
      height: TILE,
      rotation: 0,
      visible: true,
      properties: [{ name: 'data', type: 'string', value: JSON.stringify(data) }],
    };
  });

  const visual = visuals.maps.get(model.id);
  if (!visual) throw new Error(`Carte ${model.id} : décor non peint`);
  const tileLayer = (id: number, name: string, data: number[]): TiledTileLayer => ({
    id, name, type: 'tilelayer', width: model.width, height: model.height, x: 0, y: 0, opacity: 1, visible: true, data,
  });
  // Le catalogue entier, puis les seules tuiles animées de cette carte.
  const animation = (id: number) => {
    const frames = visuals.animations.get(id);
    return frames ? { animation: frames } : {};
  };
  const tiles: TiledTilesetTile[] = TILES.map((t, id) => ({
    id,
    type: t.kind,
    properties: [
      { name: 'kind', type: 'string', value: t.kind },
      { name: 'behavior', type: 'string', value: t.behavior },
    ],
    ...animation(id),
  }));
  const used = new Set([...visual.decor, ...visual.tops].map((gid) => gid - 1));
  for (const id of [...used].sort((a, b) => a - b)) if (id >= TILES.length && visuals.animations.has(id)) tiles.push({ id, ...animation(id) });

  return {
    type: 'map',
    version: '1.10',
    tiledversion: '1.10.2',
    orientation: 'orthogonal',
    renderorder: 'right-down',
    infinite: false,
    width: model.width,
    height: model.height,
    tilewidth: TILE,
    tileheight: TILE,
    nextlayerid: 5,
    nextobjectid: objects.length + 1,
    properties: props,
    layers: [
      tileLayer(1, GROUND_LAYER, model.tiles.map((t) => t + 1)),
      tileLayer(2, DECOR_LAYER, visual.decor),
      { id: 3, name: OBJECT_LAYER, type: 'objectgroup', draworder: 'topdown', x: 0, y: 0, opacity: 1, visible: true, objects },
      tileLayer(4, TOPS_LAYER, visual.tops),
    ],
    tilesets: [
      {
        firstgid: 1,
        name: `ardeval-${model.biome}`,
        image: `../tilesets/${model.biome}.png`,
        imagewidth: visuals.width,
        imageheight: visuals.height,
        tilewidth: TILE,
        tileheight: TILE,
        tilecount: visuals.count,
        columns: TILESET_COLUMNS,
        margin: 0,
        spacing: 0,
        tiles,
      },
    ],
  };
}

export function indexEntry({ src, model }: CompiledMap): WorldMapIndexEntry {
  return {
    id: model.id,
    name: model.name,
    biome: model.biome,
    kind: model.kind,
    city: model.city,
    region: src.region ?? null,
  };
}
