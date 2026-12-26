/**
 * Tuiles du catalogue (src/core/world/tiles.ts), une par une : ce que montre l'éditeur Tiled, et ce que
 * le jeu pose quand une case change en cours de partie (arbuste coupé, pont de lianes, dalle…).
 * Les objets posés sur une matière quelconque sont sur fond transparent ; les terrains sont pleins.
 */
import type { WorldMapData } from '../../../src/core/world/map-model';
import { TILES, tileIndexOfKind } from '../../../src/core/world/tiles';
import type { BiomeTheme } from '../../../data-src/world/biomes';
import { Canvas, TILE } from './canvas';
import { paintMap } from './map-painter';
import { paintBarrier, paintPlate, paintVine } from './objects';

/** Petite carte d'une seule matière, avec la tuile voulue au milieu. */
function sample(rows: readonly string[][], indoor: boolean): WorldMapData {
  const width = rows[0]!.length;
  return {
    id: 'catalogue', name: '', biome: '', kind: indoor ? 'interior' : 'route', width, height: rows.length,
    tiles: rows.flat().map((kind) => tileIndexOfKind(kind) ?? 0),
    objects: [], connections: {}, encounters: null, weather: null, effects: [], calmIf: null, city: null, generic: false, refuge: false, overlays: [],
  };
}

function cut(source: Canvas, tx: number, ty: number): Canvas {
  const out = new Canvas(TILE, TILE);
  for (let y = 0; y < TILE; y++) for (let x = 0; x < TILE; x++) out.data[y * TILE + x] = source.get(tx * TILE + x, ty * TILE + y);
  return out;
}

const INDOOR = new Set(['counter', 'table', 'shelf', 'innerWall', 'floor', 'carpet', 'mat', 'terminal', 'bed', 'teleporter', 'mirror', 'stairs', 'barrier']);
/** Matières continues : montrées entourées d'elles-mêmes. */
const CONTINUOUS = new Set([
  'ground', 'path', 'sand', 'flowers', 'tallGrass', 'water', 'swamp', 'ice', 'hotRock', 'lava', 'cloud', 'quicksand', 'gap', 'floor', 'carpet', 'void',
  'currentNorth', 'currentSouth', 'currentEast', 'currentWest', 'windEast', 'windWest', 'rock', 'innerWall', 'bridge', 'crystal',
]);

export function paintCatalogueTile(kind: string, theme: BiomeTheme, frame: number): Canvas {
  const own = new Canvas(TILE, TILE);
  if (kind === 'vine') return paintVine(own, 0, 0), own;
  if (kind === 'barrier') return paintBarrier(own, 0, 0, frame), own;
  if (kind.startsWith('plate')) return paintPlate(own, 0, 0, kind, frame % 2 === 0), own;
  if (kind.startsWith('roof') || kind === 'wall' || kind === 'window' || kind === 'door') {
    const roof = kind.startsWith('roof') ? kind : 'roof';
    const line = (k: string) => Array.from({ length: 7 }, (_, i) => (i === 0 || i === 6 ? 'ground' : k));
    const rows = [line('ground'), line(roof), line(roof), ['ground', 'wall', 'window', 'door', 'window', 'wall', 'ground'], line('ground')];
    const { below } = paintMap(sample(rows, false), theme, frame);
    return cut(below, kind === 'wall' ? 1 : kind === 'window' ? 2 : 3, kind.startsWith('roof') ? 2 : 3);
  }
  const around = CONTINUOUS.has(kind) ? kind : INDOOR.has(kind) ? 'floor' : 'ground';
  const rows = Array.from({ length: 5 }, (_, y) => Array.from({ length: 5 }, (_, x) => (x === 2 && y === 2 ? kind : around)));
  const { below, above } = paintMap(sample(rows, INDOOR.has(kind)), theme, frame);
  const out = cut(below, 2, 2);
  if (kind !== 'crystal') out.blit(cut(above, 2, 2), 0, 0);
  return out;
}

/** Les tuiles du catalogue, dans l'ordre, pour une image de l'animation. */
export function paintCatalogue(theme: BiomeTheme, frame: number): Canvas[] {
  return TILES.map((t) => paintCatalogueTile(t.kind, theme, frame));
}
