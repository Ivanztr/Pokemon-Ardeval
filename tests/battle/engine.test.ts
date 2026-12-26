import { describe, expect, it } from 'vitest';
import { abilityId, createBattler } from '../../src/core/battle/battler';
import { calcDamage, rollCritical } from '../../src/core/battle/damage';
import { canAct, checkAccuracy } from '../../src/core/battle/moves/checks';
import { statusBlockReason } from '../../src/core/battle/status';
import { maxHp } from '../../src/core/creature/instance';
import { Rng } from '../../src/core/rng';
import { getAwakening, getMove } from '../../src/data';
import { createNewGame } from '../../src/state/game-state';
import { applyBattleResult } from '../../src/state/battle-outcome';
import { ScriptedRng, battle, messages, mon, trainer, turn } from './helpers';

const gem = (id: string): string => getAwakening(id).gem.itemId;

describe('déroulement d’un combat sauvage', () => {
  it('se gagne, donne de l’XP et de l’Amitié', () => {
    const hero = mon(4, 50, { moves: ['ember_flick'] });
    const foe = mon(1, 5, { moves: ['shoulder_bash'] });
    const { engine } = battle({ party: [hero], foes: [foe] });
    const exp = hero.exp;
    const friendship = hero.friendship;
    const log = turn(engine);
    expect(log).toContain('Salamèche utilise Flammèche !'.replace('Flammèche', getMove('ember_flick').name));
    expect(log).toContain('Bulbizarre sauvage est K.O. !');
    expect(engine.pending.kind).toBe('over');
    if (engine.pending.kind !== 'over') return;
    expect(engine.pending.result.outcome).toBe('win');
    expect(hero.exp).toBeGreaterThan(exp);
    expect(hero.friendship).toBe(friendship + 2);
    expect(hero.moves[0]?.pp).toBe(getMove('ember_flick').pp - 1);
  });

  it('se fuit et compte les tentatives', () => {
    const { engine } = battle({ party: [mon(25, 30, { moves: ['tingle'] })], foes: [mon(74, 5)] });
    expect(engine.fleeBlock()).toBeNull();
    const log = messages(engine.submitAction({ kind: 'flee' }));
    expect(log).toContain('Vous prenez la fuite !');
    expect(engine.pending.kind === 'over' && engine.pending.result.outcome).toBe('flee');
  });

  it('capture avec une Sphère et consomme la Sphère', () => {
    const foe = mon(19, 5);
    const { engine, bag } = battle({ party: [mon(4, 30)], foes: [foe], bag: { master_sphere: 1 } });
    const events = engine.submitAction({ kind: 'item', itemId: 'master_sphere', targetUid: foe.uid });
    expect(events.find((e) => e.kind === 'capture')).toMatchObject({ caught: true, shakes: 3 });
    expect(bag['master_sphere']).toBeUndefined();
    expect(engine.pending.kind === 'over' && engine.pending.result.caught).toBe(foe);
  });

  it('impose Lutte Désespérée sans PP (1/4 des PV max perdus)', () => {
    const hero = mon(19, 30, { moves: ['shoulder_bash'] });
    hero.moves[0]!.pp = 0;
    const { engine } = battle({ party: [hero], foes: [mon(143, 60, { moves: ['stiffen'] })] });
    expect(engine.playerMustStruggle()).toBe(true);
    const before = hero.hp;
    const log = messages(engine.submitAction({ kind: 'forced', moveId: 'desperate_struggle' }));
    expect(log.some((m) => m.includes('Lutte Désespérée'))).toBe(true);
    expect(before - hero.hp).toBe(Math.floor(maxHp(hero) / 4));
  });

  it('se perd : moitié de l’argent, équipe soignée, retour au Centre', () => {
    const state = createNewGame('Test', new Rng(1));
    const hero = mon(129, 2, { moves: ['squirt'] });
    state.party = [hero];
    const { engine } = battle({ party: state.party, foes: [mon(6, 60, { moves: ['conflagration'] })] });
    turn(engine);
    expect(engine.pending.kind).toBe('over');
    if (engine.pending.kind !== 'over') return;
    expect(engine.pending.result.outcome).toBe('lose');
    const summary = applyBattleResult(state, engine.pending.result, engine.rules);
    expect(summary.moneyLost).toBe(1500);
    expect(state.player.money).toBe(1500);
    expect(summary.returnTo).toBe('center');
    expect(hero.hp).toBe(maxHp(hero));
  });
});

