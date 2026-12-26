/** Règles du monde ajoutées ou précisées en phase 9, et météo imposée par les biomes. */
import { describe, expect, it } from 'vitest';
import { getTrainer } from '../../src/data';
import type { Weather } from '../../src/data/schema';
import { memberSpecs, trainerBattle, trainerRules, trainerTeam, wildBattle, wildCreature } from '../../src/core/battle/setup';
import { BattleEngine } from '../../src/core/battle/engine';
import type { WorldMapData } from '../../src/core/world/map-model';
import { boulderTarget } from '../../src/core/world/movement';
import { STATIC_AWAY, returningStatics, staticFlagAfter } from '../../src/core/world/statics';
import { Rng } from '../../src/core/rng';
import { createNewGame } from '../../src/state/game-state';
import { applyBattleResult } from '../../src/state/battle-outcome';
import { worldFlag } from '../../src/state/world';
import { mon } from '../battle/helpers';
import { maps } from '../playthrough/helpers';

describe('Météo imposée par les biomes (bible)', () => {
  const of = (id: string) => maps.get(id)!.weather;

  it('désert : sable ; sommets : grêle ; volcan : soleil ; marais : pluie', () => {
    const expected: Array<[string, Weather]> = [
      ['route-09', 'sand'],
      ['dunesol', 'sand'],
      ['pic-glace', 'hail'],
      ['mont-zenith-1', 'hail'],
      ['mont-zenith-2', 'hail'],
      ['mont-zenith-3', 'hail'],
      ['coeur-du-volcan', 'sun'],
      ['route-08', 'rain'],
      ['brumemarais', 'rain'],
    ];
    for (const [id, weather] of expected) expect(of(id), id).toBe(weather);
  });

  it('nulle part ailleurs', () => {
    const biomes: Record<Weather, string> = { sand: 'desert', hail: 'snow', sun: 'volcano', rain: 'marsh' };
    for (const m of maps.values()) if (m.weather) expect(m.biome, m.id).toBe(biomes[m.weather]);
  });

  it('dure tout le combat, sauvage ou contre un dresseur', () => {
    const rng = new Rng(4);
    const player = { party: [mon(143, 60, { moves: ['stiffen'] })], bag: {} };
    const wild = new BattleEngine(wildBattle(player, wildCreature(143, 60, rng), of('route-08')), rng);
    const trainer = getTrainer('gaspard');
    const duel = new BattleEngine(trainerBattle(player, trainer, trainerTeam([{ species: 143, level: 60, moves: ['stiffen'] }], rng), trainerRules(of('pic-glace'))), rng);
    for (const [engine, type] of [[wild, 'rain'], [duel, 'hail']] as const) {
      engine.start();
      for (let i = 0; i < 6; i++) if (engine.pending.kind === 'action') engine.submitAction({ kind: 'move', index: 0 });
      expect(engine.weather).toMatchObject({ type, turns: null, source: 'zone' });
    }
  });
});

describe('Créatures fixes', () => {
  const map = {
    id: 'grotte',
    objects: [
      { type: 'static', id: 'legendaire', asleep: false },
      { type: 'static', id: 'dormeur', asleep: true },
    ],
  } as unknown as WorldMapData;

  it('disparaissent une fois capturées, s’éloignent sinon, restent si l’on perd', () => {
    expect(staticFlagAfter('caught')).toBe(true);
    expect(staticFlagAfter('win')).toBe(STATIC_AWAY);
    expect(staticFlagAfter('flee')).toBe(STATIC_AWAY);
    expect(staticFlagAfter('foeFled')).toBe(STATIC_AWAY);
    expect(staticFlagAfter('lose')).toBeNull();
  });

  it('un légendaire revient à la visite suivante, un dormeur après le générique', () => {
    const legend = worldFlag.statique('grotte', 'legendaire');
    const sleeper = worldFlag.statique('grotte', 'dormeur');
    const flags = { [legend]: STATIC_AWAY, [sleeper]: STATIC_AWAY };
    expect(returningStatics(map, flags, worldFlag.statique)).toEqual([legend]);
    expect(returningStatics(map, { ...flags, postgame: true }, worldFlag.statique)).toEqual([legend, sleeper]);
    expect(returningStatics(map, { [legend]: true, postgame: true }, worldFlag.statique)).toEqual([]);
  });
});

describe('Rochers', () => {
  it('ne se poussent jamais sur un passage', () => {
    const gym = maps.get('arene-givrecime')!;
    const exit = gym.objects.find((o) => o.type === 'warp')!;
    const ctx = { map: gym, mode: 'walk' as const, hasBoots: true, occupied: () => false };
    expect(boulderTarget(ctx, { x: exit.x, y: exit.y - 1 }, 'down')).toBeNull();
    expect(boulderTarget(ctx, { x: exit.x, y: exit.y - 1 }, 'left')).not.toBeNull();
  });
});

describe('Duel amical (premier combat contre Léo)', () => {
  it('perdre ne coûte ni argent ni trajet, et l’équipe est soignée', () => {
    const state = createNewGame('Alex', new Rng(1));
    const hero = mon(4, 5);
    hero.hp = 0;
    state.party.push(hero);
    const lost = { outcome: 'lose', prizeMoney: 0, payDay: 0, caught: null, levelledUp: [], seen: [7] } as const;
    const money = state.player.money;
    const summary = applyBattleResult(state, { ...lost, levelledUp: [], seen: [7] }, { ...trainerRules(), friendly: true });
    expect(summary).toMatchObject({ moneyLost: 0, returnTo: null });
    expect(state.player.money).toBe(money);
    expect(hero.hp).toBeGreaterThan(0);
  });

  it('Léo n’y connaît pas encore l’attaque de son type', () => {
    for (const s of [1, 4, 7]) {
      const [first] = getTrainer(`leo-1-s${s}`).team;
      expect(first).toMatchObject({ species: s, level: 5 });
      expect(first!.moves).toHaveLength(2);
      const [creature] = trainerTeam(memberSpecs(getTrainer(`leo-1-s${s}`).team), new Rng(1));
      expect(creature!.moves.map((m) => m.id)).toEqual(first!.moves);
    }
  });
});
