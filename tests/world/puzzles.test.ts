import { readFileSync } from 'node:fs';
import { describe, expect, it } from 'vitest';
import { parseTiledMap, warpById, type MapObject, type WorldMapData } from '../../src/core/world/map-model';
import { isStandable, windPush, type MoveContext } from '../../src/core/world/movement';
import {
  applyOverlays,
  explorePuzzle,
  nextTo,
  plateStep,
  puzzleFlag,
  quicksandReturn,
  switchToggle,
  type ExploreOptions,
} from '../../src/core/world/puzzles';
import { TILES, tileIndexOfKind } from '../../src/core/world/tiles';
import type { TiledMap } from '../../src/core/world/tiled';

const loadMap = (id: string): WorldMapData =>
  parseTiledMap(id, JSON.parse(readFileSync(`public/maps/${id}.json`, 'utf8')) as TiledMap);

/** Petite carte de test à partir de caractères de tuiles. */
function tinyMap(rows: string[], objects: MapObject[] = [], overlays: WorldMapData['overlays'] = []): WorldMapData {
  const tiles = rows.flatMap((r) => [...r].map((c) => TILES.findIndex((t) => t.char === c)));
  return {
    id: 'test',
    name: 'Test',
    biome: 'cave',
    kind: 'interior',
    width: rows[0]!.length,
    height: rows.length,
    tiles,
    objects,
    connections: {},
    encounters: null,
    weather: null,
    calmIf: null,
    effects: [],
    city: null,
    generic: false,
    refuge: false,
    overlays,
  };
}

describe('Énigmes : règles', () => {
  it('les dalles se foulent dans l’ordre ; une erreur remet à zéro', () => {
    expect(plateStep(0, 1, 4)).toEqual({ progress: 1, result: 'ok' });
    expect(plateStep(1, 2, 4)).toEqual({ progress: 2, result: 'ok' });
    expect(plateStep(3, 4, 4)).toEqual({ progress: 4, result: 'done' });
    expect(plateStep(2, 1, 4)).toEqual({ progress: 0, result: 'wrong' });
    expect(plateStep(0, 3, 4)).toEqual({ progress: 0, result: 'wrong' });
  });

  it('un levier bascule ; une fleur (« once ») ne s’actionne qu’une fois', () => {
    const base = { id: 'l', x: 0, y: 0, showIf: null, type: 'switch' as const, group: 'a', look: 'lever', text: ['…'], done: ['…'] };
    expect(switchToggle({ ...base, once: false }, false)).toBe(true);
    expect(switchToggle({ ...base, once: false }, true)).toBe(false);
    expect(switchToggle({ ...base, once: true }, false)).toBe(true);
    expect(switchToggle({ ...base, once: true }, true)).toBeNull();
  });

  it('les drapeaux d’énigme sont propres à la carte', () => {
    expect(puzzleFlag('arene-voltaria', 'a')).toBe('pz:arene-voltaria:a');
  });

  it('les tuiles conditionnelles se posent et se retirent selon la condition', () => {
    const map = tinyMap(['_`_'], [], [{ if: 'flag:pz:test:a', tile: 'vine', cells: [{ x: 1, y: 0 }] }]);
    const base = [...map.tiles];
    const gap = tileIndexOfKind('gap');
    const vine = tileIndexOfKind('vine');
    expect(applyOverlays(map, base, () => false)).toEqual([]);
    expect(map.tiles[1]).toBe(gap);
    expect(applyOverlays(map, base, () => true)).toEqual([{ x: 1, y: 0, index: vine }]);
    expect(map.tiles[1]).toBe(vine);
    applyOverlays(map, base, () => false);
    expect(map.tiles[1]).toBe(gap);
  });

  it('les courants poussent dans les quatre directions ; les sables mouvants se foulent', () => {
    const map = tinyMap(['_Y_', '_V_', '___']);
    const ctx: MoveContext = { map, mode: 'walk', hasBoots: false, occupied: () => false };
    expect(windPush(ctx, { x: 1, y: 1 })).toEqual({ dir: 'down', to: { x: 1, y: 2 } });
    expect(windPush(ctx, { x: 1, y: 0 })).toBeNull();
    expect(isStandable('quicksand')).toBe(true);
    expect(isStandable('windNorth')).toBe(true);
  });

  it('les sables mouvants ramènent au passage « sortie »', () => {
    const map = tinyMap(['_@_'], [{ id: 'sortie', type: 'warp', x: 2, y: 0, showIf: null, to: 'ailleurs', toWarp: 'x' }]);
    expect(quicksandReturn(map)).toEqual({ x: 2, y: 0 });
  });

  it('le solveur suit l’ordre des leviers', () => {
    // Couloir : levier a, départ, barrière J, arrivée. Le levier ouvre la barrière.
    const map = tinyMap(
      ['__J_'],
      [{ id: 'l', type: 'switch', x: 0, y: 0, showIf: null, group: 'a', once: false, look: 'lever', text: ['…'], done: ['…'] }],
      [{ if: 'flag:pz:test:a', tile: 'floor', cells: [{ x: 2, y: 0 }] }],
    );
    const on = explorePuzzle(map, { x: 1, y: 0 });
    expect(on.cells.has('3,0')).toBe(true);
    expect(on.flagsReached.has('pz:test:a')).toBe(true);
    expect(explorePuzzle(map, { x: 1, y: 0 }, { mechanisms: false }).cells.has('3,0')).toBe(false);
  });
});

