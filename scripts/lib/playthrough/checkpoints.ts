/** Fabrique les points de passage du mode debug à partir de trois parties simulées (une par starter). */
import type { CheckpointData } from '../../../src/core/debug/checkpoints';
import { STARTERS, type StarterId } from '../../../src/core/world/story';
import type { WorldMapData } from '../../../src/core/world/map-model';
import type { GameState } from '../../../src/state/game-state';
import { Simulator, type Checkpoint } from './simulator';

/** Niveau de l'équipe proposée : un peu au-dessus du dernier Champion battu. */
const LEVELS: Record<string, number> = { acte1: 5, acte2: 28, acte3: 45, acte4: 55, postgame: 68, zenith: 86 };

/** Compteurs du post-game (dates et nombre de victoires, Tour Aurore) : ils repartent de zéro. */
const COUNTERS = /^(rematch|wins|tower):/;

const flagsOf = (state: GameState) => Object.keys(state.flags).filter((f) => f !== 'starter' && !COUNTERS.test(f)).sort();

function common<T>(lists: readonly T[][]): T[] {
  return lists[0]!.filter((x) => lists.every((l) => l.includes(x)));
}

export function buildCheckpoints(maps: ReadonlyMap<string, WorldMapData>): CheckpointData[] {
  const runs = STARTERS.map((starter) => ({ starter, points: new Simulator(maps, { starter }).run().checkpoints }));
  return runs[0]!.points.map((first, i) => {
    const same = runs.map((r) => ({ starter: r.starter, point: r.points[i]! }));
    const states = same.map((s) => s.point.state);
    const flags = common(states.map(flagsOf));
    const bag = Object.fromEntries(
      Object.entries(first.state.bag)
        .filter(([id, n]) => states.every((s) => s.bag[id] === n))
        .sort(([a], [b]) => a.localeCompare(b)),
    );
    const byStarter = Object.fromEntries(
      same.map(({ starter, point }) => [
        starter,
        {
          flags: flagsOf(point.state).filter((f) => !flags.includes(f)),
          bag: Object.fromEntries(Object.entries(point.state.bag).filter(([id]) => bag[id] === undefined)),
        },
      ]),
    ) as Record<StarterId, { flags: string[]; bag: Record<string, number> }>;
    return { id: first.id, label: first.label, level: LEVELS[first.id] ?? 50, location: place(first, maps), badges: first.state.player.badges, visited: common(states.map((s) => s.world.visited)), flags, bag, byStarter };
  });
}

/** Où commence l'acte : là où l'histoire s'est arrêtée, sauf l'acte 3, qui s'ouvre chez Hélène. */
function place(point: Checkpoint, maps: ReadonlyMap<string, WorldMapData>): CheckpointData['location'] {
  if (point.id === 'acte3') {
    const door = maps.get('clairpre')!.objects.find((o) => o.type === 'warp' && o.to === 'maison-joueur')!;
    return { map: 'clairpre', x: door.x, y: door.y + 1 };
  }
  const { map, x, y } = point.state.location!;
  return { map, x, y };
}
