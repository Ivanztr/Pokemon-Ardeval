import { describe, expect, it } from 'vitest';
import { rollCritical } from '../../src/core/battle/damage';
import type { BattleEngine } from '../../src/core/battle/engine';
import { rollHitCount } from '../../src/core/battle/moves/damaging';
import { maxHp } from '../../src/core/creature/instance';
import { Rng } from '../../src/core/rng';
import { MOVES, getMove } from '../../src/data';
import { ScriptedRng, battle, messages, mon, trainer, turn } from './helpers';

const name = (id: string): string => getMove(id).name;

/** Joue le tour suivant : action imposée si besoin, sinon l'attaque d'index donné. */
function next(engine: BattleEngine, index = 0): string[] {
  const forced = engine.playerForcedAction();
  return messages(engine.submitAction(forced ?? { kind: 'move', index }));
}

/** Ronflex (lent, très résistant) contre Rattata (rapide) qui utilise Charge. */
function duel(moves: string[], foeMoves = ['shoulder_bash'], level = 50, foeSpecies = 19, foeLevel = 50) {
  const hero = mon(143, level, { moves });
  const foe = mon(foeSpecies, foeLevel, { moves: foeMoves });
  const setup = battle({ party: [hero], foes: [foe] });
  return { ...setup, hero, foe };
}

describe('les 165 attaques', () => {
  it('ont toutes un effet qui se déroule sans erreur', () => {
    expect(MOVES).toHaveLength(165);
    for (const move of MOVES) {
      const hero = mon(143, 50, { moves: [move.id] });
      const { engine } = battle({ party: [hero], foes: [mon(19, 50, { moves: ['shoulder_bash'] })] });
      const log: string[] = [];
      for (let t = 0; t < 3 && engine.pending.kind === 'action'; t += 1) {
        const forced = engine.playerForcedAction();
        const action = forced ?? (engine.playerMustStruggle() ? { kind: 'forced' as const, moveId: 'desperate_struggle' } : { kind: 'move' as const, index: 0 });
        log.push(...messages(engine.submitAction(action)));
      }
      expect(log.some((m) => m.includes(move.name)), move.id).toBe(true);
    }
  });
});