/** Les huit arènes : le Champion est atteignable, et seulement grâce au mécanisme de l'énigme. */
const GYMS: Array<{ map: string; leader: string; needs: ExploreOptions[] }> = [
  { map: 'arene-roccabrune', leader: 'gaspard', needs: [{ mechanisms: false }] },
  { map: 'arene-sylvebois', leader: 'mila', needs: [{ mechanisms: false }] },
  { map: 'arene-port-azur', leader: 'nerea', needs: [] },
  { map: 'arene-voltaria', leader: 'ivan-ohm', needs: [{ mechanisms: false }] },
  { map: 'arene-dunesol', leader: 'samira', needs: [{ mechanisms: false }] },
  { map: 'arene-cendrecime', leader: 'ignace', needs: [{ mechanisms: false }, { boots: false }] },
  { map: 'arene-givrecime', leader: 'hilda', needs: [{ strength: false }] },
  { map: 'arene-celestia', leader: 'elio', needs: [] },
];

describe('Énigmes des arènes', () => {
  for (const gym of GYMS) {
    it(`${gym.map} : le Champion est atteignable${gym.needs.length > 0 ? ', pas sans l’énigme' : ''}`, () => {
      const map = loadMap(gym.map);
      const start = warpById(map, 'sortie')!;
      const leader = map.objects.find((o) => o.type === 'trainer' && o.trainer === gym.leader)!;
      expect(leader).toBeDefined();
      const solved = explorePuzzle(map, start);
      expect(solved.truncated).toBe(false);
      expect(nextTo(solved, map, leader)).toBe(true);
      for (const opts of gym.needs) expect(nextTo(explorePuzzle(map, start, opts), map, leader)).toBe(false);
    });
  }

  it('Célestia : un mauvais téléporteur ramène à l’entrée, le bon chemin est gauche, droite, haut', () => {
    const map = loadMap('arene-celestia');
    const target = (id: string) => (map.objects.find((o) => o.id === id) as Extract<MapObject, { type: 'warp' }>).toWarp;
    expect(target('r1-gauche')).toBe('r2-bas');
    expect(target('r2-droite')).toBe('r3-bas');
    expect(target('r3-haut')).toBe('elio');
    for (const wrong of ['r1-haut', 'r1-droite', 'r2-gauche', 'r3-gauche', 'r3-droite']) expect(target(wrong)).toBe('sortie');
  });
});
