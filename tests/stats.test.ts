import { describe, expect, it } from 'vitest';
import { NATURES, getNature } from '../src/data';
import { Rng } from '../src/core/rng';
import { natureTenths } from '../src/core/stats/natures';
import {
  EV_MAX_PER_STAT,
  EV_MAX_TOTAL,
  addEvs,
  calcHp,
  calcOtherStat,
  calcStats,
  randomIvs,
  sumStats,
  zeroStats,
} from '../src/core/stats/stats';

describe('formule des stats (génération 3+)', () => {
  it('calcule les PV', () => {
    // floor((2×108 + 24 + floor(74/4)) × 78 / 100) + 78 + 10 = floor(258 × 0,78) + 88 = 201 + 88
    expect(calcHp(108, 24, 74, 78)).toBe(289);
    // Niveau 1, tout à 0 : floor(2 × 45 × 1 / 100) + 1 + 10 = 0 + 11
    expect(calcHp(45, 0, 0, 1)).toBe(11);
    // Niveau 100, IV 31, EV 252 : floor((2×100 + 31 + 63) × 100 / 100) + 110 = 294 + 110
    expect(calcHp(100, 31, 252, 100)).toBe(404);
  });

  it('calcule les autres stats avec la nature', () => {
    // floor((2×130 + 12 + floor(195/4)) × 78 / 100) + 5 = floor(320 × 0,78) + 5 = 249 + 5 = 254
    expect(calcOtherStat(130, 12, 195, 78, 10)).toBe(254);
    expect(calcOtherStat(130, 12, 195, 78, 11)).toBe(279); // floor(254 × 1,1) = floor(279,4)
    expect(calcOtherStat(130, 12, 195, 78, 9)).toBe(228); // floor(254 × 0,9) = floor(228,6)
    // floor((2×80 + 16 + floor(48/4)) × 78 / 100) + 5 = floor(188 × 0,78) + 5 = 146 + 5 = 151 ; × 0,9 = 135
    expect(calcOtherStat(80, 16, 48, 78, 9)).toBe(135);
  });

  it('applique la nature aux bonnes stats et jamais aux PV', () => {
    const fiery = getNature('fiery'); // Atq +, Déf −
    expect(natureTenths(fiery, 'atk')).toBe(11);
    expect(natureTenths(fiery, 'def')).toBe(9);
    expect(natureTenths(fiery, 'spe')).toBe(10);
    expect(natureTenths(fiery, 'hp')).toBe(10);
    const base = { hp: 50, atk: 50, def: 50, spa: 50, spd: 50, spe: 50 };
    const ivs = zeroStats();
    const neutral = calcStats(base, ivs, zeroStats(), 50, getNature('balanced'));
    const boosted = calcStats(base, ivs, zeroStats(), 50, fiery);
    expect(boosted.hp).toBe(neutral.hp);
    expect(boosted.atk).toBe(Math.floor((neutral.atk * 11) / 10));
    expect(boosted.def).toBe(Math.floor((neutral.def * 9) / 10));
    expect(boosted.spa).toBe(neutral.spa);
  });

  it('a 25 natures dont 5 neutres', () => {
    expect(NATURES).toHaveLength(25);
    expect(NATURES.filter((n) => n.up === null)).toHaveLength(5);
  });
});

describe('IV et EV', () => {
  it('tire des IV entre 0 et 31, de façon reproductible', () => {
    const a = randomIvs(new Rng(42));
    const b = randomIvs(new Rng(42));
    expect(a).toEqual(b);
    for (let seed = 0; seed < 200; seed++) {
      for (const v of Object.values(randomIvs(new Rng(seed)))) {
        expect(v).toBeGreaterThanOrEqual(0);
        expect(v).toBeLessThanOrEqual(31);
      }
    }
  });

  it('plafonne les EV à 252 par stat', () => {
    const { evs, gained } = addEvs({ ...zeroStats(), atk: 250 }, { atk: 3 });
    expect(evs.atk).toBe(EV_MAX_PER_STAT);
    expect(gained.atk).toBe(2);
  });

  it('plafonne les EV à 510 au total', () => {
    const start = { hp: 252, atk: 252, def: 4, spa: 0, spd: 0, spe: 0 };
    expect(sumStats(start)).toBe(508);
    const { evs, gained } = addEvs(start, { def: 2, spe: 3 });
    expect(sumStats(evs)).toBe(EV_MAX_TOTAL);
    expect(gained.def).toBe(2);
    expect(gained.spe).toBe(0);
  });

  it('ignore les gains négatifs', () => {
    const { evs } = addEvs(zeroStats(), { atk: -5 });
    expect(evs.atk).toBe(0);
  });
});
