import { describe, expect, it } from 'vitest';
import { getCreature } from '../src/data';
import type { CreatureData } from '../src/data/schema';
import { Rng } from '../src/core/rng';
import { evolve, findItemEvolution, findLevelEvolution } from '../src/core/creature/evolution';
import { computeStats, createCreature, displayName, healFully, type CreatureInstance } from '../src/core/creature/instance';
import { defaultMoves, learnMove } from '../src/core/creature/learnset';
import { maxPp } from '../src/core/creature/move-slot';
import { expToNextLevel, gainExperience, rewardDefeat } from '../src/core/creature/progression';
import { expForLevel, expYield } from '../src/core/stats/experience';

let uid = 1;
const make = (species: number, level: number, seed = 7): CreatureInstance =>
  createCreature({ species, level, uid: uid++, rng: new Rng(seed) });

/** XP qu'il faut pour atteindre exactement `level`. */
const expTo = (c: CreatureInstance, level: number) => expForLevel(getCreature(c.species).growthRate, level) - c.exp;

describe('création d’une créature', () => {
  it('a l’XP de son niveau, tous ses PV et ses dernières attaques', () => {
    const c = make(1, 5);
    expect(c.level).toBe(5);
    expect(c.exp).toBe(expForLevel('medium_slow', 5));
    expect(c.hp).toBe(computeStats(c).hp);
    expect(c.moves.map((m) => m.id)).toEqual(['shoulder_bash', 'cute_squeak', 'lash_vine']);
    expect(c.moves.every((m) => m.pp === maxPp(m.id, 0))).toBe(true);
    expect(c.friendship).toBe(70);
  });

  it('est reproductible avec la même graine', () => {
    const a = createCreature({ species: 25, level: 12, uid: 1, rng: new Rng(5) });
    const b = createCreature({ species: 25, level: 12, uid: 1, rng: new Rng(5) });
    expect(a).toEqual(b);
  });

  it('garde les 4 dernières attaques apprises, dans l’ordre', () => {
    const fake = {
      learnset: [
        { level: 1, move: 'a' },
        { level: 3, move: 'b' },
        { level: 5, move: 'c' },
        { level: 7, move: 'd' },
        { level: 9, move: 'e' },
        { level: 20, move: 'f' },
      ],
    } as unknown as CreatureData;
    expect(defaultMoves(fake, 2)).toEqual(['a']);
    expect(defaultMoves(fake, 9)).toEqual(['b', 'c', 'd', 'e']);
  });

  it('affiche le surnom s’il y en a un', () => {
    const c = make(4, 5);
    expect(displayName(c)).toBe('Salamèche');
    c.nickname = 'Braise';
    expect(displayName(c)).toBe('Braise');
  });
});

describe('montée de niveau', () => {
  it('recalcule les stats et augmente les PV actuels d’autant', () => {
    const c = make(1, 5);
    c.hp -= 3;
    const before = computeStats(c);
    const result = gainExperience(c, expTo(c, 7));
    expect(result.levelsGained).toBe(2);
    expect(c.level).toBe(7);
    const after = computeStats(c);
    expect(c.hp).toBe(before.hp - 3 + (after.hp - before.hp));
    const ups = result.events.filter((e) => e.kind === 'levelUp');
    expect(ups.map((e) => e.kind === 'levelUp' && e.level)).toEqual([6, 7]);
  });

  it('apprend seule une attaque quand il reste une place', () => {
    const c = make(1, 6);
    const result = gainExperience(c, expTo(c, 7));
    expect(result.events).toContainEqual({ kind: 'moveLearned', move: 'rising_sap' });
    expect(c.moves.map((m) => m.id)).toContain('rising_sap');
  });

  it('demande quelle attaque oublier quand 4 sont déjà connues', () => {
    const c = make(1, 9);
    expect(c.moves).toHaveLength(4);
    const known = c.moves.map((m) => m.id);
    const result = gainExperience(c, expTo(c, 10));
    expect(result.events).toContainEqual({ kind: 'movePrompt', move: 'hungry_seed' });
    expect(c.moves.map((m) => m.id)).toEqual(known);

    expect(learnMove(c, 'hungry_seed')).toEqual({ kind: 'needsChoice' });
    expect(learnMove(c, 'hungry_seed', 1)).toEqual({ kind: 'learned', forgotten: known[1] });
    expect(c.moves[1]?.id).toBe('hungry_seed');
    expect(learnMove(c, 'hungry_seed', 0)).toEqual({ kind: 'alreadyKnown' });
  });

  it('gagne de l’Amitié à chaque niveau', () => {
    const c = make(1, 5);
    gainExperience(c, expTo(c, 8));
    expect(c.friendship).toBe(70 + 3 * 5);
  });

  it('s’arrête au niveau 100', () => {
    const c = make(1, 99);
    const result = gainExperience(c, 10_000_000);
    expect(c.level).toBe(100);
    expect(c.exp).toBe(expForLevel('medium_slow', 100));
    expect(result.gained).toBe(expForLevel('medium_slow', 100) - expForLevel('medium_slow', 99));
    expect(gainExperience(c, 500).gained).toBe(0);
    expect(expToNextLevel(c)).toBe(0);
  });

  it('laisse une créature K.O. à 0 PV', () => {
    const c = make(1, 5);
    c.hp = 0;
    gainExperience(c, expTo(c, 6));
    expect(c.hp).toBe(0);
  });
});

