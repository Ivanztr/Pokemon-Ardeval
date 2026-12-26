import { describe, expect, it } from 'vitest';
import { GROWTH_RATES } from '../src/data/schema';
import {
  expForLevel,
  expYield,
  levelForExp,
  levelProgress,
  maxExp,
  sharedExp,
} from '../src/core/stats/experience';

describe("courbes d'expérience", () => {
  it('donne les valeurs de référence', () => {
    expect([2, 50, 100].map((l) => expForLevel('fast', l))).toEqual([6, 100000, 800000]);
    expect([2, 50, 100].map((l) => expForLevel('medium_fast', l))).toEqual([8, 125000, 1000000]);
    expect([2, 50, 100].map((l) => expForLevel('medium_slow', l))).toEqual([9, 117360, 1059860]);
    expect([2, 50, 100].map((l) => expForLevel('slow', l))).toEqual([10, 156250, 1250000]);
  });

  it('commence à 0 au niveau 1 pour toutes les courbes', () => {
    for (const rate of GROWTH_RATES) expect(expForLevel(rate, 1)).toBe(0);
  });

  it('est strictement croissante et réversible', () => {
    for (const rate of GROWTH_RATES) {
      for (let level = 1; level <= 100; level++) {
        const exp = expForLevel(rate, level);
        expect(levelForExp(rate, exp)).toBe(level);
        if (level < 100) {
          expect(expForLevel(rate, level + 1)).toBeGreaterThan(exp);
          expect(levelForExp(rate, expForLevel(rate, level + 1) - 1)).toBe(level);
        }
      }
    }
  });

  it('plafonne au niveau 100', () => {
    for (const rate of GROWTH_RATES) {
      expect(levelForExp(rate, maxExp(rate) * 2)).toBe(100);
      expect(expForLevel(rate, 150)).toBe(maxExp(rate));
    }
  });

  it('mesure la progression dans le niveau', () => {
    const start = expForLevel('medium_fast', 10);
    const p = levelProgress('medium_fast', 10, start + 100);
    expect(p.current).toBe(100);
    expect(p.needed).toBe(1331 - 1000);
    expect(levelProgress('slow', 100, maxExp('slow')).ratio).toBe(1);
  });
});

describe('XP gagnée', () => {
  it('applique floor((XP_base × niveau) / 7) contre une créature sauvage', () => {
    expect(expYield(64, 10, false)).toBe(91); // floor(640 / 7)
  });

  it('applique le bonus ×1,5 contre un dresseur', () => {
    expect(expYield(64, 10, true)).toBe(137); // floor(960 / 7)
    expect(expYield(45, 7, true)).toBe(67); // floor(472,5 / 7) = floor(67,5)
  });

  it('partage entre les participants, avec au moins 1 point', () => {
    expect(sharedExp(137, 1)).toBe(137);
    expect(sharedExp(137, 2)).toBe(68);
    expect(sharedExp(5, 6)).toBe(1);
    expect(sharedExp(0, 2)).toBe(0);
    expect(sharedExp(10, 0)).toBe(0);
  });
});
