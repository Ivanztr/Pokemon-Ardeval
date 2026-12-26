/**
 * Éveil Prisme, Éveil Forcé et talents : les 15 formes et les 14 talents, un par un (phase 9).
 * Les cas généraux (Amitié, Bracelet, ordre du tour) sont dans engine.test.ts.
 */
import { describe, expect, it } from 'vitest';
import { ABILITIES, AWAKENINGS, getAbility, getCreature, getMove, getNature } from '../../src/data';
import type { MoveData, Weather } from '../../src/data/schema';
import { abilityId, battlerBaseStats, createBattler } from '../../src/core/battle/battler';
import { abilityPowerMultiplier, calcDamage, rollCritical, stabFor } from '../../src/core/battle/damage';
import { canAct, checkAccuracy } from '../../src/core/battle/moves/checks';
import { statusBlockReason } from '../../src/core/battle/status';
import type { Battler } from '../../src/core/battle/types';
import { maxHp } from '../../src/core/creature/instance';
import { calcStats } from '../../src/core/stats/stats';
import { IV31, ScriptedRng, battle, messages, mon, trainer, turn } from './helpers';

const awakened = (id: string, options: { level?: number; moves?: string[]; nature?: string; foe?: number; foeMoves?: string[] } = {}) => {
  const form = AWAKENINGS.find((a) => a.id === id)!;
  const hero = mon(form.species, options.level ?? 50, { moves: options.moves ?? ['stiffen'], heldItem: form.gem.itemId, friendship: 255, nature: options.nature });
  const b = battle({ party: [hero, mon(19, 50)], foes: [mon(options.foe ?? 143, 50, { moves: options.foeMoves ?? ['stiffen'] })], bag: { prism_bracelet: 1 } });
  const events = b.engine.submitAction({ kind: 'move', index: 0, awaken: true });
  return { form, hero, engine: b.engine, events };
};

const damage = (attacker: Battler, defender: Battler, moveId: string, weather: Weather | null = null) =>
  calcDamage({ attacker, defender, move: getMove(moveId), weather, screens: { reflect: 0, light: 0 }, rng: new ScriptedRng(), crit: false }).damage;

const withAbility = (species: number, ability: string | null, level = 50): Battler => {
  const b = createBattler('player', mon(species, level));
  b.ability = ability;
  return b;
};
const foe = (species = 143, ability: string | null = null): Battler => {
  const b = createBattler('foe', mon(species, 50));
  b.ability = ability;
  return b;
};

describe('les 15 formes Éveillées', () => {
  it.each(AWAKENINGS.map((a) => [a.name, a.id] as const))('%s : stats, types et talent recalculés, PV inchangés', (_name, id) => {
    const { form, hero, engine } = awakened(id);
    const b = engine.active('player');
    const base = form.baseStats;
    const expected = calcStats(base, IV31, hero.evs, hero.level, getNature(hero.nature));
    expect(battlerBaseStats(b)).toEqual(expected);
    expect(b.types).toEqual(form.types);
    expect(b.ability).toBe(form.ability);
    expect(hero.hp).toBe(maxHp(hero));
    expect(expected.hp).toBe(maxHp(hero));
  });

  it.each(AWAKENINGS.map((a) => [a.name, a.id] as const))('%s : forme normale au K.O.', (_name, id) => {
    const { hero, engine } = awakened(id);
    hero.hp = 1;
    // Le poison grave achève le porteur en fin de tour, quel que soit son talent.
    hero.status = 'tox';
    const events = engine.submitAction({ kind: 'move', index: 0 });
    expect(events.some((e) => e.kind === 'revert')).toBe(true);
    const b = engine.active('player');
    expect(b.awakening).toBeNull();
    expect(b.ability).toBeNull();
    expect(b.types).toEqual(getCreature(hero.species).types);
  });
});

