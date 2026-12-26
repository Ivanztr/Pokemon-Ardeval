import { existsSync, readFileSync } from 'node:fs';
import { resolve } from 'node:path';
import { describe, expect, it } from 'vitest';
import { buildDataset } from '../scripts/lib/derive';
import { validateDataset } from '../scripts/lib/validate';
import { STAT_KEYS, type Dataset } from '../src/data/schema';
import { SPREADSHEET_EVOLUTIONS } from './fixtures/spreadsheet-evolutions';

const ds = buildDataset();
const creature = (id: number) => {
  const c = ds.creatures.find((x) => x.id === id);
  if (!c) throw new Error(`Créature n° ${id} absente`);
  return c;
};

describe('jeu de données', () => {
  it('passe la validation sans erreur', () => {
    const { errors } = validateDataset(ds);
    expect(errors).toEqual([]);
  });

  it('a les nombres attendus', () => {
    expect(ds.meta.counts).toMatchObject({
      types: 18,
      moves: 165,
      creatures: 151,
      awakenings: 15,
      abilities: 14,
      machines: 55,
      natures: 25,
    });
    expect(ds.creatures.map((c) => c.id)).toEqual(Array.from({ length: 151 }, (_, i) => i + 1));
  });

  it('est déterministe', () => {
    expect(JSON.stringify(buildDataset())).toBe(JSON.stringify(ds));
  });

  it('correspond aux fichiers JSON générés (sinon : npm run build:data)', () => {
    const files: Array<[string, unknown]> = [
      ['meta', ds.meta],
      ['types', ds.types],
      ['moves', ds.moves],
      ['creatures', ds.creatures],
      ['awakenings', ds.awakenings],
      ['abilities', ds.abilities],
      ['machines', ds.machines],
      ['items', ds.items],
      ['shops', ds.shops],
      ['natures', ds.natures],
      ['terms', ds.terms],
    ];
    for (const [name, value] of files) {
      const path = resolve(__dirname, `../src/data/${name}.json`);
      expect(existsSync(path), `${name}.json absent`).toBe(true);
      expect(readFileSync(path, 'utf8'), `${name}.json périmé`).toBe(`${JSON.stringify(value, null, 2)}\n`);
    }
  });
});

describe('correspondance avec le tableur (rôle n° N = Pokémon n° N)', () => {
  it("reproduit chaque évolution de l'onglet Pokédex", () => {
    for (const expected of SPREADSHEET_EVOLUTIONS) {
      const target = creature(expected.to);
      expect(target.evolvesFrom, `n° ${expected.to} sans pré-évolution`).not.toBeNull();
      const evo = creature(target.evolvesFrom as number).evolutions.find((e) => e.to === expected.to);
      expect(evo, `évolution vers n° ${expected.to}`).toBeDefined();
      if (!evo) continue;
      expect(evo.method, `méthode vers n° ${expected.to}`).toBe(expected.method);
      if (expected.method === 'level' && evo.method === 'level') expect(evo.level).toBe(expected.level);
      if (expected.method === 'item' && evo.method === 'item') expect(evo.item).toBe(expected.item);
      if (evo.method === 'bond') {
        expect(evo.level).toBe(37);
        expect(evo.item).toBe('bond_cable');
      }
    }
  });

  it("n'ajoute aucune évolution absente du tableur", () => {
    const expectedTargets = new Set(SPREADSHEET_EVOLUTIONS.map((e) => e.to));
    const actualTargets = ds.creatures.flatMap((c) => c.evolutions.map((e) => e.to));
    expect(actualTargets.filter((to) => !expectedTargets.has(to))).toEqual([]);
    expect(actualTargets.length).toBe(expectedTargets.size);
  });

  it('garde les niveaux des starters : 16/32, 16/36, 16/36', () => {
    const level = (from: number, to: number) => {
      const e = creature(from).evolutions.find((x) => x.to === to);
      return e && e.method === 'level' ? e.level : null;
    };
    expect([level(1, 2), level(2, 3)]).toEqual([16, 32]);
    expect([level(4, 5), level(5, 6)]).toEqual([16, 36]);
    expect([level(7, 8), level(8, 9)]).toEqual([16, 36]);
  });

  it('garde le type des arènes et du Conseil sur leurs créatures', () => {
    expect(creature(95).types).toContain('rock'); // Gaspard
    expect(creature(71).types).toContain('grass'); // Mila
    expect(creature(121).types).toContain('water'); // Néréa
    expect(creature(26).types).toContain('electric'); // Ivan Ohm
    expect(creature(112).types).toContain('ground'); // Samira
    expect(creature(59).types).toContain('fire'); // Ignace
    expect(creature(131).types).toContain('ice'); // Hilda
    expect(creature(65).types).toContain('psychic'); // Elio
    expect(creature(110).types).toContain('poison'); // Vipéra
    expect(creature(68).types).toContain('fighting'); // Bastien
    expect(creature(94).types).toContain('ghost'); // Octavia
    expect(creature(149).types).toContain('dragon'); // Azur
  });

  it('marque les trois gardiens et le n° 150 comme légendaires, le n° 151 comme mythique', () => {
    for (const id of [144, 145, 146, 150]) expect(creature(id).rarity).toBe('legendary');
    expect(creature(151).rarity).toBe('mythical');
    expect(ds.creatures.filter((c) => c.rarity !== 'standard')).toHaveLength(5);
  });
});

