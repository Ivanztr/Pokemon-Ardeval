import { describe, expect, it } from 'vitest';
import { createBattler, effectiveSpeed } from '../../src/core/battle/battler';
import {
  attemptCapture,
  captureProbability,
  captureValue,
  shakeThreshold,
  statusCatchBonus,
} from '../../src/core/battle/capture';
import { baseDamage, calcDamage, confusionDamage } from '../../src/core/battle/damage';
import { fleeChance, fleeOdds } from '../../src/core/battle/flee';
import {
  accuracyStageMultiplier,
  applyStage,
  changeStage,
  critChance,
  emptyStages,
  stageMessage,
  statStageMultiplier,
} from '../../src/core/battle/stages';
import { inflictStatus, statusBlockReason, statusDamage } from '../../src/core/battle/status';
import { takesWeatherDamage, weatherDamageMultiplier } from '../../src/core/battle/weather';
import { getMove } from '../../src/data';
import { Rng } from '../../src/core/rng';
import { ScriptedRng, mon } from './helpers';

const NO_SCREENS = { reflect: 0, light: 0 };

/**
 * Salamèche (Feu) niv. 50 contre Bulbizarre (Plante/Poison) niv. 50, IV 31, EV 0, nature neutre :
 * Atq 72 contre Déf 69, Atq Spé 80 contre Déf Spé 85.
 */
function duel(moveId: string, extra: Partial<Parameters<typeof calcDamage>[0]> = {}) {
  const attacker = createBattler('player', mon(4, 50));
  const defender = createBattler('foe', mon(1, 50));
  return {
    attacker,
    defender,
    run: (more: Partial<Parameters<typeof calcDamage>[0]> = {}) =>
      calcDamage({
        attacker,
        defender,
        move: getMove(moveId),
        weather: null,
        screens: NO_SCREENS,
        rng: new ScriptedRng(),
        ...extra,
        ...more,
      }),
  };
}

describe('stages', () => {
  it('suivent (2+n)/2 et 2/(2−n) pour les stats', () => {
    expect(statStageMultiplier(0)).toBe(1);
    expect(statStageMultiplier(1)).toBe(1.5);
    expect(statStageMultiplier(6)).toBe(4);
    expect(statStageMultiplier(-1)).toBeCloseTo(2 / 3);
    expect(statStageMultiplier(-6)).toBe(0.25);
    expect(statStageMultiplier(9)).toBe(4);
  });

  it('suivent (3+n)/3 et 3/(3−n) pour la précision et l’esquive', () => {
    expect(accuracyStageMultiplier(6)).toBe(3);
    expect(accuracyStageMultiplier(-6)).toBeCloseTo(1 / 3);
    expect(accuracyStageMultiplier(1)).toBeCloseTo(4 / 3);
  });

  it('restent entre −6 et +6', () => {
    const stages = emptyStages();
    expect(changeStage(stages, 'atk', 4)).toBe(4);
    expect(changeStage(stages, 'atk', 4)).toBe(2);
    expect(changeStage(stages, 'atk', 1)).toBe(0);
    expect(stages.atk).toBe(6);
    expect(changeStage(stages, 'eva', -9)).toBe(-6);
    expect(applyStage(100, -6)).toBe(25);
  });

  it('ont des messages gradués', () => {
    expect(stageMessage('atk', 'Salamèche', 1, 1)).toBe("L'Attaque de Salamèche monte !");
    expect(stageMessage('def', 'X', -2, -2)).toBe('La Défense de X baisse beaucoup !');
    expect(stageMessage('spe', 'X', 2, 0)).toBe('La Vitesse de X ne peut plus monter !');
  });

  it('donnent un critique à 1/24 sans bonus', () => {
    expect(critChance(0)).toBeCloseTo(1 / 24);
    expect(critChance(1)).toBe(1 / 8);
    expect(critChance(3)).toBe(1);
  });
});

