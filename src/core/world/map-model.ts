/**
 * Modèle d'une carte pour la logique du jeu : grille de tuiles, objets typés, liaisons aux bords.
 * Il est construit à partir du JSON Tiled (public/maps/*.json) et ne dépend pas de Phaser.
 */
import type { Weather } from '../../data/schema';
import { isDir, type Dir, type Point } from './geometry';
import { GROUND_LAYER, OBJECT_LAYER, propertyValue, stringProperty, type TiledMap, type TiledObjectLayer, type TiledTileLayer } from './tiled';
import { TILES, tileIndexOfKind, type TileBehavior, type TileDef } from './tiles';

export type MapKind = 'city' | 'route' | 'dungeon' | 'interior';

/** Effets visuels de biome (overlay) ; « dark » se dissipe avec Lueur. */
export type MapEffect = 'rain' | 'sand' | 'snow' | 'hail' | 'fog' | 'blizzard' | 'dark' | 'heat' | 'aurora';
export const MAP_EFFECTS: readonly MapEffect[] = ['rain', 'sand', 'snow', 'hail', 'fog', 'blizzard', 'dark', 'heat', 'aurora'];

export interface Connection {
  map: string;
  /** Décalage de la case d'arrivée le long du bord (ligne pour est/ouest, colonne pour nord/sud). */
  offset: number;
}

export interface CityInfo {
  /** Boutique de la ville (data/shops.json), null à Clairpré. */
  shop: string | null;
  /** Case devant la porte du Centre de Soins : arrivée d'Envol. */
  fly: Point | null;
}

export type NpcMovement = 'static' | 'wander' | 'turn';

/** Ce que fait un PNJ quand on lui parle, en plus de son texte. */
export type NpcScript =
  | { kind: 'heal' }
  | { kind: 'shop' }
  | {
      kind: 'gift';
      item: string;
      count: number;
      /** Objets donnés en même temps (Bracelet Prisme et Gemme d'Éveil du starter…). */
      more: Array<{ item: string; count: number }>;
      requires: string | null;
      notYet: string[];
      given: string[];
      after: string[];
    }
  | {
      kind: 'giftCreature';
      species: number[];
      level: number;
      requires: string | null;
      notYet: string[];
      given: string[];
      after: string[];
    }
  | { kind: 'trade'; wants: number; gives: number; level: number; ask: string[]; done: string[]; refused: string[]; after: string[] }
  | { kind: 'sellCreature'; species: number; level: number; price: number; ask: string[]; done: string[]; refused: string[] }
  | { kind: 'questGift'; needsSpecies: number; item: string; ask: string[]; given: string[]; after: string[] }
  | { kind: 'fossil' }
  | { kind: 'pension' }
  /** Téléphérique de Cendrecime, métro de Voltaria : trajet vers un passage d'une autre carte. */
  | { kind: 'cableCar'; to: string; toWarp: string; ask: string[]; pass: string | null; travel: string }
  | { kind: 'safari' }
  | { kind: 'bikeShop' }
  /** Concours de beauté de Fleurville (mini-jeu). */
  | { kind: 'contest' }
  /** Scène d'histoire (phase 7) : data-src/dialogues/*.json. */
  | { kind: 'event'; event: string }
  /** Revanche au jour réel (post-game) ; `rival` : variante de Léo selon le starter. */
  | { kind: 'rematch'; trainer: string; rival: boolean }
  /** Hôte de la Ligue revanche. */
  | { kind: 'league' }
  /** Tour Aurore : réception, comptoir d'échange. */
  | { kind: 'tower' }
  | { kind: 'towerShop' };

interface Base {
  /** Unique dans la carte. */
  id: string;
  x: number;
  y: number;
  /** L'objet n'existe que si la condition est vraie (conditions.ts). */
  showIf: string | null;
}

export type MapObject =
  | (Base & { type: 'warp'; to: string; toWarp: string })
  | (Base & { type: 'npc'; name: string; look: string; facing: Dir; move: NpcMovement; text: string[]; script: NpcScript | null })
  | (Base & { type: 'trainer'; trainer: string; look: string; facing: Dir; sight: number; move: 'static' | 'turn' })
  | (Base & { type: 'sign'; text: string[] })
  | (Base & { type: 'item'; item: string; count: number })
  | (Base & { type: 'hidden'; item: string; count: number })
  | (Base & { type: 'static'; species: number; level: number; look: string; asleep: boolean; text: string[] })
  | (Base & { type: 'blocker'; unless: string; look: string | null; facing: Dir; text: string[] })
  | (Base & { type: 'boulder' })
  | (Base & { type: 'pc' })
  | (Base & { type: 'starter'; species: number })
  | (Base & { type: 'bed' })
  /** Déclencheur invisible d'une scène d'histoire, sur un rectangle de w × h cases (phase 7). */
  | (Base & { type: 'trigger'; event: string; w: number; h: number })
  /**
   * Levier, fleur, interrupteur (énigmes d'arène, phase 7) : bascule le drapeau d'énigme `group`
   * de la carte (`once` : ne s'actionne qu'une fois). `text` est dit à chaque action, `done` ensuite.
   */
  | (Base & { type: 'switch'; group: string; once: boolean; look: string; text: string[]; done: string[] })
  /** Dalle invisible posée sur une tuile gravée : à fouler dans l'ordre `order` du groupe (Dunesol). */
  | (Base & { type: 'plate'; group: string; order: number });

export type MapObjectType = MapObject['type'];

