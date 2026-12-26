import { describe, expect, it } from 'vitest';
import { AWAKENINGS, CREATURES, TYPES } from '../src/data';
import { TYPE_IDS, type TypeId } from '../src/data/schema';
import { defensiveProfile, formatMultiplier, typeEffectiveness, typeFactor } from '../src/core/types/chart';
import { EFFECTIVENESS_MESSAGES, effectivenessKind, effectivenessMessage } from '../src/core/types/messages';
import { TYPE_CHART_COLUMNS, referenceFactor } from './fixtures/type-chart';

describe('les 18 types', () => {
  it('suivent la liste du cahier des charges (Électrik renommé Électrique en phase 1)', () => {
    expect(TYPES.map((t) => t.name)).toEqual([
      'Normal', 'Feu', 'Eau', 'Plante', 'Électrique', 'Glace', 'Combat', 'Poison', 'Sol',
      'Vol', 'Psy', 'Insecte', 'Roche', 'Spectre', 'Dragon', 'Ténèbres', 'Acier', 'Fée',
    ]);
    expect(TYPE_CHART_COLUMNS).toEqual(TYPE_IDS);
  });
});

describe('table d’efficacité', () => {
  it('correspond case par case à la grille de référence (324 cases)', () => {
    for (const attack of TYPE_IDS) {
      for (const defender of TYPE_IDS) {
        expect(typeFactor(attack, defender), `${attack} → ${defender}`).toBe(referenceFactor(attack, defender));
      }
    }
  });

  it('compte 51 cases ×2, 61 cases ×0,5, 8 immunités et 204 neutres', () => {
    const counts = { 2: 0, 0.5: 0, 0: 0, 1: 0 } as Record<number, number>;
    for (const a of TYPE_IDS) for (const d of TYPE_IDS) counts[typeFactor(a, d)] = (counts[typeFactor(a, d)] ?? 0) + 1;
    expect(counts).toEqual({ 2: 51, 0.5: 61, 0: 8, 1: 204 });
  });

  it('contient exactement les 8 immunités modernes', () => {
    const immunities = TYPE_IDS.flatMap((a) => TYPE_IDS.filter((d) => typeFactor(a, d) === 0).map((d) => `${a}>${d}`));
    expect(immunities.sort()).toEqual(
      [
        'normal>ghost',
        'electric>ground',
        'fighting>ghost',
        'poison>steel',
        'ground>flying',
        'psychic>dark',
        'ghost>normal',
        'dragon>fairy',
      ].sort(),
    );
  });

  it('applique les règles modernes (Acier et Fée)', () => {
    expect(typeFactor('ghost', 'steel')).toBe(1);
    expect(typeFactor('dark', 'steel')).toBe(1);
    expect(typeFactor('fairy', 'dragon')).toBe(2);
    expect(typeFactor('steel', 'fairy')).toBe(2);
    expect(typeFactor('bug', 'poison')).toBe(0.5);
    expect(typeFactor('poison', 'bug')).toBe(1);
    expect(typeFactor('ice', 'fire')).toBe(0.5);
    expect(typeFactor('ghost', 'psychic')).toBe(2);
  });

  it('refuse un type inconnu', () => {
    expect(() => typeFactor('laser' as TypeId, 'fire')).toThrow();
    expect(() => typeEffectiveness('fire', [])).toThrow();
  });
});