describe('dégâts particuliers', () => {
  it('K.O. en un coup : échoue contre un niveau supérieur', () => {
    const high = duel(['fatal_cut'], ['shoulder_bash'], 50, 19, 60);
    expect(turn(high.engine)).toContain('Mais cela échoue !');
    const low = duel(['fatal_cut'], ['shoulder_bash'], 50, 19, 40);
    const log = turn(low.engine);
    expect(log).toContain('K.O. en un coup !');
    expect(low.foe.hp).toBe(0);
  });

  it('dégâts fixes, de niveau, moitié des PV et aléatoires', () => {
    const cases: Array<[string, (hp: number) => number]> = [
      ['dry_wave', () => 20],
      ['ancestral_ire', () => 40],
      ['grand_toss', () => 50],
      ['half_gnaw', (hp) => Math.floor(hp / 2)],
      ['erratic_wave', () => 75],
    ];
    for (const [id, expected] of cases) {
      const { engine, foe } = duel([id], ['stiffen']);
      const before = foe.hp;
      turn(engine);
      expect(before - foe.hp, id).toBe(expected(before));
    }
  });

  it('respecte l’immunité de type même pour les dégâts fixes', () => {
    const { engine, foe } = duel(['night_veil'], ['stiffen']);
    const before = foe.hp;
    expect(turn(engine)).toContain("Ça n'affecte pas Rattata sauvage…");
    expect(foe.hp).toBe(before);
  });

  it('coups multiples : 2 à 5 coups (35/35/15/15 %), ou exactement 2', () => {
    const rng = new Rng(5);
    const counts = new Map<number, number>();
    const { engine } = duel(['flurry']);
    for (let i = 0; i < 4000; i += 1) {
      const hits = rollHitCount({ rng } as unknown as BattleEngine, 2, 5);
      counts.set(hits, (counts.get(hits) ?? 0) + 1);
    }
    expect([...counts.keys()].sort()).toEqual([2, 3, 4, 5]);
    expect((counts.get(2) ?? 0) / 4000).toBeCloseTo(0.35, 1);
    expect((counts.get(5) ?? 0) / 4000).toBeCloseTo(0.15, 1);
    expect(rollHitCount(engine, 2, 2)).toBe(2);
    expect(turn(duel(['twin_strike']).engine)).toContain('Touché 2 fois !');
  });

  it('Riposte Lente encaisse 2 tours puis rend le double', () => {
    const { engine, hero, foe } = duel(['slow_retort']);
    const start = hero.hp;
    next(engine);
    next(engine);
    const taken = start - hero.hp;
    const foeBefore = foe.hp;
    const log = next(engine);
    expect(log).toContain('Ronflex libère son énergie !');
    expect(foeBefore - foe.hp).toBe(Math.min(foeBefore, taken * 2));
  });

  it('contrecoup, drain et Festin Onirique', () => {
    const recoil = duel(['rush'], ['stiffen']);
    const before = recoil.hero.hp;
    const foeBefore = recoil.foe.hp;
    turn(recoil.engine);
    expect(before - recoil.hero.hp).toBe(Math.max(1, Math.floor((foeBefore - recoil.foe.hp) * 0.25)));

    const drain = duel(['great_sap'], ['stiffen']);
    drain.hero.hp = 50;
    const fb = drain.foe.hp;
    turn(drain.engine);
    expect(drain.hero.hp - 50).toBe(Math.floor((fb - drain.foe.hp) / 2));

    const dream = duel(['dream_feast'], ['stiffen']);
    expect(turn(dream.engine)).toContain('Mais cela échoue !');
    const asleep = duel(['dream_feast'], ['stiffen']);
    asleep.foe.status = 'slp';
    asleep.foe.sleepTurns = 3;
    const sb = asleep.foe.hp;
    turn(asleep.engine);
    expect(asleep.foe.hp).toBeLessThan(sb);
  });

  it('Implosion met le lanceur K.O.', () => {
    const hero = mon(143, 50, { moves: ['implosion'] });
    const { engine } = battle({ party: [hero, mon(19, 20)], foes: [mon(19, 50, { moves: ['stiffen'] })] });
    turn(engine);
    expect(hero.hp).toBe(0);
  });

  it('Genou Céleste blesse le lanceur s’il rate', () => {
    const { engine, hero, rng } = duel(['sky_knee'], ['stiffen']);
    (rng as ScriptedRng).intFn = (min, max) => max;
    const log = turn(engine);
    expect(log).toContain('Ronflex rate son coup et se blesse !');
    expect(maxHp(hero) - hero.hp).toBe(Math.floor(maxHp(hero) / 2));
  });

  it('Pièces Volantes : 5 × niveau ramassés après le combat', () => {
    const hero = mon(25, 50, { moves: ['coin_toss'] });
    const { engine } = battle({ party: [hero], foes: [mon(143, 50, { moves: ['stiffen'] })] });
    turn(engine);
    engine.submitAction({ kind: 'flee' });
    expect(engine.pending.kind === 'over' && engine.pending.result.payDay).toBe(250);
  });
});

