/**
 * Peinture complète d'une carte, pour une image de l'animation : terrains, puis reliefs, bâtiments
 * et objets de haut en bas (ce qui est plus bas passe devant).
 */
import type { WorldMapData } from '../../../src/core/world/map-model';
import type { BiomeTheme } from '../../../data-src/world/biomes';
import { TILE, type Canvas } from './canvas';
import { findBuildings, paintBuilding, type Building } from './buildings';
import { paintBed, paintCarpet, paintCounter, paintMat, paintMirror, paintShelf, paintTable, paintTerminal } from './furniture';
import { Grid } from './grid';
import { innerMember, paintCaveEntrance, paintInnerDoor, paintMassShadows, paintMasses, pillarMasses } from './masses';
import { paintBarrier, paintBridge, paintFence, paintGrave, paintPillar, paintPlate, paintRail, paintSign, paintStairs, paintStatue, paintTeleporter, paintVine } from './objects';
import { Stage } from './stage';
import { paintTerrain } from './terrain';
import { paintCrystal, paintCutBush, paintTree } from './trees';

export interface PaintedMap {
  below: Canvas;
  above: Canvas;
}

export function paintMap(map: WorldMapData, theme: BiomeTheme, frame: number): PaintedMap {
  const grid = new Grid(map);
  const st = new Stage(map, grid, theme, frame);
  paintTerrain(st.below, st.above, grid, theme, frame);
  // À plat, sous tout le reste.
  each(grid, (x, y, kind) => {
    if (kind === 'carpet') paintCarpet(st, x, y);
    else if (kind === 'rail') paintRail(st, x, y);
    else if (kind === 'bridge') paintBridge(st, x, y);
    else if (kind === 'vine') paintVine(st.below, x * TILE, y * TILE);
    else if (kind.startsWith('plate')) paintPlate(st.below, x * TILE, y * TILE, kind, frame % 2 === 0);
    else if (kind === 'teleporter') paintTeleporter(st.below, x * TILE, y * TILE, frame);
  });
  paintMassShadows(st);
  paintMasses(st);

  const buildings = new Map<string, Building>();
  for (const b of findBuildings(grid)) buildings.set(`${b.x},${b.y}`, b);
  const masses = pillarMasses(grid);
  const inner = innerMember(grid);
  const inHouse = new Set<number>();
  for (const b of buildings.values()) for (let i = 0; i < b.width; i++) inHouse.add((b.y + b.roofRows) * grid.width + b.x + i);

  each(grid, (x, y, kind) => {
    const house = buildings.get(`${x},${y}`);
    if (house) paintBuilding(st, house);
    switch (kind) {
      case 'tree':
        return paintTree(st, x, y);
      case 'crystal':
        return paintCrystal(st, x, y);
      case 'cutTree':
        st.shadow(x * TILE + 9, y * TILE + 14, 6, 2);
        return paintCutBush(st.below, x * TILE, y * TILE, theme);
      case 'door':
        if (!inHouse.has(y * grid.width + x) || inner(x, y)) paintInnerDoor(st, x, y);
        return;
      case 'caveEntrance':
        return paintCaveEntrance(st, x, y);
      case 'stairs':
        return paintStairs(st, x, y);
      case 'fence':
        return paintFence(st, x, y);
      case 'sign':
        return paintSign(st, x, y);
      case 'statue':
        return paintStatue(st, x, y);
      case 'grave':
        return paintGrave(st, x, y);
      case 'pillar':
        if (!masses.has(y * grid.width + x)) paintPillar(st, x, y);
        return;
      case 'counter':
        return paintCounter(st, x, y);
      case 'table':
        return paintTable(st, x, y);
      case 'shelf':
        return paintShelf(st, x, y);
      case 'terminal':
        return paintTerminal(st, x, y);
      case 'bed':
        return paintBed(st, x, y);
      case 'mirror':
        return paintMirror(st, x, y);
      case 'mat':
        return paintMat(st, x, y);
      case 'barrier':
        return paintBarrier(st.below, x * TILE, y * TILE, frame);
      default:
    }
  });
  return { below: st.below, above: st.above };
}

function each(g: Grid, visit: (x: number, y: number, kind: string) => void): void {
  for (let y = 0; y < g.height; y++) for (let x = 0; x < g.width; x++) visit(x, y, g.kind(x, y));
}
