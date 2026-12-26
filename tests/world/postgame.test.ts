/** Post-game : calendrier des revanches, Ligue revanche, Tour Aurore, équipes d'Orion, données. */
import { resolve } from 'node:path';
import { describe, expect, it } from 'vitest';
import { AWAKENINGS, CREATURES, STORY, TRAINERS, getCreature, getItem, getMachine, getMove, getTrainer } from '../../src/data';
import type { TrainerMemberData } from '../../src/data/schema';
import { BattleEngine } from '../../src/core/battle/engine';
import { memberSpecs, trainerInfo, trainerRules, trainerTeam } from '../../src/core/battle/setup';
import { createCreature } from '../../src/core/creature/instance';
import { Rng } from '../../src/core/rng';
import { drawTeam } from '../../src/core/world/drawn-team';
import { LEAGUE_REMATCH_IDS, leagueRunning, leagueWins, recordLeagueFight, startLeagueRun } from '../../src/core/world/league';
import {
  TOUR_COMPLETE_FLAG,
  TOUR_IDS,
  TOWER_MASTER_ID,
  dayKey,
  daysUntilRematch,
  recordRematchWin,
  rematchDelayText,
  rematchReady,
  rematchWins,
  weekKey,
  type Flags,
} from '../../src/core/world/rematch';
import {
  TOWER_LEVEL,
  TOWER_MASTER_FIGHT,
  TOWER_PRIZES,
  TOWER_SERIES,
  endTowerStreak,
  isMasterFight,
  maxPrizes,
  recordTowerWin,
  takePrize,
  towerBest,
  towerMasterWins,
  towerOpponent,
  towerParty,
  towerPoints,
  towerStreak,
} from '../../src/core/world/tower';
import { isKnownLook } from '../../src/systems/looks';
import { applyBattleResult } from '../../src/state/battle-outcome';
import { createNewGame } from '../../src/state/game-state';
import { loadMaps } from '../../scripts/lib/playthrough/load-maps';

const maps = loadMaps(resolve(import.meta.dirname, '../..'));
const orion = getTrainer('orion');
const pool = getTrainer('orion-revanche').pool!;

/** Attaques possibles à ce niveau : apprises par l'espèce ou ses formes d'avant, ou données par une DT. */
function legalMoves(species: number, level: number): Set<string> {
  const out = new Set<string>();
  for (let id: number | undefined = species; id !== undefined; id = CREATURES.find((c) => c.evolutions.some((e) => e.to === id))?.id) {
    for (const e of getCreature(id).learnset) if (e.level <= level) out.add(e.move);
  }
  for (const id of getCreature(species).machines) out.add(getMachine(id).move);
  return out;
}

function expectLegal(where: string, member: TrainerMemberData): void {
  const legal = legalMoves(member.species, member.level);
  expect(member.moves?.length ?? 0, where).toBeGreaterThan(0);
  expect(new Set(member.moves).size, `${where} : attaque en double`).toBe(member.moves!.length);
  for (const move of member.moves!) {
    expect(legal.has(move), `${where} : ${getCreature(member.species).name.fr} n’apprend pas ${getMove(move).name}`).toBe(true);
  }
  if (member.heldItem) expect(AWAKENINGS.find((a) => a.gem.itemId === member.heldItem)?.species, where).toBe(member.species);
  const evs = Object.values(member.evs ?? {});
  expect(evs.reduce((a, b) => a + b, 0), where).toBeLessThanOrEqual(510);
  for (const ev of evs) expect(ev, where).toBeLessThanOrEqual(252);
}