describe('attaques sur plusieurs tours', () => {
  it('Galerie rend intouchable puis frappe', () => {
    const hero = mon(25, 50, { moves: ['burrow'] });
    const foe = mon(143, 50, { moves: ['shoulder_bash'] });
    const { engine } = battle({ party: [hero], foes: [foe] });
    const first = next(engine);
    expect(first).toContain("Pikachu s'enfonce dans le sol !");
    expect(first).toContain("Pikachu évite l'attaque !");
    const before = foe.hp;
    next(engine);
    expect(foe.hp).toBeLessThan(before);
  });

  it('Rayon Chlorophylle frappe tout de suite au soleil', () => {
    const hero = mon(143, 50, { moves: ['chloro_beam'] });
    const foe = mon(19, 50, { moves: ['stiffen'] });
    const { engine } = battle({ party: [hero], foes: [foe], zoneWeather: 'sun' });
    const before = foe.hp;
    turn(engine);
    expect(foe.hp).toBeLessThan(before);
  });

  it('Assaut Concentré monte la Défense au tour de préparation', () => {
    const { engine } = duel(['focused_assault']);
    const log = next(engine);
    expect(log).toContain('Ronflex se ramasse sur lui-même !');
    expect(engine.active('player').stages.def).toBe(1);
  });

  it('Rayon Absolu impose un tour de repos', () => {
    const { engine } = duel(['absolute_ray'], ['stiffen'], 50, 143, 80);
    next(engine);
    expect(next(engine)).toContain('Ronflex doit se reposer !');
  });

  it('Déchaînement dure 2 à 3 tours puis rend confus', () => {
    const hero = mon(19, 30, { moves: ['rampage'] });
    const { engine } = battle({ party: [hero], foes: [mon(143, 80, { moves: ['stiffen'] })] });
    next(engine);
    expect(engine.playerForcedAction()).toEqual({ kind: 'forced', moveId: 'rampage' });
    next(engine);
    const log = next(engine);
    expect(log).toContain('Rattata est épuisé et devient confus !');
    expect(engine.playerForcedAction()).toBeNull();
  });

  it('Enlacement piège 4 à 5 tours, blesse de 1/8 et empêche la fuite', () => {
    const hero = mon(143, 50, { moves: ['stiffen'] });
    const { engine } = battle({ party: [hero], foes: [mon(19, 50, { moves: ['coil_wrap'] })] });
    const before = hero.hp;
    const log = turn(engine);
    expect(log).toContain(`Ronflex est pris au piège par ${name('coil_wrap')} !`);
    expect(engine.active('player').volatile.trap?.turns).toBe(4);
    expect(engine.switchBlock()).not.toBeNull();
    expect(engine.fleeBlock()).not.toBeNull();
    expect(before - hero.hp).toBeGreaterThanOrEqual(Math.floor(maxHp(hero) / 8));
  });

  it('Rancœur enferme le lanceur et monte son Attaque à chaque coup reçu', () => {
    const { engine } = duel(['grudge_strike']);
    next(engine);
    const log = next(engine);
    expect(log).toContain('Ronflex enrage !');
    expect(engine.active('player').stages.atk).toBeGreaterThanOrEqual(1);
    expect(engine.playerForcedAction()).toEqual({ kind: 'forced', moveId: 'grudge_strike' });
  });
});

describe('effets secondaires', () => {
  it('peur, statut, triple statut, confusion et baisse de stat', () => {
    const flinch = battle({ party: [mon(25, 50, { moves: ['sly_fang'] })], foes: [mon(143, 50, { moves: ['shoulder_bash'] })] });
    (flinch.rng as ScriptedRng).chanceResult = true;
    expect(turn(flinch.engine)).toContain('Ronflex sauvage a peur ! Il ne peut pas attaquer.');

    const burn = duel(['ember_flick'], ['stiffen']);
    (burn.rng as ScriptedRng).chanceResult = true;
    expect(turn(burn.engine)).toContain('Rattata sauvage est brûlé !');

    const tri = duel(['triple_prism'], ['stiffen']);
    (tri.rng as ScriptedRng).chanceResult = true;
    turn(tri.engine);
    expect(tri.foe.status).toBe('brn');

    const confuse = duel(['tide_pulse'], ['stiffen']);
    (confuse.rng as ScriptedRng).chanceResult = true;
    expect(turn(confuse.engine)).toContain('Rattata sauvage devient confus !');

    const slow = duel(['biting_wind'], ['stiffen']);
    turn(slow.engine);
    expect(slow.engine.active('foe').stages.spe).toBe(-1);
  });

  it('un coup Feu dégèle la cible', () => {
    const { engine, foe } = duel(['ember_flick'], ['stiffen']);
    foe.status = 'frz';
    expect(turn(engine)).toContain('Rattata sauvage dégèle !');
    expect(foe.status).toBeNull();
  });
});

