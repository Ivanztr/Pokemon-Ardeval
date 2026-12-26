/** Aucun endroit d'où l'on ne peut plus sortir, aucun barrage qu'on contourne. */
import { describe, expect, it } from 'vitest';
import { STORY, getZone } from '../../src/data';
import { trappingTrainers, uselessBlockers } from '../../scripts/lib/playthrough/checks';
import { Planner } from '../../scripts/lib/playthrough/planner';
import { Rng } from '../../src/core/rng';
import { createNewGame, registerCaught } from '../../src/state/game-state';
import { maps, simulate } from './helpers';

describe('Barrages et dresseurs', () => {
  it('chaque barrage ferme vraiment un passage', () => {
    expect([...maps.values()].flatMap(uselessBlockers)).toEqual([]);
  });

  it('un dresseur qui vient vers le joueur ne l’enferme pas', () => {
    expect([...maps.values()].flatMap(trappingTrainers)).toEqual([]);
  });
});

describe('Pièges', () => {
  it('à chaque étape de l’histoire, on peut toujours revenir en ville', () => {
    expect(simulate({ checkTraps: true }).traps).toEqual([]);
  }, 60_000);

  it('aucun rocher poussé n’importe où ne ferme la sortie', () => {
    const state = createNewGame('Test', new Rng(1));
    state.player.badges = [1, 2, 3, 4, 5, 6, 7, 8];
    for (const id of ['DE01', 'DE03', 'DE04', 'fireproof_boots']) state.bag[id] = 1;
    for (let n = 1; n <= 151; n++) registerCaught(state, n);
    const world = { map: (id: string) => maps.get(id)!, zone: getZone, story: STORY };
    for (const map of maps.values()) {
      if (!map.objects.some((o) => o.type === 'boulder')) continue;
      const door = map.objects.find((o) => o.type === 'warp');
      const start = door ?? { x: Math.floor(map.width / 2), y: 0 };
      const planner = new Planner(world, state, undefined, { allBoulders: true });
      expect(planner.traps(planner.start(map.id, start, 'walk'), map.id), map.id).toEqual([]);
    }
  }, 60_000);
});