/** Tuiles qui changent selon une condition (pont de lianes, barrière, plateforme…). */
export interface Overlay {
  if: string;
  /** Tuile posée (propriété `kind` du catalogue). */
  tile: string;
  cells: Point[];
}

export interface WorldMapData {
  id: string;
  name: string;
  biome: string;
  kind: MapKind;
  width: number;
  height: number;
  /** Index de tuile (tiles.ts) par case, ligne par ligne. */
  tiles: number[];
  objects: MapObject[];
  connections: Partial<Record<Dir, Connection>>;
  /** Zone de rencontres (data/encounters.json), null si aucune. */
  encounters: string | null;
  /** Météo imposée aux combats de la carte (désert, sommets, volcan, marais). */
  weather: Weather | null;
  effects: MapEffect[];
  /** Condition qui calme la carte (ni météo imposée, ni effets), null si aucune. */
  calmIf: string | null;
  city: CityInfo | null;
  /** Intérieur générique (Centre, Boutique, maison) : sa sortie ramène là où l'on est entré. */
  generic: boolean;
  /** Défaite ici : retour au refuge du Mont Zénith plutôt qu'au Centre. */
  refuge: boolean;
  /** Tuiles conditionnelles, dans l'ordre (la dernière qui s'applique l'emporte). */
  overlays: Overlay[];
}

/** Destination spéciale d'une sortie d'intérieur générique. */
export const RETURN_WARP = '@return';

export function inBounds(map: WorldMapData, x: number, y: number): boolean {
  return x >= 0 && y >= 0 && x < map.width && y < map.height;
}

export function tileDefAt(map: WorldMapData, x: number, y: number): TileDef | null {
  if (!inBounds(map, x, y)) return null;
  return TILES[map.tiles[y * map.width + x] ?? -1] ?? null;
}

export function behaviorAt(map: WorldMapData, x: number, y: number): TileBehavior | null {
  return tileDefAt(map, x, y)?.behavior ?? null;
}

export function setTile(map: WorldMapData, x: number, y: number, kind: string): void {
  const index = tileIndexOfKind(kind);
  if (index === undefined || !inBounds(map, x, y)) return;
  map.tiles[y * map.width + x] = index;
}

export function objectsAt(map: WorldMapData, x: number, y: number): MapObject[] {
  return map.objects.filter((o) => o.x === x && o.y === y);
}

export function warpById(map: WorldMapData, id: string): Extract<MapObject, { type: 'warp' }> | undefined {
  return map.objects.find((o): o is Extract<MapObject, { type: 'warp' }> => o.type === 'warp' && o.id === id);
}

// --- Lecture du JSON Tiled ------------------------------------------------------------

function parseJson<T>(text: string | null, fallback: T): T {
  if (!text) return fallback;
  return JSON.parse(text) as T;
}

/**
 * Construit le modèle d'une carte. Les tuiles sont identifiées par leur propriété `kind`
 * dans le jeu de tuiles : une carte retouchée dans Tiled garde son comportement.
 */
export function parseTiledMap(id: string, json: TiledMap): WorldMapData {
  const ground = json.layers.find((l): l is TiledTileLayer => l.type === 'tilelayer' && l.name === GROUND_LAYER);
  const objectLayer = json.layers.find((l): l is TiledObjectLayer => l.type === 'objectgroup' && l.name === OBJECT_LAYER);
  if (!ground) throw new Error(`Carte ${id} : calque « ${GROUND_LAYER} » absent`);

  const kindByGid = new Map<number, number>();
  for (const tileset of json.tilesets) {
    for (const tile of tileset.tiles) {
      const kind = stringProperty(tile.properties, 'kind') ?? tile.type;
      const index = kind === undefined ? undefined : tileIndexOfKind(kind);
      if (index !== undefined) kindByGid.set(tileset.firstgid + tile.id, index);
    }
  }
  const voidIndex = tileIndexOfKind('void') ?? 0;
  const tiles = ground.data.map((gid) => kindByGid.get(gid) ?? voidIndex);

  const props = json.properties;
  const objects: MapObject[] = (objectLayer?.objects ?? []).map((o) => {
    const data = parseJson<Record<string, unknown>>(stringProperty(o.properties, 'data'), {});
    const facing = data.facing;
    return {
      ...data,
      id: o.name,
      type: o.type,
      x: Math.floor(o.x / json.tilewidth),
      y: Math.floor(o.y / json.tileheight),
      showIf: typeof data.showIf === 'string' ? data.showIf : null,
      ...(facing !== undefined ? { facing: isDir(facing) ? facing : 'down' } : {}),
    } as MapObject;
  });

  return {
    id,
    name: stringProperty(props, 'name') ?? id,
    biome: stringProperty(props, 'biome') ?? 'prairie',
    kind: (stringProperty(props, 'kind') ?? 'route') as MapKind,
    width: json.width,
    height: json.height,
    tiles,
    objects,
    connections: parseJson(stringProperty(props, 'connections'), {}),
    encounters: stringProperty(props, 'encounters'),
    weather: stringProperty(props, 'weather') as Weather | null,
    effects: (stringProperty(props, 'effects') ?? '').split(',').filter(Boolean) as MapEffect[],
    calmIf: stringProperty(props, 'calmIf'),
    city: parseJson<CityInfo | null>(stringProperty(props, 'city'), null),
    generic: propertyValue(props, 'generic') === true,
    refuge: propertyValue(props, 'refuge') === true,
    overlays: parseJson<Overlay[]>(stringProperty(props, 'overlays'), []),
  };
}
