/** Outils des tests d'aventure : cartes générées, partie simulée, contrôles communs aux trois starters. */
import { resolve } from 'node:path';
import { expect, it } from 'vitest';
import { AWAKENINGS, CREATURES, STORY, TRAINERS, WORLD } from '../../src/data';
import { LEAGUE_REMATCH_IDS } from '../../src/core/world/league';
import { TOUR_IDS } from '../../src/core/world/rematch';
import type { StarterId } from '../../src/core/world/story';
import { worldFlag } from '../../src/state/world';
import { loadMaps } from '../../scripts/lib/playthrough/load-maps';
import { obtainable } from '../../scripts/lib/playthrough/obtain';
import { Simulator, type SimulationOptions, type SimulationResult } from '../../scripts/lib/playthrough/simulator';

export const maps = loadMaps(resolve(import.meta.dirname, '../..'));

export function simulate(options: SimulationOptions): SimulationResult {
  return new Simulator(maps, options).run();
}

/** Une partie complète (tout ce qui est facultatif compris) avec ce starter. */
export function describeFullGame(starter: StarterId): void {
  const game = simulate({ starter });

  it('va du départ au générique, puis jusqu’à Orion, sans blocage', () => {
    expect(game.problems).toEqual([]);
    expect(game.credits).toBe(true);
    expect(game.state.player.badges).toEqual([1, 2, 3, 4, 5, 6, 7, 8, 9]);
    expect(game.state.flags.legend).toBe(true);
  });

  it('joue toutes les scènes, dans l’ordre des actes', () => {
    // « epilogue » est appelée par la scène du Sanctuaire ; le policier ne fait que parler.
    const silent = new Set(['epilogue', 'police-celestia']);
    expect(STORY.events.map((e) => e.id).filter((id) => !silent.has(id) && !game.events.includes(id))).toEqual([]);
    const act = (id: string) => (id.startsWith('pg-') ? 5 : /^a\d-/.test(id) ? Number(id[1]) : null);
    const acts = game.events.map(act).filter((a) => a !== null);
    expect(acts).toEqual([...acts].sort((a, b) => a - b));
  });

  it('permet d’affronter tous les dresseurs', () => {
    const left = TRAINERS.filter((t) => !game.state.flags[worldFlag.beaten(t.id)]).map((t) => t.id);
    // Léo a trois équipes selon le starter, pour chacun de ses huit combats.
    expect(left.filter((id) => !/^leo-\d-s\d$/.test(id))).toEqual([]);
    expect(left).toHaveLength(16);
  });

  it('permet de ramasser tous les objets', () => {
    const left = [...maps.values()].flatMap((m) =>
      m.objects.flatMap((o) => ((o.type === 'item' || o.type === 'hidden') && !game.state.flags[worldFlag.picked(m.id, o.id)] ? [m.id] : [])),
    );
    expect(left).toEqual([]);
  });

  it('ouvre le post-game dans l’ordre : Tournée et Ligue revanche, puis le Mont Zénith, puis Orion', () => {
    const at = (id: string) => game.fights.findIndex((f) => f.trainer === id);
    const summit = at('orion');
    for (const id of [...TOUR_IDS, ...LEAGUE_REMATCH_IDS, 'r24-randonneur-boris']) {
      expect(at(id), id).toBeGreaterThan(at('aubepine'));
      expect(at(id), id).toBeLessThan(summit);
    }
    expect(at('orion-revanche')).toBeGreaterThan(summit);
    expect(game.events.indexOf('pg-gardien')).toBeLessThan(game.events.indexOf('pg-orion'));
  });

  it('rend les 151 Pokémon obtenables en une seule partie, Mew compris', () => {
    expect(obtainable(game).missing).toEqual([]);
    expect(game.state.codex.caught).toHaveLength(CREATURES.length);
    expect(game.uniques).toContain(151);
  });

  it('donne les 15 Gemmes d’Éveil', () => {
    expect(AWAKENINGS.filter((a) => !game.state.bag[a.gem.itemId]).map((a) => a.gem.itemId)).toEqual([]);
  });
}

export const mapIds = WORLD.maps.map((m) => m.id);