describe('évolution', () => {
  it('se propose au niveau prévu, et de nouveau au niveau suivant si elle est annulée', () => {
    const c = make(1, 15);
    expect(gainExperience(c, expTo(c, 16)).evolution).toMatchObject({ to: 2 });
    // Le joueur appuie sur B : rien ne change, l'évolution revient au niveau suivant.
    expect(c.species).toBe(1);
    expect(gainExperience(c, expTo(c, 17)).evolution).toMatchObject({ to: 2 });
  });

  it('ne se propose pas sans montée de niveau', () => {
    const c = make(1, 20);
    expect(gainExperience(c, 1).evolution).toBeNull();
  });

  it('change l’espèce, augmente les PV et apprend les attaques du niveau', () => {
    const c = make(2, 31);
    gainExperience(c, expTo(c, 32));
    c.hp -= 5;
    const before = computeStats(c);
    const result = evolve(c, 3);
    expect(c.species).toBe(3);
    expect(c.hp).toBe(before.hp - 5 + (result.after.hp - before.hp));
    // Florizarre apprend Tourbillon de Pétales (petal_whirl) au niveau 32 : 4 attaques connues, donc choix demandé.
    expect(result.events).toEqual([{ kind: 'movePrompt', move: 'petal_whirl' }]);
  });

  it('refuse une évolution impossible', () => {
    expect(() => evolve(make(1, 20), 3)).toThrow();
  });

  it('remplace l’échange par le niveau 37 ou le Câble de Lien', () => {
    const c = make(64, 36);
    expect(findLevelEvolution(c)).toBeNull();
    expect(findItemEvolution(c, 'bond_cable')).toMatchObject({ to: 65 });
    expect(gainExperience(c, expTo(c, 37)).evolution).toMatchObject({ to: 65, method: 'bond' });
  });

  it('fait évoluer Évoli selon la pierre', () => {
    const c = make(133, 10);
    expect(findItemEvolution(c, 'water_stone')?.to).toBe(134);
    expect(findItemEvolution(c, 'thunder_stone')?.to).toBe(135);
    expect(findItemEvolution(c, 'fire_stone')?.to).toBe(136);
    expect(findItemEvolution(c, 'leaf_stone')).toBeNull();
    expect(findLevelEvolution(c)).toBeNull();
  });
});

describe('récompense d’un adversaire vaincu', () => {
  it('partage l’XP entre les participants debout et donne tous les EV', () => {
    const a = make(1, 10);
    const b = make(4, 10);
    const ko = make(7, 10);
    ko.hp = 0;
    const startA = a.exp;
    const foe = { species: 19, level: 8 };
    const total = expYield(getCreature(19).baseXp, 8, true);
    const rewards = rewardDefeat([a, b, ko], foe, true);
    expect(rewards.map((r) => r.uid)).toEqual([a.uid, b.uid]);
    expect(a.exp - startA).toBe(Math.floor(total / 2));
    expect(ko.exp).toBe(expForLevel(getCreature(7).growthRate, 10));
    const yieldTotal = Object.values(getCreature(19).evYield).reduce((s, v) => s + (v ?? 0), 0);
    const gainedA = Object.values(a.evs).reduce((s, v) => s + v, 0);
    expect(gainedA).toBe(yieldTotal);
  });
});

describe('soins', () => {
  it('rend PV, statut et PP, et signale s’il y avait quelque chose à soigner', () => {
    const c = make(1, 10);
    expect(healFully(c)).toBe(false);
    c.hp = 1;
    c.status = 'psn';
    const slot = c.moves[0];
    if (slot) slot.pp = 0;
    expect(healFully(c)).toBe(true);
    expect(c.hp).toBe(computeStats(c).hp);
    expect(c.status).toBeNull();
    expect(c.moves[0]?.pp).toBe(maxPp(c.moves[0]?.id ?? '', 0));
  });
});