describe('Éveil Prisme', () => {
  it('porte sur les 15 rôles Méga de la skill', () => {
    const species = ds.awakenings.map((a) => a.species).sort((a, b) => a - b);
    expect(species).toEqual([3, 6, 6, 9, 15, 18, 65, 80, 94, 115, 127, 130, 142, 150, 150]);
  });

  it('garde les PV de base et ajoute exactement 100 au total', () => {
    for (const a of ds.awakenings) {
      const base = creature(a.species);
      expect(a.baseStats.hp, a.name).toBe(base.baseStats.hp);
      expect(a.bst, a.name).toBe(base.bst + 100);
    }
  });

  it('associe à chaque forme le talent du rôle Méga correspondant', () => {
    const ability = Object.fromEntries(ds.awakenings.map((a) => [a.id, a.ability]));
    expect(ability).toEqual({
      moundbrock_awakened: 'mossy_mantle', // Isograisse
      pyroram_forge: 'brute_assault', // Griffe Dure
      pyroram_solar: 'blazing_dawn', // Sécheresse
      diveropus_awakened: 'brass_cannons', // Méga Blaster
      pincerwig_awakened: 'pure_affinity', // Adaptabilité
      highsoar_awakened: 'true_aim', // Annule Garde
      hareacle_awakened: 'mind_mirror', // Calque
      pearlmit_awakened: 'nacre_shell', // Coque Armure
      miasmire_awakened: 'misty_grip', // Marque Ombre
      mopossum_awakened: 'mother_duo', // Amour Filial
      acridor_awakened: 'sky_breath', // Peau Céleste
      abysspike_awakened: 'abyssal_fury', // Brise Moule
      fossifly_awakened: 'brute_assault', // Griffe Dure
      syntherion_blade: 'unbending_heart', // Impassible
      syntherion_mind: 'eternal_vigil', // Insomnia
    });
  });

  it('a une Gemme distincte par forme, rangée dans les objets', () => {
    const gems = ds.items.filter((i) => i.category === 'awakening_gem');
    expect(gems).toHaveLength(15);
    for (const a of ds.awakenings) expect(gems.some((g) => g.id === a.gem.itemId)).toBe(true);
  });

  it("place le talent Adaptabilité sur un STAB de 2", () => {
    const pure = ds.abilities.find((a) => a.id === 'pure_affinity');
    expect(pure?.effect).toEqual({ kind: 'stabBoost', stab: 2 });
  });
});