describe('attaques de statut', () => {
  it('Champ Paralysant n’affecte pas le type Sol', () => {
    const ground = duel(['numbing_field'], ['stiffen'], 50, 50);
    expect(turn(ground.engine)).toContain("Ça n'affecte pas Taupiqueur sauvage…");
    const normal = duel(['numbing_field'], ['stiffen']);
    turn(normal.engine);
    expect(normal.foe.status).toBe('par');
  });

  it('Regard Spiralé endort 1 à 3 tours', () => {
    const { engine, foe } = duel(['spiral_gaze'], ['shoulder_bash']);
    turn(engine);
    expect(foe.status).toBe('slp');
    expect(foe.sleepTurns).toBe(3);
    expect(turn(engine)).toContain('Rattata sauvage dort profondément.');
  });

  it('Second Souffle rend la moitié des PV ; Sieste soigne tout et endort 2 tours', () => {
    const heal = duel(['second_wind'], ['stiffen']);
    heal.hero.hp = 10;
    turn(heal.engine);
    expect(heal.hero.hp).toBe(10 + Math.floor(maxHp(heal.hero) / 2));

    const rest = duel(['nap'], ['stiffen']);
    rest.hero.hp = 10;
    rest.hero.status = 'psn';
    turn(rest.engine);
    expect(rest.hero.hp).toBe(maxHp(rest.hero));
    expect(rest.hero.status).toBe('slp');
    expect(rest.hero.sleepTurns).toBe(2);
    expect(turn(rest.engine)).toContain('Ronflex dort profondément.');
    expect(turn(rest.engine)).toContain('Ronflex dort profondément.');
    expect(turn(rest.engine)).toContain('Ronflex se réveille !');
  });

  it('Semence Vorace draine 1/8 des PV, sauf les Plante', () => {
    const { engine, hero, foe } = duel(['hungry_seed'], ['stiffen']);
    hero.hp = 50;
    const log = turn(engine);
    expect(log).toContain("La graine draine l'énergie de Rattata sauvage !");
    expect(maxHp(foe) - foe.hp).toBe(Math.floor(maxHp(foe) / 8));
    expect(hero.hp).toBe(50 + Math.floor(maxHp(foe) / 8));
    const grass = duel(['hungry_seed'], ['stiffen'], 50, 1);
    expect(turn(grass.engine)).toContain("Ça n'affecte pas Bulbizarre sauvage…");
  });

  it('Voile Givré bloque les baisses de stats ; Brume Neutre efface les stages', () => {
    const { engine } = duel(['frost_veil'], ['cute_squeak']);
    turn(engine); // le Rattata, plus rapide, baisse l'Attaque avant le voile
    expect(engine.active('player').stages.atk).toBe(-1);
    expect(turn(engine)).toContain('Le voile givré protège Ronflex !');
    expect(engine.active('player').stages.atk).toBe(-1);

    const haze = duel(['neutral_mist'], ['stiffen']);
    haze.engine.active('player').stages.atk = -3;
    turn(haze.engine);
    expect(haze.engine.active('player').stages.atk).toBe(0);
    expect(haze.engine.active('foe').stages.def).toBe(0);
  });

  it('Paroi Miroir dure 5 tours', () => {
    const { engine } = duel(['mirror_wall', 'stiffen'], ['stiffen']);
    turn(engine, 0);
    expect(engine.side('player').screens.reflect).toBe(4);
    let log: string[] = [];
    for (let i = 0; i < 4; i += 1) log = turn(engine, 1);
    expect(log).toContain("L'effet de Paroi Miroir prend fin pour l'équipe de Ronflex.");
    expect(engine.side('player').screens.reflect).toBe(0);
  });

  it('Souffle Calme augmente nettement le taux de critique', () => {
    const { engine } = duel(['steady_breath'], ['stiffen']);
    const rng = new ScriptedRng();
    rng.nextValue = 0.4;
    const user = engine.active('player');
    expect(rollCritical(user, engine.active('foe'), getMove('shoulder_bash'), rng)).toBe(false);
    turn(engine);
    expect(rollCritical(user, engine.active('foe'), getMove('shoulder_bash'), rng)).toBe(true);
  });

  it('Leurre coûte 1/4 des PV max et encaisse les coups', () => {
    const { engine, hero } = duel(['stiffen', 'decoy'], ['stiffen']);
    turn(engine, 1);
    const cost = Math.floor(maxHp(hero) / 4);
    expect(maxHp(hero) - hero.hp).toBe(cost);
    expect(engine.active('player').volatile.substitute).toBe(cost);
    const hp = hero.hp;
    const attacked = duel(['decoy'], ['shoulder_bash']);
    turn(attacked.engine); // Rattata frappe avant le Leurre
    const log = turn(attacked.engine);
    expect(log).toContain('Le Leurre encaisse les dégâts à sa place !');
    expect(hp).toBeGreaterThan(0);
  });

  it('Reflet Vivant copie types, stats et attaques (5 PP) sans changer la créature', () => {
    const { engine, hero } = duel(['living_reflection']);
    turn(engine);
    const b = engine.active('player');
    expect(b.transformed?.species).toBe(19);
    expect(b.types).toEqual(['normal']);
    expect(b.moves.map((m) => [m.id, m.pp])).toEqual([['shoulder_bash', 5]]);
    expect(hero.moves[0]?.id).toBe('living_reflection');
  });

  it('Imitation remplace l’attaque jusqu’à la fin du combat seulement', () => {
    const { engine, hero } = duel(['imitate']);
    expect(turn(engine)).toContain(`Ronflex apprend ${name('shoulder_bash')} !`);
    expect(engine.active('player').moves[0]).toMatchObject({ id: 'shoulder_bash', pp: 5 });
    expect(hero.moves[0]?.id).toBe('imitate');
  });

  it('Caprice lance une autre attaque ; Écho Inversé renvoie la dernière attaque adverse', () => {
    const whim = duel(['whim'], ['stiffen']);
    const first = MOVES.find((m) => m.id !== 'whim' && m.effect?.kind !== 'struggle');
    expect(turn(whim.engine)).toContain(`Ronflex utilise ${first?.name} !`);
    const mirror = duel(['mirror_echo']);
    expect(turn(mirror.engine)).toContain(`Ronflex utilise ${name('shoulder_bash')} !`);
  });

  it('Verrou bloque la dernière attaque adverse pendant 4 tours', () => {
    const { engine } = duel(['seal_lock']);
    const log = turn(engine);
    expect(log).toContain(`${name('shoulder_bash')} de Rattata sauvage est bloquée !`);
    expect(engine.active('foe').volatile.disabled?.turns).toBe(3);
    expect(turn(engine)).toContain(`Rattata sauvage utilise ${name('desperate_struggle')} !`);
  });

  it('Mue Chromatique donne le type d’une de ses attaques', () => {
    const { engine } = duel(['chroma_shift', 'ember_flick'], ['stiffen']);
    expect(turn(engine)).toContain('Ronflex devient de type Feu !');
    expect(engine.active('player').types).toEqual(['fire']);
  });

  it('Clameur et Saut Prismatique terminent un combat sauvage, pas un combat de dresseur', () => {
    const roar = duel(['clamor'], ['stiffen']);
    turn(roar.engine);
    expect(roar.engine.pending.kind === 'over' && roar.engine.pending.result.outcome).toBe('foeFled');
    const hop = duel(['prism_hop'], ['stiffen']);
    turn(hop.engine);
    expect(hop.engine.pending.kind === 'over' && hop.engine.pending.result.outcome).toBe('flee');
    const vsTrainer = battle({
      party: [mon(143, 50, { moves: ['clamor'] })],
      foes: [mon(19, 50, { moves: ['stiffen'] })],
      trainer: trainer(),
    });
    expect(turn(vsTrainer.engine)).toContain('Mais cela échoue !');
  });

  it('les attaques de météo durent 5 tours', () => {
    const { engine } = duel(['sleet', 'stiffen'], ['stiffen']);
    turn(engine, 0);
    expect(engine.weather).toMatchObject({ type: 'hail', turns: 4, source: 'move' });
    for (let i = 0; i < 4; i += 1) turn(engine, 1);
    expect(engine.weather).toBeNull();
  });
});