describe('Calendrier des revanches', () => {
  const at = (y: number, m: number, d: number, h = 12) => new Date(y, m - 1, d, h);

  it('compte les jours et les semaines à l’heure locale, du lundi au dimanche', () => {
    expect(dayKey(at(2026, 12, 25, 23))).toBe('2026-12-25');
    expect(weekKey(at(2026, 12, 21))).toBe(weekKey(at(2026, 12, 27, 23)));
    expect(weekKey(at(2026, 12, 27))).not.toBe(weekKey(at(2026, 12, 28, 0)));
    // Le 1er janvier 2027 est un vendredi : encore la semaine 53 de 2026.
    expect(weekKey(at(2027, 1, 1))).toBe('2026-W53');
    expect(weekKey(at(2027, 1, 4))).toBe('2027-W01');
  });

  it('une victoire par jour et par Champion', () => {
    const flags: Flags = {};
    const now = at(2026, 5, 6);
    expect(rematchReady(flags, 'tour-mila', 'day', now)).toBe(true);
    recordRematchWin(flags, 'tour-mila', 'day', now);
    expect(rematchReady(flags, 'tour-mila', 'day', at(2026, 5, 6, 23))).toBe(false);
    expect(rematchReady(flags, 'tour-elio', 'day', now)).toBe(true);
    expect(rematchReady(flags, 'tour-mila', 'day', at(2026, 5, 7, 0))).toBe(true);
    expect(rematchWins(flags, 'tour-mila')).toBe(1);
  });

  it('une victoire par semaine contre Léo et Orion', () => {
    const flags: Flags = {};
    recordRematchWin(flags, 'orion-revanche', 'week', at(2026, 5, 6));
    expect(rematchReady(flags, 'orion-revanche', 'week', at(2026, 5, 10))).toBe(false);
    expect(rematchReady(flags, 'orion-revanche', 'week', at(2026, 5, 11))).toBe(true);
    expect(daysUntilRematch('week', at(2026, 5, 6))).toBe(5);
    expect(rematchDelayText('week', at(2026, 5, 10))).toBe('Revanche possible dès demain.');
    expect(rematchDelayText('week', at(2026, 5, 9))).toBe('Revanche possible dans 2 jours.');
  });

  it('la Tournée est complète après les huit Champions, pas avant', () => {
    const flags: Flags = {};
    for (const [i, id] of TOUR_IDS.entries()) {
      expect(flags[TOUR_COMPLETE_FLAG]).toBeUndefined();
      recordRematchWin(flags, id, 'day', at(2026, 5, i + 1));
    }
    expect(flags[TOUR_COMPLETE_FLAG]).toBe(true);
  });
});

describe('Ligue revanche', () => {
  it('se gagne en cinq victoires, dans un seul défi', () => {
    const flags: Flags = {};
    expect(recordLeagueFight(flags, 'ligue2-vipera', true)).toBe('none');
    startLeagueRun(flags);
    expect(LEAGUE_REMATCH_IDS.map((id) => recordLeagueFight(flags, id, true))).toEqual(['continue', 'continue', 'continue', 'continue', 'won']);
    expect(leagueRunning(flags)).toBe(false);
    expect(leagueWins(flags)).toBe(1);
  });

  it('une défaite met fin au défi, et un nouveau défi remet les cinq en jeu', () => {
    const flags: Flags = { 'beat:ligue2-vipera': true, 'beat:vipera': true };
    startLeagueRun(flags);
    expect(flags['beat:ligue2-vipera']).toBeUndefined();
    expect(flags['beat:vipera']).toBe(true);
    expect(recordLeagueFight(flags, 'ligue2-vipera', false)).toBe('over');
    expect(leagueRunning(flags)).toBe(false);
    expect(leagueWins(flags)).toBe(0);
  });

  it('dans chaque salle, un seul membre et un seul sceau à la fois', () => {
    for (const id of LEAGUE_REMATCH_IDS) {
      const map = maps.get(id.replace('ligue2-', 'ligue-'))!;
      const members = map.objects.filter((o) => o.type === 'trainer');
      expect(members.map((o) => [o.type === 'trainer' && o.trainer, o.showIf])).toEqual([
        [id.replace('ligue2-', ''), '!flag:league:run'],
        [id, 'flag:league:run'],
      ]);
      expect(new Set(members.map((o) => `${o.x},${o.y}`)).size).toBe(1);
    }
  });
});

