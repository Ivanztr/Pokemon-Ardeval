/** IA parfaite d'Orion : elle change de créature à bon escient, et bat plus souvent un même joueur. */
import { describe, expect, it } from 'vitest';
import { getTrainer } from '../../src/data';
import { bestMoves } from '../../src/core/creature/best-moves';
import { createCreature, type CreatureInstance } from '../../src/core/creature/instance';
import { choosePerfectAction, choosePerfectReplacement } from '../../src/core/battle/ai-perfect';
import { BattleEngine } from '../../src/core/battle/engine';
import { memberSpecs, trainerBattle, trainerInfo, trainerRules, trainerTeam } from '../../src/core/battle/setup';
import type { AiLevel } from '../../src/core/battle/types';
import { Rng } from '../../src/core/rng';
import { BalancePlayer } from '../../scripts/lib/playthrough/balance';
import { ScriptedRng, mon } from './helpers';

const info = (ai: AiLevel) => ({ ...trainerInfo(getTrainer('orion')), ai });

function duel(player: CreatureInstance[], foes: CreatureInstance[]): BattleEngine {
  const engine = new BattleEngine(trainerBattle({ party: player, bag: {} }, info('perfect'), foes, trainerRules('hail', 'refuge')), new ScriptedRng());
  engine.start();
  return engine;
}

describe('IA parfaite', () => {
  it('retire une créature condamnée pour une autre qui encaisse l’attaque prévue', () => {
    // Le Feu face à un adversaire Eau plus fort : il va tomber. Sa réserve Eau/Glace encaisse et riposte.
    const engine = duel([mon(121, 85, { moves: ['abyss_cannon'] })], [mon(59, 70, { moves: ['conflagration'] }), mon(131, 85, { moves: ['electric_arc'] })]);
    expect(choosePerfectAction(engine, false)).toEqual({ kind: 'switch', partyIndex: 1 });
  });

  it('ne change pas quand elle peut mettre K.O. la première', () => {
    const weak = mon(112, 40, { moves: ['major_quake'] });
    const engine = duel([weak], [mon(121, 85, { moves: ['abyss_cannon'] }), mon(131, 85, { moves: ['electric_arc'] })]);
    expect(choosePerfectAction(engine, false)).toMatchObject({ kind: 'move', index: 0 });
  });

  it('ne change pas deux tours de suite', () => {
    const engine = duel([mon(121, 85, { moves: ['abyss_cannon'] })], [mon(59, 70, { moves: ['conflagration'] }), mon(131, 85, { moves: ['electric_arc'] })]);
    expect(choosePerfectAction(engine, false).kind).toBe('switch');
    expect(choosePerfectAction(engine, false).kind).toBe('move');
  });

  it('envoie après un K.O. la créature la mieux placée', () => {
    const engine = duel([mon(121, 80, { moves: ['abyss_cannon'] })], [mon(59, 80, { moves: ['conflagration'] }), mon(112, 80, { moves: ['major_quake'] }), mon(135, 80, { moves: ['electric_arc'] })]);
    expect(choosePerfectReplacement(engine)).toBe(2);
  });

  it('bat plus souvent le même joueur que l’IA de Champion, mais reste battable', () => {
    const orion = getTrainer('orion');
    const team: Array<[number, string | null]> = [[9, 'gem_diveropus'], [59, null], [149, null], [65, null], [68, null], [82, null]];
    const rate = (ai: AiLevel) => {
      let wins = 0;
      for (let i = 0; i < 60; i++) {
        const rng = new Rng(1000 + i * 7);
        const evs = { hp: 6, atk: 126, def: 0, spa: 126, spd: 0, spe: 252 };
        const party = team.map(([species, gem], j) => {
          const c = createCreature({ species, level: 90, uid: j + 1, rng, moves: bestMoves(species, 90), evs });
          c.heldItem = gem;
          c.friendship = 255;
          return c;
        });
        const player = new BalancePlayer(new Map(), { seed: i + 1 });
        const bag = { prism_bracelet: 1, max_potion: 6, revive: 4 };
        const result = player.play(trainerBattle({ party, bag }, info(ai), trainerTeam(memberSpecs(orion.team), rng), trainerRules('hail', 'refuge')));
        if (result.outcome === 'win') wins += 1;
      }
      return wins / 60;
    };
    const perfect = rate('perfect');
    expect(perfect).toBeGreaterThan(0.05);
    expect(perfect).toBeLessThan(rate('champion') - 0.1);
  });
});