describe('doubles types : multiplicateurs cumulés', () => {
  it('donne ×4, ×0,25 et ×0', () => {
    expect(typeEffectiveness('fire', ['grass', 'bug'])).toBe(4);
    expect(typeEffectiveness('ice', ['ground', 'flying'])).toBe(4);
    expect(typeEffectiveness('grass', ['fire', 'dragon'])).toBe(0.25);
    expect(typeEffectiveness('fighting', ['poison', 'flying'])).toBe(0.25);
    expect(typeEffectiveness('electric', ['water', 'ground'])).toBe(0);
    expect(typeEffectiveness('ground', ['fire', 'flying'])).toBe(0);
  });

  it('compense ×2 et ×0,5 en ×1', () => {
    expect(typeEffectiveness('water', ['fire', 'water'])).toBe(1);
    expect(typeEffectiveness('rock', ['flying', 'fighting'])).toBe(1);
  });

  it('ne compte pas deux fois un type répété', () => {
    expect(typeEffectiveness('fire', ['grass', 'grass'])).toBe(2);
  });

  it('vaut toujours le produit des deux types, pour chaque créature et chaque forme Éveillée', () => {
    const defenders = [...CREATURES.map((c) => c.types), ...AWAKENINGS.map((a) => a.types)];
    for (const types of defenders) {
      for (const attack of TYPE_IDS) {
        const expected = types.reduce((p, t) => p * referenceFactor(attack, t), 1);
        expect(typeEffectiveness(attack, types)).toBe(expected);
      }
    }
  });

  it('gère le double type Eau / Ténèbres (forme Éveillée de Léviator)', () => {
    const abyss = AWAKENINGS.find((a) => a.id === 'abysspike_awakened');
    expect(abyss?.types).toEqual(['water', 'dark']);
    const types = abyss?.types ?? [];
    expect(typeEffectiveness('psychic', types)).toBe(0);
    expect(typeEffectiveness('electric', types)).toBe(2);
    expect(typeEffectiveness('fairy', types)).toBe(2);
    expect(typeEffectiveness('ghost', types)).toBe(0.5);
    expect(typeEffectiveness('fire', types)).toBe(0.5);
  });
});

describe('profil défensif', () => {
  it('range les 18 types d’attaque par multiplicateur', () => {
    const p = defensiveProfile(['grass', 'bug']);
    expect(p.quadruple).toEqual(['fire', 'flying']);
    expect(p.double).toEqual(['ice', 'poison', 'bug', 'rock']);
    expect(p.quarter).toEqual(['grass', 'ground']);
    expect(p.half).toEqual(['water', 'electric', 'fighting']);
    expect(p.immune).toEqual([]);
    const total = p.quadruple.length + p.double.length + p.neutral.length + p.half.length + p.quarter.length + p.immune.length;
    expect(total).toBe(18);
  });

  it('liste les immunités d’un type simple', () => {
    expect(defensiveProfile(['ghost']).immune).toEqual(['normal', 'fighting']);
    expect(defensiveProfile(['steel']).immune).toEqual(['poison']);
    expect(defensiveProfile(['normal']).double).toEqual(['fighting']);
  });
});

describe('messages d’efficacité', () => {
  it('reprend les trois messages du cahier des charges', () => {
    expect(EFFECTIVENESS_MESSAGES.superEffective).toBe("C'est super efficace !");
    expect(EFFECTIVENESS_MESSAGES.notVeryEffective).toBe("Ce n'est pas très efficace…");
    expect(EFFECTIVENESS_MESSAGES.immune).toBe("Ça n'affecte pas…");
  });

  it('choisit le message selon le multiplicateur final', () => {
    expect(effectivenessMessage(4)).toBe("C'est super efficace !");
    expect(effectivenessMessage(2)).toBe("C'est super efficace !");
    expect(effectivenessMessage(1)).toBeNull();
    expect(effectivenessMessage(0.5)).toBe("Ce n'est pas très efficace…");
    expect(effectivenessMessage(0.25)).toBe("Ce n'est pas très efficace…");
    expect(effectivenessMessage(0)).toBe("Ça n'affecte pas…");
    expect(effectivenessMessage(0, 'Herbizarre')).toBe("Ça n'affecte pas Herbizarre…");
    expect(effectivenessKind(0.25)).toBe('notVeryEffective');
    expect(effectivenessKind(1)).toBe('neutral');
  });

  it('écrit les multiplicateurs avec une virgule', () => {
    expect(formatMultiplier(4)).toBe('×4');
    expect(formatMultiplier(0.5)).toBe('×0,5');
    expect(formatMultiplier(0.25)).toBe('×0,25');
    expect(formatMultiplier(0)).toBe('×0');
  });
});