describe('formule de dégâts', () => {
  it('calcule la base du cahier des charges', () => {
    // floor(floor(floor(2×50/5+2)×40×74/72)/50)+2 = floor(904/50)+2 = 20
    expect(baseDamage(50, 40, 74, 72)).toBe(20);
  });

  it('applique STAB, efficacité et aléatoire maximal', () => {
    // floor(floor(22×40×80/85)/50)+2 = 18 ; × 1,5 (STAB) = 27 ; × 2 (Feu sur Plante) = 54
    const r = duel('ember_flick').run();
    expect(r).toMatchObject({ damage: 54, effectiveness: 2, crit: false, moveType: 'fire' });
  });

  it('applique le facteur aléatoire minimal 0,85', () => {
    const rng = new ScriptedRng();
    rng.intFn = (min) => min;
    expect(duel('ember_flick').run({ rng }).damage).toBe(44); // 15 → 22 → 44
  });

  it('multiplie par 1,5 en cas de critique', () => {
    expect(duel('ember_flick').run({ crit: true }).damage).toBe(80); // 18 → 27 → 40 → 80
  });

  it('divise par deux les dégâts physiques d’un lanceur brûlé', () => {
    const d = duel('blazing_bite');
    // floor(floor(22×65×72/69)/50)+2 = 31 → 46 → 92
    expect(d.run().damage).toBe(92);
    d.attacker.creature.status = 'brn';
    expect(d.run().damage).toBe(46);
    expect(duel('ember_flick').run({}).damage).toBe(54);
  });

  it('tient compte des stages et les ignore en partie sur un critique', () => {
    const d = duel('blazing_bite');
    d.attacker.stages.atk = 2;
    expect(d.run().damage).toBe(182); // 61 → 91 → 182
    d.attacker.stages.atk = 0;
    d.defender.stages.def = 6;
    expect(d.run({ crit: true }).damage).toBe(138); // la hausse de Défense est ignorée : 31 → 46 → 69 → 138
  });

  it('applique les écrans sauf sur un critique', () => {
    const d = duel('blazing_bite');
    expect(d.run({ screens: { reflect: 3, light: 0 } }).damage).toBe(44); // 31 → 15 → 22 → 44
    expect(d.run({ screens: { reflect: 0, light: 3 } }).damage).toBe(92);
    expect(d.run({ screens: { reflect: 3, light: 0 }, crit: true }).damage).toBe(138);
  });

  it('applique la météo', () => {
    expect(weatherDamageMultiplier('sun', 'fire')).toBe(1.5);
    expect(weatherDamageMultiplier('rain', 'fire')).toBe(0.5);
    expect(weatherDamageMultiplier('rain', 'water')).toBe(1.5);
    expect(weatherDamageMultiplier('sand', 'fire')).toBe(1);
    expect(duel('blazing_bite').run({ weather: 'sun' }).damage).toBe(138);
    expect(duel('blazing_bite').run({ weather: 'rain' }).damage).toBe(44); // 31 → 15 → 22 → 44
  });

  it('donne +50 % de Déf. Spé aux Roche sous le sable', () => {
    const attacker = createBattler('player', mon(7, 50));
    const defender = createBattler('foe', mon(74, 50));
    const base = { attacker, defender, move: getMove('squirt'), screens: NO_SCREENS, rng: new ScriptedRng() };
    const clear = calcDamage({ ...base, weather: null }).damage;
    const sand = calcDamage({ ...base, weather: 'sand' }).damage;
    expect(sand).toBeLessThan(clear);
  });

  it('ne fait rien sur une immunité et au moins 1 PV sinon', () => {
    const attacker = createBattler('player', mon(50, 50));
    const flyer = createBattler('foe', mon(16, 50));
    const r = calcDamage({
      attacker,
      defender: flyer,
      move: getMove('major_quake'),
      weather: null,
      screens: NO_SCREENS,
      rng: new ScriptedRng(),
    });
    expect(r).toMatchObject({ damage: 0, effectiveness: 0 });
    const weak = createBattler('player', mon(129, 1));
    const wall = createBattler('foe', mon(80, 100));
    const tiny = calcDamage({
      attacker: weak,
      defender: wall,
      move: getMove('squirt'),
      weather: null,
      screens: NO_SCREENS,
      rng: new ScriptedRng(),
    });
    expect(tiny.damage).toBe(1);
  });

  it('ajoute 10 % pendant un Éveil Forcé', () => {
    const d = duel('ember_flick');
    d.attacker.forced = true;
    expect(d.run().damage).toBe(59); // 54 × 1,1
  });

  it('inflige les dégâts de confusion à 40 de puissance', () => {
    const b = createBattler('player', mon(4, 50));
    // Atq 72 contre Déf 63 : floor(floor(22×40×72/63)/50)+2 = floor(1005/50)+2 = 22
    expect(confusionDamage(b)).toBe(baseDamage(50, 40, 72, 63));
  });
});