describe('Équipes du post-game', () => {
  const tour = TOUR_IDS.map(getTrainer);
  const league = LEAGUE_REMATCH_IDS.map(getTrainer);
  const levels = (list: typeof tour) => list.flatMap((t) => t.team.map((m) => m.level));

  it('toutes les attaques et Gemmes sont possibles', () => {
    for (const t of [...tour, ...league, ...TRAINERS.filter((x) => x.id.startsWith('leo-8')), getTrainer(TOWER_MASTER_ID), orion]) {
      for (const m of t.team) expectLegal(t.id, m);
    }
    for (const m of [...pool.members, ...pool.last]) expectLegal('réserve d’Orion', m);
  });

  it('Tournée : huit équipes de 6, niveaux 60 à 70, un Éveil sauf chez Ivan Ohm et Samira', () => {
    for (const t of tour) {
      expect(t.team, t.id).toHaveLength(6);
      expect(t.period, t.id).toBe('day');
      const gems = t.team.filter((m) => m.heldItem).length;
      expect(gems, t.id).toBe(['tour-ivan-ohm', 'tour-samira'].includes(t.id) ? 0 : 1);
      expect(t.hasBracelet, t.id).toBe(gems > 0);
    }
    expect([Math.min(...levels(tour)), Math.max(...levels(tour))]).toEqual([60, 70]);
    expect(TRAINERS.filter((t) => t.rematch).map((t) => t.rematch).sort()).toEqual([...TOUR_IDS].sort());
  });

  it('Ligue revanche : niveaux 70 à 75 ; Léo au niveau 72 avec son starter Éveillé', () => {
    expect([Math.min(...levels(league)), Math.max(...levels(league))]).toEqual([70, 75]);
    for (const s of [1, 4, 7]) {
      const leo = getTrainer(`leo-8-s${s}`);
      expect(leo.period).toBe('week');
      expect(leo.team.at(-1)).toMatchObject({ species: s + 2, level: 72 });
      expect(leo.team.at(-1)!.heldItem).toMatch(/^gem_/);
    }
  });

  it('Orion : l’équipe du cahier des charges, IV 31, aucun objet, IA parfaite', () => {
    expect(orion.team.map((m) => [m.species, m.level])).toEqual([[131, 80], [143, 82], [59, 82], [94, 83], [149, 84], [6, 85]]);
    expect(orion.team.every((m) => m.ivs === 31 && m.nature && m.evs)).toBe(true);
    expect(orion).toMatchObject({ ai: 'perfect', items: [], music: 'battle-orion', hasBracelet: true, hasAmplifier: false });
    expect(TRAINERS.filter((t) => t.music === 'battle-orion').map((t) => t.id)).toEqual(['orion']);
  });

  it('Orion ne dit que « … », puis une seule phrase', () => {
    const said: string[] = [];
    const walk = (value: unknown): void => {
      if (Array.isArray(value)) value.forEach(walk);
      else if (value && typeof value === 'object') {
        const step = value as { say?: string; text?: string | string[] };
        if (step.say === 'orion') said.push(...[step.text ?? ''].flat());
        Object.values(value).forEach(walk);
      }
    };
    walk(STORY.events);
    expect(said).toEqual(['…', 'Tu as fait ce que je n’ai pas eu le courage de faire. Merci.']);
    const again = getTrainer('orion-revanche');
    expect([...again.intro, ...again.defeat, ...again.after]).toEqual(['…', '…', '…']);
  });

  it('Orion change d’équipe à chaque revanche, son partenaire en dernier', () => {
    for (const seed of [7, 4242, 65535]) {
      const teams = Array.from({ length: 6 }, (_, wins) => drawTeam(pool, wins, seed));
      for (const [i, team] of teams.entries()) {
        expect(team).toHaveLength(6);
        expect(new Set(team.map((m) => m.species)).size).toBe(6);
        expect(team.at(-1)).toMatchObject({ species: 6, level: 85 });
        const next = teams[i + 1];
        if (next) expect(team.slice(0, 5).some((m) => next.slice(0, 5).some((n) => n.species === m.species))).toBe(false);
      }
      expect(drawTeam(pool, 3, seed)).toEqual(teams[3]);
    }
  });
});

