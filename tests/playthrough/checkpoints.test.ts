/** Mode debug : chaque point de passage donne une partie valide, d'où l'histoire peut continuer. */
import { describe, expect, it } from 'vitest';
import pointsJson from '../../src/data/checkpoints.json';
import { STORY, getZone } from '../../src/data';
import { applyCheckpoint, debugTeam, formAtLevel, type CheckpointData } from '../../src/core/debug/checkpoints';
import { knowsMove } from '../../src/core/creature/learnset';
import { canUseFieldMove } from '../../src/core/world/field-moves';
import { isStandable } from '../../src/core/world/movement';
import { behaviorAt } from '../../src/core/world/map-model';
import { STARTERS } from '../../src/core/world/story';
import { Rng } from '../../src/core/rng';
import { createNewGame } from '../../src/state/game-state';
import { parseSave, serializeSave } from '../../src/state/save';
import { buildCheckpoints } from '../../scripts/lib/playthrough/checkpoints';
import { Planner } from '../../scripts/lib/playthrough/planner';
import { maps } from './helpers';

const points = pointsJson as unknown as CheckpointData[];
const fresh = () => createNewGame('Alex', new Rng(5));

describe('Points de passage', () => {
  it('sont à jour (sinon : npm run build:checkpoints)', () => {
    expect(JSON.parse(JSON.stringify(buildCheckpoints(maps)))).toEqual(points);
  }, 60_000);

  it('couvrent les quatre actes et le post-game', () => {
    expect(points.map((p) => p.id)).toEqual(['acte1', 'acte2', 'acte3', 'acte4', 'postgame', 'zenith']);
    expect(points.map((p) => p.badges.length)).toEqual([0, 3, 6, 8, 8, 8]);
  });

  it.each(points.flatMap((p) => STARTERS.map((s) => [p.label, s, p] as const)))('%s, starter %i : partie valide et sauvegardable', (_label, starter, point) => {
    const state = fresh();
    applyCheckpoint(state, point, starter, new Rng(2));
    const map = maps.get(state.location!.map)!;
    expect(isStandable(behaviorAt(map, state.location!.x, state.location!.y))).toBe(true);
    expect(parseSave(serializeSave(state)).ok).toBe(true);
    if (point.id === 'acte1') {
      expect(state.party).toEqual([]);
      return;
    }
    expect(state.party).toHaveLength(6);
    expect(state.flags.starter).toBe(starter);
    // Les DE en poche dont on a le badge servent tout de suite.
    const uses = { DE01: 'cut', DE02: 'flash', DE03: 'surf', DE04: 'strength', DE05: 'fly' } as const;
    const needed = { DE01: 2, DE02: 3, DE03: 4, DE04: 5, DE05: 6 } as const;
    for (const [id, use] of Object.entries(uses) as Array<[keyof typeof uses, (typeof uses)[keyof typeof uses]]>) {
      if ((state.bag[id] ?? 0) === 0 || !state.player.badges.includes(needed[id])) continue;
      expect(canUseFieldMove({ badges: state.player.badges, party: state.party }, use).ok, `${id} ${use}`).toBe(true);
    }
    // L'histoire a une suite accessible depuis là.
    const planner = new Planner({ map: (id) => maps.get(id)!, zone: getZone, story: STORY }, state, undefined, { optional: false });
    expect(planner.next(planner.start(map.id, state.location!, 'walk'))).not.toBeNull();
  });

  it('proposent des Pokémon à la bonne forme pour leur niveau', () => {
    expect([formAtLevel(6, 10), formAtLevel(6, 20), formAtLevel(6, 40)]).toEqual([4, 5, 6]);
    expect([formAtLevel(26, 20), formAtLevel(26, 40)]).toEqual([25, 26]);
    const state = fresh();
    state.bag = { DE03: 1, DE05: 1, gem_pyroram_forge: 1 };
    const team = debugTeam(state, 4, 50, new Rng(1));
    expect(team[0]).toMatchObject({ species: 6, heldItem: 'gem_pyroram_forge' });
    expect(state.bag.gem_pyroram_forge).toBeUndefined();
    expect(team.some((c) => knowsMove(c, 'breaker_wave')) && team.some((c) => knowsMove(c, 'take_flight'))).toBe(true);
  });
});