describe('règles de l’Éveil', () => {
  it('un seul par combat et par camp, même avec deux Gemmes', () => {
    const gem = (id: string) => AWAKENINGS.find((a) => a.id === id)!.gem.itemId;
    const first = mon(6, 50, { moves: ['stiffen'], heldItem: gem('pyroram_forge'), friendship: 255 });
    const second = mon(130, 50, { moves: ['stiffen'], heldItem: gem('abysspike_awakened'), friendship: 255 });
    const { engine } = battle({ party: [first, second], foes: [mon(143, 50, { moves: ['stiffen'] })], bag: { prism_bracelet: 1 } });
    turn(engine, 0, true);
    engine.submitAction({ kind: 'switch', partyIndex: 1 });
    expect(engine.playerAwakenOption().visible).toBe(false);
    turn(engine, 0, true);
    expect(engine.active('player').awakening).toBeNull();
  });

  it('garde la forme quand le porteur quitte le terrain puis revient', () => {
    const { engine } = awakened('pyroram_forge');
    engine.submitAction({ kind: 'switch', partyIndex: 1 });
    expect(engine.active('player').awakening).toBeNull();
    engine.submitAction({ kind: 'switch', partyIndex: 0 });
    expect(engine.active('player').awakening?.id).toBe('pyroram_forge');
  });

  it('se termine avec le combat : la créature garde ses stats et son espèce', () => {
    const form = AWAKENINGS.find((a) => a.id === 'pyroram_forge')!;
    const hero = mon(6, 80, { moves: ['forge_hammer'], heldItem: form.gem.itemId, friendship: 200 });
    const before = maxHp(hero);
    const { engine } = battle({ party: [hero], foes: [mon(19, 3)], bag: { prism_bracelet: 1 } });
    turn(engine, 0, true);
    expect(engine.pending.kind).toBe('over');
    expect(hero.species).toBe(6);
    expect(hero.heldItem).toBe(form.gem.itemId);
    expect(maxHp(hero)).toBeGreaterThanOrEqual(before);
  });

  it('Éveil Forcé : +10 % de dégâts', () => {
    const plain = withAbility(150, null);
    const forced = withAbility(150, null);
    forced.forced = true;
    const base = damage(plain, foe(), 'mind_wave');
    expect(damage(forced, foe(), 'mind_wave')).toBe(Math.floor(base * 1.1));
  });

  it('Éveil Forcé : l’Amplificateur sert une seule fois, pour un seul Pokémon', () => {
    const { engine } = battle({
      party: [mon(143, 100, { moves: ['forge_hammer'] })],
      foes: [mon(94, 20, { moves: ['stiffen'] }), mon(6, 20, { moves: ['stiffen'] })],
      trainer: trainer('trainer', { hasAmplifier: true }),
    });
    const first = engine.submitAction({ kind: 'move', index: 0 });
    expect(first.filter((e) => e.kind === 'awaken')).toHaveLength(1);
    const second = engine.submitAction({ kind: 'move', index: 0 });
    expect(second.filter((e) => e.kind === 'awaken')).toHaveLength(0);
  });
});