describe('statuts', () => {
  it('respectent les immunités de type', () => {
    const fire = createBattler('foe', mon(4, 20));
    const electric = createBattler('foe', mon(25, 20));
    const ghostPoison = createBattler('foe', mon(92, 20));
    const grass = createBattler('foe', mon(1, 20));
    expect(statusBlockReason(fire, 'brn', null, null)).toBe('immune');
    expect(statusBlockReason(electric, 'par', null, null)).toBe('immune');
    expect(statusBlockReason(ghostPoison, 'psn', null, null)).toBe('immune');
    expect(statusBlockReason(ghostPoison, 'tox', null, null)).toBe('immune');
    expect(statusBlockReason(grass, 'slp', null, getMove('slumber_pollen'))).toBe('immune');
    expect(statusBlockReason(grass, 'slp', null, getMove('spiral_gaze'))).toBeNull();
  });

  it('ne se cumulent pas', () => {
    const b = createBattler('foe', mon(19, 20));
    inflictStatus(b, 'par', new Rng(1));
    expect(statusBlockReason(b, 'par', null, null)).toBe('already');
    expect(statusBlockReason(b, 'brn', null, null)).toBe('hasOther');
  });

  it('durent 1 à 3 tours de sommeil', () => {
    const rng = new Rng(3);
    for (let i = 0; i < 50; i += 1) {
      const b = createBattler('foe', mon(19, 20));
      inflictStatus(b, 'slp', rng);
      expect(b.creature.sleepTurns).toBeGreaterThanOrEqual(1);
      expect(b.creature.sleepTurns).toBeLessThanOrEqual(3);
    }
  });

  it('infligent 1/16, 1/8 et n/16 des PV max en fin de tour', () => {
    const b = createBattler('foe', mon(1, 50)); // 120 PV
    b.creature.status = 'brn';
    expect(statusDamage(b)).toBe(7);
    b.creature.status = 'psn';
    expect(statusDamage(b)).toBe(15);
    b.creature.status = 'tox';
    b.volatile.toxicCounter = 1;
    expect([statusDamage(b), statusDamage(b), statusDamage(b)]).toEqual([7, 15, 22]);
  });

  it('divisent la Vitesse par deux avec la paralysie', () => {
    const b = createBattler('player', mon(25, 50));
    const speed = effectiveSpeed(b);
    b.creature.status = 'par';
    expect(effectiveSpeed(b)).toBe(Math.floor(speed / 2));
  });
});

describe('météo', () => {
  it('épargne Roche, Sol et Acier sous le sable, et Glace sous la grêle', () => {
    const rock = createBattler('foe', mon(74, 20));
    const ground = createBattler('foe', mon(50, 20));
    const normal = createBattler('foe', mon(19, 20));
    expect(takesWeatherDamage(rock, 'sand')).toBe(false);
    expect(takesWeatherDamage(ground, 'sand')).toBe(false);
    expect(takesWeatherDamage(normal, 'sand')).toBe(true);
    expect(takesWeatherDamage(normal, 'hail')).toBe(true);
    expect(takesWeatherDamage(normal, 'sun')).toBe(false);
  });
});

describe('capture', () => {
  const base = { maxHp: 100, hp: 100, catchRate: 45, ballMultiplier: 1, status: null };

  it('suit la formule officielle', () => {
    expect(captureValue(base)).toBe(15);
    expect(captureValue({ ...base, hp: 1 })).toBe(44);
    expect(captureValue({ ...base, hp: 1, status: 'slp' })).toBe(88);
    expect(captureValue({ ...base, hp: 1, status: 'slp', ballMultiplier: 2 })).toBe(178);
    expect(shakeThreshold(15)).toBe(32274);
    expect(shakeThreshold(255)).toBe(65536);
  });

  it('donne les bons bonus de statut', () => {
    expect(statusCatchBonus('slp')).toBe(2);
    expect(statusCatchBonus('frz')).toBe(2);
    expect(statusCatchBonus('par')).toBe(1.5);
    expect(statusCatchBonus('brn')).toBe(1.5);
    expect(statusCatchBonus('tox')).toBe(1.5);
    expect(statusCatchBonus(null)).toBe(1);
  });

  it('a des chances qui montent quand les PV baissent', () => {
    const full = captureProbability(base);
    const low = captureProbability({ ...base, hp: 1 });
    expect(full).toBeCloseTo(0.0588, 3);
    expect(low).toBeGreaterThan(full);
    expect(captureProbability({ ...base, guaranteed: true })).toBe(1);
  });

  it('montre 0 à 3 secousses', () => {
    const rng = new Rng(11);
    const seen = new Set<number>();
    let caught = 0;
    for (let i = 0; i < 2000; i += 1) {
      const r = attemptCapture(base, rng);
      expect(r.shakes).toBeGreaterThanOrEqual(0);
      expect(r.shakes).toBeLessThanOrEqual(3);
      if (r.caught) {
        caught += 1;
        expect(r.shakes).toBe(3);
      }
      seen.add(r.shakes);
    }
    expect([...seen].sort()).toEqual([0, 1, 2, 3]);
    expect(caught / 2000).toBeGreaterThan(0.03);
    expect(caught / 2000).toBeLessThan(0.09);
  });
});

describe('fuite', () => {
  it('réussit toujours si l’on est plus rapide', () => {
    expect(fleeChance(100, 50, 1)).toBe(1);
    expect(fleeChance(50, 50, 1)).toBe(1);
  });

  it('suit F = floor(A×128/B) + 30×C', () => {
    expect(fleeOdds(50, 100, 1)).toBe(94);
    expect(fleeOdds(50, 100, 3)).toBe(154);
    expect(fleeChance(10, 200, 1)).toBeCloseTo(36 / 256);
  });
});