describe('valeurs dérivées', () => {
  it('remplace chaque échange par niveau 37 ou Câble de Lien', () => {
    const bonds = ds.creatures.flatMap((c) => c.evolutions.filter((e) => e.method === 'bond'));
    expect(bonds.length).toBe(SPREADSHEET_EVOLUTIONS.filter((e) => e.method === 'bond').length);
    expect(ds.items.find((i) => i.id === 'bond_cable')?.name).toBe('Câble de Lien');
  });

  it('donne 1 à 3 points d’EV par créature', () => {
    for (const c of ds.creatures) {
      const total = Object.values(c.evYield).reduce((s, v) => s + (v ?? 0), 0);
      expect(total, c.name.fr).toBeGreaterThanOrEqual(1);
      expect(total, c.name.fr).toBeLessThanOrEqual(3);
    }
  });

  it('donne un taux de capture de 3 aux légendaires', () => {
    for (const c of ds.creatures.filter((x) => x.rarity === 'legendary')) expect(c.catchRate).toBe(3);
  });

  it('fait apprendre à chaque évolution toutes les machines de sa pré-évolution', () => {
    for (const c of ds.creatures) {
      if (c.evolvesFrom === null) continue;
      const parent = creature(c.evolvesFrom);
      for (const m of parent.machines) expect(c.machines, `${c.name.fr} / ${m}`).toContain(m);
    }
  });

  it('rend Déferlante (DE03) accessible à toutes les créatures de type Eau qui apprennent des machines', () => {
    const water = ds.creatures.filter((x) => x.types.includes('water') && x.machines.length > 0);
    expect(water.length).toBeGreaterThanOrEqual(25);
    for (const c of water) expect(c.machines, c.name.fr).toContain('DE03');
  });

  it('laisse Magicarpe sans machine, comme le rôle n° 129', () => {
    expect(creature(129).machines).toEqual([]);
    expect(creature(130).machines).toContain('DE03');
  });

  it('laisse Métamorph sans machine, avec sa seule attaque de copie', () => {
    const m = creature(132);
    expect(m.machines).toEqual([]);
    expect(m.learnset).toEqual([{ level: 1, move: 'living_reflection' }]);
  });

  it('donne toutes les machines à Mew', () => {
    expect(creature(151).machines).toHaveLength(ds.machines.length);
  });

  it('applique les filtres de branche d’Évoli', () => {
    const moves = (id: number) => creature(id).learnset.map((e) => e.move);
    expect(moves(133)).not.toContain('tide_pulse');
    expect(moves(134)).toContain('abyss_cannon');
    expect(moves(134)).not.toContain('sky_bolt');
    expect(moves(135)).toContain('sky_bolt');
    expect(moves(136)).toContain('conflagration');
  });

  it('a des stats de base entières entre 1 et 255', () => {
    for (const c of ds.creatures) {
      for (const k of STAT_KEYS) {
        expect(Number.isInteger(c.baseStats[k])).toBe(true);
        expect(c.baseStats[k]).toBeGreaterThanOrEqual(1);
        expect(c.baseStats[k]).toBeLessThanOrEqual(255);
      }
    }
  });
});

describe('le validateur détecte les erreurs', () => {
  const broken = (mutate: (d: Dataset) => void) => {
    const copy = structuredClone(ds);
    mutate(copy);
    return validateDataset(copy).errors;
  };

  it('une forme Éveillée qui change les PV', () => {
    const errors = broken((d) => {
      const a = d.awakenings[0];
      if (a) {
        a.baseStats.hp += 1;
        a.bst += 1;
      }
    });
    expect(errors.some((e) => e.includes('PV de base'))).toBe(true);
  });

  it('une attaque inconnue dans un learnset', () => {
    const errors = broken((d) => d.creatures[0]?.learnset.push({ level: 99, move: 'nope' }));
    expect(errors.some((e) => e.includes('attaque inconnue nope'))).toBe(true);
  });

  it('une créature manquante', () => {
    const errors = broken((d) => {
      d.creatures = d.creatures.filter((c) => c.id !== 77);
    });
    expect(errors.some((e) => e.includes('Créatures : 150'))).toBe(true);
    expect(errors.some((e) => e.includes('numéro 77'))).toBe(true);
  });

  it('un nom en double', () => {
    const errors = broken((d) => {
      const [a, b] = d.creatures;
      if (a && b) b.name.fr = a.name.fr;
    });
    expect(errors.some((e) => e.includes('Noms français de créature en double'))).toBe(true);
  });

  it('une attaque que personne ne peut apprendre', () => {
    const errors = broken((d) => {
      for (const c of d.creatures) c.learnset = c.learnset.filter((e) => e.move !== 'whiteout' || e.level === 1);
      d.machines = d.machines.filter((m) => m.move !== 'whiteout');
    });
    expect(errors.some((e) => e.includes('(whiteout)'))).toBe(true);
  });
});