describe('les 14 talents', () => {
  it('sont tous vérifiés ici', () => {
    expect(ABILITIES.map((a) => a.id).sort()).toEqual(
      [
        'mossy_mantle', 'brute_assault', 'blazing_dawn', 'brass_cannons', 'pure_affinity', 'true_aim', 'mind_mirror',
        'nacre_shell', 'misty_grip', 'mother_duo', 'sky_breath', 'abyssal_fury', 'unbending_heart', 'eternal_vigil',
      ].sort(),
    );
  });

  it('Manteau Moussu : Feu et Glace divisés par deux, rien d’autre', () => {
    const attacker = withAbility(143, null);
    for (const id of ['ember_flick', 'frost_bolt']) {
      expect(damage(attacker, foe(19, 'mossy_mantle'), id)).toBe(Math.floor(damage(attacker, foe(19), id) * 0.5));
    }
    expect(damage(attacker, foe(19, 'mossy_mantle'), 'squirt')).toBe(damage(attacker, foe(19), 'squirt'));
  });

  it('Assaut Brut : ×1,3 sur les attaques de contact seulement', () => {
    const user = withAbility(6, 'brute_assault');
    const contact = getMove('shoulder_bash');
    const distant = getMove('ember_flick');
    expect(contact.flags).toContain('contact');
    expect(distant.flags).not.toContain('contact');
    expect(abilityPowerMultiplier(user, foe(), contact)).toBe(1.3);
    expect(abilityPowerMultiplier(user, foe(), distant)).toBe(1);
  });

  it('Aube Ardente : soleil dès l’Éveil, sans limite de tours', () => {
    const { engine } = awakened('pyroram_solar');
    expect(engine.weather).toMatchObject({ type: 'sun', turns: null, source: 'ability' });
    for (let i = 0; i < 8; i++) turn(engine);
    expect(engine.weather?.type).toBe('sun');
  });

  it('Canons de Laiton : ×1,5 sur les attaques à canon', () => {
    const user = withAbility(9, 'brass_cannons');
    for (const id of ['squirt', 'tide_pulse', 'abyss_cannon', 'brass_salvo']) expect(abilityPowerMultiplier(user, foe(), getMove(id)), id).toBe(1.5);
    expect(abilityPowerMultiplier(user, foe(), getMove('shoulder_bash'))).toBe(1);
  });

  it('Affinité Pure : le bonus de même type passe de 1,5 à 2', () => {
    const user = withAbility(15, 'pure_affinity');
    expect(stabFor(user, foe(), 'bug')).toBe(2);
    expect(stabFor(withAbility(15, null), foe(), 'bug')).toBe(1.5);
    expect(stabFor(user, foe(), 'fire')).toBe(1);
  });

  it('Visée Parfaite : tout touche, dans les deux sens', () => {
    const { engine, rng } = battle({ party: [mon(18, 50, { moves: ['shoulder_bash'] })], foes: [mon(19, 50)] });
    (rng as ScriptedRng).intFn = (_min, max) => max;
    const [user, target] = [engine.active('player'), engine.active('foe')];
    const inaccurate = getMove('sky_bolt');
    expect(checkAccuracy(engine, user, target, inaccurate)).toBe('miss');
    user.ability = 'true_aim';
    expect(checkAccuracy(engine, user, target, inaccurate)).toBe('hit');
    expect(checkAccuracy(engine, target, user, inaccurate)).toBe('hit');
  });

  it('Esprit Miroir : copie le talent adverse, et ses effets', () => {
    const copy = withAbility(65, 'mind_mirror');
    expect(abilityId(copy, foe())).toBeNull();
    const brute = foe(6, 'brute_assault');
    expect(abilityId(copy, brute)).toBe('brute_assault');
    expect(abilityPowerMultiplier(copy, brute, getMove('shoulder_bash'))).toBe(1.3);
  });

  it('Coquille de Nacre : jamais de coup critique', () => {
    const rng = new ScriptedRng();
    rng.nextValue = 0;
    expect(rollCritical(withAbility(19, null), foe(80), getMove('shoulder_bash'), rng)).toBe(true);
    expect(rollCritical(withAbility(19, null), foe(80, 'nacre_shell'), getMove('shoulder_bash'), rng)).toBe(false);
  });

  it('Emprise Brumeuse : ni fuite ni changement', () => {
    const { engine } = battle({ party: [mon(18, 50), mon(19, 50)], foes: [mon(94, 5)] });
    expect([engine.switchBlock(), engine.fleeBlock()]).toEqual([null, null]);
    engine.active('foe').ability = 'misty_grip';
    expect(engine.switchBlock()).not.toBeNull();
    expect(engine.fleeBlock()).not.toBeNull();
  });

  it('Duo Maternel : un second coup à 25 % de puissance', () => {
    const { events, engine } = awakened('mopossum_awakened', { moves: ['shoulder_bash'] });
    expect(messages(events)).toContain('Le petit de Kangourex frappe aussi !');
    const hits = events.flatMap((e) => (e.kind === 'hp' && e.side === 'foe' ? [e.hp] : []));
    const target = engine.active('foe').creature;
    const first = maxHp(target) - hits[0]!;
    const second = hits[0]! - hits[1]!;
    expect(second).toBeGreaterThan(0);
    expect(second).toBeLessThan(first * 0.4);
    const effect = getAbility('mother_duo').effect;
    expect(effect).toMatchObject({ kind: 'parentalHit', secondHitMultiplier: 0.25 });
  });

  it('Souffle Céleste : Normal devient Vol, ×1,2', () => {
    const user = withAbility(127, 'sky_breath');
    const result = calcDamage({ attacker: user, defender: foe(), move: getMove('shoulder_bash'), weather: null, screens: { reflect: 0, light: 0 }, rng: new ScriptedRng() });
    expect(result.moveType).toBe('flying');
    expect(abilityPowerMultiplier(user, foe(), getMove('shoulder_bash'))).toBe(1.2);
    expect(abilityPowerMultiplier(user, foe(), getMove('ember_flick'))).toBe(1);
    // Vol touche les Spectre, que Normal ne touche pas.
    expect(damage(user, foe(94), 'shoulder_bash')).toBeGreaterThan(0);
    expect(damage(withAbility(127, null), foe(94), 'shoulder_bash')).toBe(0);
  });

  it('Fureur Abyssale : ignore les talents de la cible', () => {
    const shell = foe(3, 'mossy_mantle');
    const plain = damage(withAbility(130, null), foe(3), 'ember_flick');
    expect(damage(withAbility(130, null), shell, 'ember_flick')).toBeLessThan(plain);
    expect(damage(withAbility(130, 'abyssal_fury'), shell, 'ember_flick')).toBe(plain);
    const rng = new ScriptedRng();
    rng.nextValue = 0;
    expect(rollCritical(withAbility(130, 'abyssal_fury'), foe(80, 'nacre_shell'), getMove('shoulder_bash'), rng)).toBe(true);
  });

  it('Cœur Inflexible : la peur donne +1 en Vitesse', () => {
    const { engine } = battle({ party: [mon(150, 50)], foes: [mon(19, 50)] });
    const b = engine.active('player');
    b.ability = 'unbending_heart';
    b.volatile.flinch = true;
    expect(canAct(engine, b)).toBe(false);
    expect(b.stages.spe).toBe(1);
  });

  it('Veille Éternelle : le sommeil n’a pas de prise, les autres statuts si', () => {
    const target = foe(150, 'eternal_vigil');
    const user = withAbility(19, null);
    const sleep: MoveData = getMove('spiral_gaze');
    expect(statusBlockReason(target, 'slp', user, sleep)).toBe('immune');
    expect(statusBlockReason(target, 'par', user, sleep)).toBeNull();
  });
});