describe('Tour Aurore', () => {
  it('ramène des copies de l’équipe au niveau 50, sans toucher aux originaux', () => {
    const low = createCreature({ species: 25, level: 12, uid: 1, rng: new Rng(1) });
    const high = createCreature({ species: 149, level: 80, uid: 2, rng: new Rng(2) });
    high.hp = 1;
    const copies = towerParty([low, high]);
    expect(copies.map((c) => c.level)).toEqual([TOWER_LEVEL, TOWER_LEVEL]);
    expect(copies[1]!.hp).toBeGreaterThan(1);
    expect(copies[1]!.moves.map((m) => m.id)).toEqual(high.moves.map((m) => m.id));
    expect([low.level, high.level, high.hp]).toEqual([12, 80, 1]);
  });

  it('compte les victoires d’affilée, le record et les points ; le Maître attend au 49e combat', () => {
    const flags: Flags = {};
    for (let n = 1; n <= TOWER_SERIES; n++) recordTowerWin(flags);
    expect([towerStreak(flags), towerPoints(flags)]).toEqual([7, 20]);
    while (towerStreak(flags) < TOWER_MASTER_FIGHT) recordTowerWin(flags);
    expect(towerMasterWins(flags)).toBe(1);
    expect([1, 48, 49, 50, 98].map(isMasterFight)).toEqual([false, false, true, false, true]);
    const points = towerPoints(flags);
    endTowerStreak(flags);
    expect([towerStreak(flags), towerBest(flags), towerPoints(flags)]).toEqual([0, 49, points]);
  });

  it('propose des adversaires variés, de plus en plus forts, aux attaques possibles', () => {
    const rng = new Rng(99);
    const force = (n: number) => {
      let sum = 0;
      for (let i = 0; i < 40; i++) {
        const foe = towerOpponent(n, rng);
        expect(isKnownLook(foe.look), foe.look).toBe(true);
        expect(new Set(foe.team.map((m) => m.species)).size).toBe(foe.team.length);
        for (const m of foe.team) {
          expect(m.level).toBe(TOWER_LEVEL);
          expect(getCreature(m.species).rarity).toBe('standard');
          expectLegal(`Tour, combat ${n}`, m);
        }
        sum += foe.team.reduce((s, m) => s + getCreature(m.species).bst, 0);
      }
      return sum / 40;
    };
    const steps = [1, 15, 29, 43].map(force);
    expect(steps).toEqual([...steps].sort((a, b) => a - b));
  });

  it('ne fait pas revenir le même adversaire dans une série', () => {
    const rng = new Rng(12);
    const met = new Set<string>();
    for (let n = 1; n <= TOWER_SERIES; n++) met.add(towerOpponent(n, rng, met).name);
    expect(met.size).toBe(TOWER_SERIES);
  });

  it('un combat de la Tour ne rapporte ni expérience, ni argent, ni conséquence', () => {
    const state = createNewGame('Test', new Rng(3));
    const original = createCreature({ species: 149, level: 90, uid: 1, rng: new Rng(4), moves: ['absolute_ray', 'major_quake'] });
    state.party = [original];
    const before = structuredClone(original);
    const money = state.player.money;
    const rng = new Rng(5);
    const rules = { ...trainerRules(), exhibition: true };
    const party = towerParty(state.party);
    const foe = getTrainer(TOWER_MASTER_ID);
    const engine = new BattleEngine({ rules, party, foes: trainerTeam(memberSpecs(foe.team), rng), trainer: trainerInfo(foe), playerHasBracelet: false, bag: {} }, rng);
    engine.start();
    for (let guard = 0; guard < 200 && engine.pending.kind !== 'over'; guard++) engine.submitAction({ kind: 'move', index: guard % 2 });
    const pending = engine.pending;
    expect(pending.kind).toBe('over');
    if (pending.kind !== 'over') return;
    applyBattleResult(state, pending.result, rules);
    expect(party[0]!.level).toBe(TOWER_LEVEL);
    expect(state.player.money).toBe(money);
    expect(state.party[0]).toEqual(before);
  });

  it('échange les points, une seule fois pour une DT', () => {
    const flags: Flags = { 'tower:points': 45 };
    const bag: Record<string, number> = {};
    const prize = (item: string) => TOWER_PRIZES.find((p) => p.item === item)!;
    expect(maxPrizes(flags, bag, prize('rare_candy'))).toBe(7);
    expect(takePrize(flags, bag, prize('DT48'), 1)).toBe(true);
    expect(takePrize(flags, bag, prize('DT48'), 1)).toBe(false);
    expect(takePrize(flags, bag, prize('rare_candy'), 5)).toBe(false);
    expect(takePrize(flags, bag, prize('rare_candy'), 4)).toBe(true);
    expect([bag.DT48, bag.rare_candy, towerPoints(flags)]).toEqual([1, 4, 1]);
    for (const p of TOWER_PRIZES) expect(getItem(p.item).name, p.item).toBeTruthy();
  });
});

describe('Mont Zénith', () => {
  const zone = ['mont-zenith-1', 'mont-zenith-2', 'mont-zenith-3'].map((id) => maps.get(id)!);

  it('trois parties sous la Grêle, visibilité réduite, sol glissant, défaite au refuge', () => {
    for (const map of zone) {
      expect(map).toMatchObject({ weather: 'hail', refuge: true });
      expect(map.effects).toEqual(expect.arrayContaining(['hail', 'blizzard']));
      expect(map.city).toBeNull();
    }
    // Le beau temps n'arrive qu'au sommet, une fois Orion vaincu.
    expect(zone.map((m) => m.calmIf)).toEqual([null, null, 'flag:pg:calm']);
  });

  it('un seul lit, dans le refuge', () => {
    const beds = [...zone, maps.get('refuge-zenith')!].flatMap((m) => m.objects.filter((o) => o.type === 'bed').map(() => m.id));
    expect(beds).toEqual(['refuge-zenith']);
  });
});
