import { describe, expect, it } from 'vitest';
import {
  createSafariFoe,
  playSafariTurn,
  safariCatchRate,
  safariFleeThreshold,
  type SafariFoe,
} from '../src/core/battle/safari';
import { Rng } from '../src/core/rng';
import {
  CONTEST_LUCK_MAX,
  CONTEST_RIVAL_MAX,
  CONTEST_RIVAL_MIN,
  CONTEST_RIVALS,
  contestAppeal,
  runContest,
} from '../src/core/world/contest';
import { mon } from './battle/helpers';

const foe = (catchRate: number, speed = 50): SafariFoe => ({ ...createSafariFoe(mon(16, 20), catchRate), speed });

describe('Réserve Safari', () => {
  it('Caillou double le taux de capture, Appât le divise par deux (entre 1 et 255)', () => {
    expect(safariCatchRate(foe(45))).toBe(45);
    expect(safariCatchRate({ ...foe(45), angry: 2 })).toBe(90);
    expect(safariCatchRate({ ...foe(45), eating: 2 })).toBe(22);
    expect(safariCatchRate({ ...foe(200), angry: 1 })).toBe(255);
    expect(safariCatchRate({ ...foe(1), eating: 1 })).toBe(1);
  });

  it('fuite : 2 × Vitesse sur 256, doublée par le Caillou, divisée par 4 par l’Appât', () => {
    expect(safariFleeThreshold(foe(45, 50))).toBe(100);
    expect(safariFleeThreshold({ ...foe(45, 50), angry: 1 })).toBe(200);
    expect(safariFleeThreshold({ ...foe(45, 50), eating: 1 })).toBe(25);
    expect(safariFleeThreshold(foe(45, 200))).toBe(255);
    expect(safariFleeThreshold({ ...foe(45, 100), angry: 1 })).toBe(255);
  });

  it('fuir termine la rencontre sans tirage', () => {
    const turn = playSafariTurn(foe(45), 'run', 30, new Rng(1));
    expect(turn.outcome).toBe('run');
    expect(turn.capture).toBeNull();
  });

  it('le Caillou énerve 1 à 5 tours et calme l’appétit ; l’Appât fait l’inverse', () => {
    for (let seed = 1; seed <= 30; seed++) {
      const target = { ...foe(45, 0), eating: 3 };
      const rock = playSafariTurn(target, 'rock', 30, new Rng(seed));
      expect(rock.mood).toBe('angry');
      expect(target.eating).toBe(0);
      expect(target.angry).toBeGreaterThanOrEqual(0);
      expect(target.angry).toBeLessThanOrEqual(4);
      const bait = playSafariTurn(target, 'bait', 30, new Rng(seed + 100));
      expect(bait.mood).toBe('eating');
      expect(target.angry).toBe(0);
      expect(target.eating).toBeGreaterThanOrEqual(0);
    }
  });

  it('une créature lente (Vitesse 0) ne fuit jamais', () => {
    for (let seed = 1; seed <= 50; seed++) {
      expect(playSafariTurn(foe(45, 0), 'bait', 30, new Rng(seed)).outcome).toBe('continue');
    }
  });

  it('la dernière Sphère ratée met fin à la rencontre', () => {
    let misses = 0;
    for (let seed = 1; seed <= 40; seed++) {
      const turn = playSafariTurn(foe(3, 0), 'ball', 1, new Rng(seed));
      if (turn.capture?.caught) {
        expect(turn.outcome).toBe('caught');
      } else {
        misses++;
        expect(turn.outcome).toBe('noBalls');
      }
    }
    expect(misses).toBeGreaterThan(0);
  });

  it('un taux de capture élevé attrape souvent', () => {
    let caught = 0;
    for (let seed = 1; seed <= 200; seed++) {
      if (playSafariTurn(foe(255, 0), 'ball', 30, new Rng(seed)).outcome === 'caught') caught++;
    }
    expect(caught).toBeGreaterThan(60);
  });
});

describe('Concours de beauté de Fleurville', () => {
  it('charme = Amitié/255 × 50 + Niveau/100 × 20 + chance', () => {
    expect(contestAppeal(255, 100, CONTEST_LUCK_MAX)).toBe(100);
    expect(contestAppeal(0, 0, 0)).toBe(0);
    expect(contestAppeal(70, 5, 0)).toBe(15);
    expect(contestAppeal(255, 50, 10)).toBe(70);
  });

  it('il faut battre strictement les trois rivaux', () => {
    for (let seed = 1; seed <= 100; seed++) {
      const result = runContest(150, 40, new Rng(seed));
      expect(result.rivals.map((r) => r.name)).toEqual([...CONTEST_RIVALS]);
      for (const r of result.rivals) {
        expect(r.score).toBeGreaterThanOrEqual(CONTEST_RIVAL_MIN);
        expect(r.score).toBeLessThanOrEqual(CONTEST_RIVAL_MAX);
      }
      expect(result.won).toBe(result.rivals.every((r) => r.score < result.score));
    }
  });

  it('un Pokémon choyé gagne presque toujours, un Pokémon négligé presque jamais', () => {
    let pampered = 0;
    let neglected = 0;
    for (let seed = 1; seed <= 200; seed++) {
      if (runContest(255, 100, new Rng(seed)).won) pampered++;
      if (runContest(0, 5, new Rng(seed)).won) neglected++;
    }
    expect(pampered).toBeGreaterThan(180);
    expect(neglected).toBeLessThan(10);
  });
});