describe('combat de dresseur', () => {
  it('interdit la fuite et la capture, envoie la suite et paie la prime', () => {
    const foes = [mon(19, 5, { moves: ['shoulder_bash'] }), mon(16, 7, { moves: ['shoulder_bash'] })];
    const { engine } = battle({
      party: [mon(4, 50, { moves: ['ember_flick'] })],
      foes,
      trainer: trainer('trainer', { payout: 20 }),
    });
    expect(engine.fleeBlock()).toContain('dresseur');
    expect(engine.ballBlock('sphere')).not.toBeNull();
    const first = turn(engine);
    expect(first).toContain('Dresseur Test envoie Roucool !');
    const second = turn(engine);
    expect(second).toContain('Vous avez battu Dresseur Test !');
    expect(engine.pending.kind === 'over' && engine.pending.result.prizeMoney).toBe(140);
  });

  it('annonce chaque créature avant de la faire apparaître', () => {
    const { engine } = battle({
      party: [mon(4, 50, { moves: ['ember_flick'] })],
      foes: [mon(19, 5, { moves: ['shoulder_bash'] })],
      trainer: trainer('trainer'),
    });
    const events = engine.start();
    const at = (predicate: (e: (typeof events)[number]) => boolean) => events.findIndex(predicate);
    const foeSend = at((e) => e.kind === 'send' && e.view.side === 'foe');
    const playerSend = at((e) => e.kind === 'send' && e.view.side === 'player');
    expect(at((e) => e.kind === 'message' && e.text === 'Dresseur Test envoie Rattata !')).toBe(foeSend - 1);
    expect(at((e) => e.kind === 'message' && e.text === 'En avant, Salamèche !')).toBe(playerSend - 1);
  });

  it('demande un remplacement après un K.O.', () => {
    const weak = mon(129, 2, { moves: ['squirt'] });
    const backup = mon(143, 50, { moves: ['shoulder_bash'] });
    const { engine } = battle({
      party: [weak, backup],
      foes: [mon(6, 60, { moves: ['conflagration'] })],
      trainer: trainer(),
    });
    turn(engine);
    expect(engine.pending.kind).toBe('replace');
    const log = messages(engine.submitReplacement(1));
    expect(log).toContain('En avant, Ronflex !');
    expect(engine.pending.kind).toBe('action');
  });

  it('laisse le champion se soigner sous 25 % de PV', () => {
    const foe = mon(143, 40, { moves: ['shoulder_bash'] });
    foe.hp = 5;
    const { engine } = battle({
      party: [mon(19, 10, { moves: ['stiffen'] })],
      foes: [foe],
      trainer: trainer('champion', { items: [{ itemId: 'hyper_potion', count: 1 }] }),
    });
    const log = turn(engine);
    expect(log).toContain('Dresseur Test utilise Hyper Potion !');
    expect(foe.hp).toBe(125);
    expect(engine.foeItems.get('hyper_potion')).toBe(0);
  });
});

