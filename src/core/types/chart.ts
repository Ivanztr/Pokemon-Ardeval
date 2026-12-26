/**
 * Table d'efficacité des types (logique pure, sans Phaser).
 *
 * La table vient de src/data/types.json : chaque type liste ses cibles à ×2, ×0,5 et ×0.
 * Contre un double type, les multiplicateurs des deux types défenseurs se multiplient,
 * d'où les valeurs possibles : ×4, ×2, ×1, ×0,5, ×0,25 et ×0.
 * Ces valeurs sont exactes en virgule flottante (puissances de 2) : aucun arrondi n'intervient.
 */
import { TYPES } from '../../data';
import { TYPE_IDS, type TypeData, type TypeId } from '../../data/schema';

/** Multiplicateur d'un type attaquant contre UN type défenseur. */
export type TypeFactor = 0 | 0.5 | 1 | 2;

/** Multiplicateur final contre un défenseur à un ou deux types. */
export type Effectiveness = 0 | 0.25 | 0.5 | 1 | 2 | 4;

export type TypeChart = ReadonlyMap<TypeId, ReadonlyMap<TypeId, TypeFactor>>;

/** Construit la matrice attaquant → défenseur à partir des données de types. */
export function buildTypeChart(types: readonly TypeData[]): TypeChart {
  const chart = new Map<TypeId, Map<TypeId, TypeFactor>>();
  for (const attacker of types) {
    const row = new Map<TypeId, TypeFactor>();
    for (const defender of TYPE_IDS) row.set(defender, 1);
    for (const t of attacker.superEffective) row.set(t, 2);
    for (const t of attacker.notVeryEffective) row.set(t, 0.5);
    for (const t of attacker.noEffect) row.set(t, 0);
    chart.set(attacker.id, row);
  }
  return chart;
}

/** La table du jeu. */
export const TYPE_CHART: TypeChart = buildTypeChart(TYPES);

/** Multiplicateur d'un type d'attaque contre un seul type défenseur. */
export function typeFactor(attack: TypeId, defender: TypeId, chart: TypeChart = TYPE_CHART): TypeFactor {
  const factor = chart.get(attack)?.get(defender);
  if (factor === undefined) throw new Error(`Type inconnu : ${attack} contre ${defender}`);
  return factor;
}

/**
 * Multiplicateur d'une attaque contre un défenseur à un ou deux types :
 * produit des multiplicateurs de chaque type défenseur (un type répété ne compte qu'une fois).
 */
export function typeEffectiveness(attack: TypeId, defenders: readonly TypeId[], chart: TypeChart = TYPE_CHART): Effectiveness {
  if (defenders.length === 0) throw new Error('Le défenseur doit avoir au moins un type');
  let product = 1;
  for (const defender of new Set(defenders)) product *= typeFactor(attack, defender, chart);
  return product as Effectiveness;
}

/** Faiblesses, résistances et immunités d'un défenseur, regroupées par multiplicateur. */
export interface DefensiveProfile {
  /** ×4 */
  quadruple: TypeId[];
  /** ×2 */
  double: TypeId[];
  /** ×1 */
  neutral: TypeId[];
  /** ×0,5 */
  half: TypeId[];
  /** ×0,25 */
  quarter: TypeId[];
  /** ×0 */
  immune: TypeId[];
}

/** Ce que chacun des 18 types d'attaque inflige à ce défenseur, dans l'ordre des types. */
export function defensiveProfile(defenders: readonly TypeId[], chart: TypeChart = TYPE_CHART): DefensiveProfile {
  const profile: DefensiveProfile = { quadruple: [], double: [], neutral: [], half: [], quarter: [], immune: [] };
  for (const attack of TYPE_IDS) {
    const m = typeEffectiveness(attack, defenders, chart);
    if (m === 4) profile.quadruple.push(attack);
    else if (m === 2) profile.double.push(attack);
    else if (m === 1) profile.neutral.push(attack);
    else if (m === 0.5) profile.half.push(attack);
    else if (m === 0.25) profile.quarter.push(attack);
    else profile.immune.push(attack);
  }
  return profile;
}

/** Texte d'un multiplicateur : « ×4 », « ×0,5 », « ×0,25 »… (virgule française). */
export function formatMultiplier(multiplier: number): string {
  return `×${String(multiplier).replace('.', ',')}`;
}