describe('ordre d’action', () => {
  it('fait passer la priorité avant la Vitesse', () => {
    const { engine } = battle({
      party: [mon(74, 50, { moves: ['flash_leap'] })],
      foes: [mon(25, 50, { moves: ['shoulder_bash'] })],
    });
    const log = turn(engine);
    const mine = log.findIndex((m) => m.startsWith('Racaillou utilise'));
    const theirs = log.findIndex((m) => m.startsWith('Pikachu sauvage utilise'));
    expect(mine).toBeGreaterThanOrEqual(0);
    expect(mine).toBeLessThan(theirs);
  });

  it('fait agir Retour de Bâton en dernier et renvoie le double des dégâts physiques', () => {
    const foe = mon(19, 50, { moves: ['shoulder_bash'] });
    const { engine } = battle({ party: [mon(65, 50, { moves: ['backlash'] })], foes: [foe] });
    const hero = engine.active('player').creature;
    const heroBefore = hero.hp;
    const foeBefore = foe.hp;
    const log = turn(engine);
    expect(log.findIndex((m) => m.startsWith('Rattata'))).toBeLessThan(log.findIndex((m) => m.startsWith('Alakazam')));
    expect(foeBefore - foe.hp).toBe(Math.min(foeBefore, (heroBefore - hero.hp) * 2));
  });
});

describe('Éveil Prisme', () => {
  it('demande Bracelet, Gemme et Amitié ≥ 150', () => {
    const hero = mon(6, 50, { moves: ['shoulder_bash'], heldItem: gem('pyroram_forge'), friendship: 120 });
    const { engine } = battle({ party: [hero], foes: [mon(143, 50, { moves: ['stiffen'] })], bag: { prism_bracelet: 1 } });
    expect(engine.playerAwakenOption()).toMatchObject({ visible: true, ready: false });
    const log = turn(engine, 0, true);
    expect(log).toContain('Dracaufeu ne répond pas encore au Bracelet…');
    expect(engine.active('player').awakening).toBeNull();
    expect(engine.side('player').awakeningUsed).toBe(false);
  });

  it('n’apparaît pas sans Bracelet ou sans la bonne Gemme', () => {
    const noBracelet = battle({
      party: [mon(6, 50, { heldItem: gem('pyroram_forge'), friendship: 200 })],
      foes: [mon(19, 5)],
    });
    expect(noBracelet.engine.playerAwakenOption().visible).toBe(false);
    const wrongGem = battle({
      party: [mon(6, 50, { heldItem: gem('diveropus_awakened'), friendship: 200 })],
      foes: [mon(19, 5)],
      bag: { prism_bracelet: 1 },
    });
    expect(wrongGem.engine.playerAwakenOption().visible).toBe(false);
  });

  it('change types, talent et stats sans toucher aux PV, une fois par combat', () => {
    const hero = mon(6, 50, { moves: ['shoulder_bash'], heldItem: gem('pyroram_forge'), friendship: 150 });
    const { engine } = battle({ party: [hero], foes: [mon(143, 50, { moves: ['stiffen'] })], bag: { prism_bracelet: 1 } });
    hero.hp = 100;
    const events = engine.submitAction({ kind: 'move', index: 0, awaken: true });
    const b = engine.active('player');
    expect(events.find((e) => e.kind === 'awaken')).toMatchObject({ forced: false });
    expect(messages(events)).toContain('Dracaufeu devient Méga-Dracaufeu X !');
    expect(b.types).toEqual(['fire', 'dragon']);
    expect(b.ability).toBe('brute_assault');
    expect(hero.hp).toBe(100);
    expect(engine.playerAwakenOption().visible).toBe(false);
  });

  it('a lieu avant les attaques ; la nouvelle Vitesse compte au tour suivant', () => {
    // Vitesse au niveau 50 : Alakazam 140, Méga-Alakazam 170, Voltali 150.
    const hero = mon(65, 50, { moves: ['shoulder_bash'], heldItem: gem('hareacle_awakened'), friendship: 150 });
    const { engine } = battle({
      party: [hero],
      foes: [mon(135, 50, { moves: ['shoulder_bash'] })],
      bag: { prism_bracelet: 1 },
    });
    const first = turn(engine, 0, true);
    const awakenAt = first.findIndex((m) => m.includes('devient Méga-Alakazam'));
    const foeAt = first.findIndex((m) => m.startsWith('Voltali sauvage utilise'));
    const heroAt = first.findIndex((m) => m.startsWith('Alakazam utilise'));
    expect(awakenAt).toBeLessThan(foeAt);
    expect(foeAt).toBeLessThan(heroAt);
    const second = turn(engine);
    expect(second.findIndex((m) => m.startsWith('Alakazam utilise'))).toBeLessThan(
      second.findIndex((m) => m.startsWith('Voltali sauvage utilise')),
    );
  });

  it('Aube Ardente fait briller le soleil jusqu’à la fin du combat', () => {
    const hero = mon(6, 50, { moves: ['stiffen'], heldItem: gem('pyroram_solar'), friendship: 255 });
    const { engine } = battle({ party: [hero], foes: [mon(143, 50, { moves: ['stiffen'] })], bag: { prism_bracelet: 1 } });
    turn(engine, 0, true);
    expect(engine.weather).toMatchObject({ type: 'sun', turns: null, source: 'ability' });
  });
});

describe('Éveil Forcé', () => {
  it('se déclenche sans Amitié, coûte 1/16 des PV par tour et brise l’Amplificateur au K.O.', () => {
    const foe = mon(150, 20, { moves: ['stiffen'], heldItem: gem('syntherion_mind'), friendship: 0 });
    const { engine } = battle({
      party: [mon(6, 100, { moves: ['stiffen', 'forge_hammer'] })],
      foes: [foe],
      trainer: trainer('champion', { hasAmplifier: true }),
    });
    const events = engine.submitAction({ kind: 'move', index: 0 });
    expect(events.find((e) => e.kind === 'awaken')).toMatchObject({ forced: true });
    const b = engine.active('foe');
    expect(b.forced).toBe(true);
    expect(maxHp(foe) - foe.hp).toBe(Math.floor(maxHp(foe) / 16));
    const ko = engine.submitAction({ kind: 'move', index: 1 });
    expect(ko.some((e) => e.kind === 'revert')).toBe(true);
    expect(ko.some((e) => e.kind === 'amplifierBreak')).toBe(true);
    expect(messages(ko).some((m) => m.includes('semble soulagé'))).toBe(true);
  });
});

describe('talents des formes Éveillées', () => {
  const setup = () => battle({ party: [mon(18, 50, { moves: ['shoulder_bash'] })], foes: [mon(19, 50, { moves: ['shoulder_bash'] })] });

  it('Visée Parfaite : tout touche', () => {
    const { engine, rng } = setup();
    (rng as ScriptedRng).intFn = (min, max) => max; // un tirage de 100 rate tout ce qui n'est pas à 100 %
    const user = engine.active('player');
    const target = engine.active('foe');
    expect(checkAccuracy(engine, user, target, getMove('sky_bolt'))).toBe('miss');
    user.ability = 'true_aim';
    expect(checkAccuracy(engine, user, target, getMove('sky_bolt'))).toBe('hit');
    user.ability = null;
    target.ability = 'true_aim';
    expect(checkAccuracy(engine, user, target, getMove('sky_bolt'))).toBe('hit');
  });

  it('Coquille de Nacre : jamais de critique', () => {
    const { engine } = setup();
    const rng = new ScriptedRng();
    rng.nextValue = 0;
    const user = engine.active('player');
    const target = engine.active('foe');
    expect(rollCritical(user, target, getMove('shoulder_bash'), rng)).toBe(true);
    target.ability = 'nacre_shell';
    expect(rollCritical(user, target, getMove('shoulder_bash'), rng)).toBe(false);
  });

  it('Emprise Brumeuse : impossible de fuir ou de changer', () => {
    const { engine } = setup();
    expect(engine.switchBlock()).toBeNull();
    engine.active('foe').ability = 'misty_grip';
    expect(engine.switchBlock()).not.toBeNull();
    expect(engine.fleeBlock()).not.toBeNull();
  });

  it('Esprit Miroir copie le talent adverse ; Fureur Abyssale ignore celui de la cible', () => {
    const a = createBattler('player', mon(65, 50));
    const b = createBattler('foe', mon(3, 50));
    a.ability = 'mind_mirror';
    expect(abilityId(a, b)).toBeNull();
    b.ability = 'mossy_mantle';
    expect(abilityId(a, b)).toBe('mossy_mantle');
    const attacker = createBattler('player', mon(4, 50));
    const input = { attacker, defender: b, move: getMove('ember_flick'), weather: null, screens: { reflect: 0, light: 0 }, rng: new ScriptedRng() };
    const resisted = calcDamage(input).damage;
    attacker.ability = 'abyssal_fury';
    expect(calcDamage(input).damage).toBeGreaterThan(resisted);
  });

  it('Cœur Inflexible monte la Vitesse quand le porteur a peur', () => {
    const { engine } = setup();
    const b = engine.active('player');
    b.ability = 'unbending_heart';
    b.volatile.flinch = true;
    expect(canAct(engine, b)).toBe(false);
    expect(b.stages.spe).toBe(1);
  });

  it('Veille Éternelle empêche le sommeil', () => {
    const { engine } = setup();
    const target = engine.active('foe');
    target.ability = 'eternal_vigil';
    expect(statusBlockReason(target, 'slp', engine.active('player'), getMove('spiral_gaze'))).toBe('immune');
  });

  it('Duo Maternel frappe deux fois, le second coup à 25 %', () => {
    const hero = mon(115, 50, { moves: ['shoulder_bash'], heldItem: gem('mopossum_awakened'), friendship: 255 });
    const { engine } = battle({ party: [hero], foes: [mon(143, 60, { moves: ['stiffen'] })], bag: { prism_bracelet: 1 } });
    const log = turn(engine, 0, true);
    expect(log).toContain('Le petit de Kangourex frappe aussi !');
  });

  it('les talents de puissance et de STAB augmentent les dégâts', () => {
    const base = (ability: string | null, moveId: string, species = 19) => {
      const attacker = createBattler('player', mon(species, 50));
      attacker.ability = ability;
      const defender = createBattler('foe', mon(143, 50));
      return calcDamage({ attacker, defender, move: getMove(moveId), weather: null, screens: { reflect: 0, light: 0 }, rng: new ScriptedRng() }).damage;
    };
    expect(base('brute_assault', 'shoulder_bash')).toBeGreaterThan(base(null, 'shoulder_bash'));
    expect(base('pure_affinity', 'shoulder_bash')).toBeGreaterThan(base(null, 'shoulder_bash'));
    expect(base('brass_cannons', 'squirt', 7)).toBeGreaterThan(base(null, 'squirt', 7));
    const flying = createBattler('player', mon(19, 50));
    flying.ability = 'sky_breath';
    const r = calcDamage({ attacker: flying, defender: createBattler('foe', mon(143, 50)), move: getMove('shoulder_bash'), weather: null, screens: { reflect: 0, light: 0 }, rng: new ScriptedRng() });
    expect(r.moveType).toBe('flying');
  });
});

describe('météo en combat', () => {
  it('impose la météo de zone et blesse en fin de tour', () => {
    const hero = mon(19, 30, { moves: ['stiffen'] });
    const { engine } = battle({ party: [hero], foes: [mon(143, 30, { moves: ['stiffen'] })], zoneWeather: 'hail' });
    expect(engine.weather).toMatchObject({ type: 'hail', turns: null, source: 'zone' });
    turn(engine);
    expect(maxHp(hero) - hero.hp).toBe(Math.floor(maxHp(hero) / 16));
  });

  it('dure 5 tours après une attaque, puis la météo de zone revient', () => {
    const { engine } = battle({
      party: [mon(143, 60, { moves: ['scorching_sky', 'stiffen'] })],
      foes: [mon(143, 60, { moves: ['stiffen'] })],
      zoneWeather: 'sand',
    });
    turn(engine, 0);
    expect(engine.weather).toMatchObject({ type: 'sun', turns: 4 });
    for (let i = 0; i < 3; i += 1) turn(engine, 1);
    expect(engine.weather?.type).toBe('sun');
    turn(engine, 1);
    expect(engine.weather).toMatchObject({ type: 'sand', turns: null });
  });
});
