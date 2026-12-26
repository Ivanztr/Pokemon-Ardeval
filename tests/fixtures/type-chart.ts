/**
 * Référence indépendante de la table d'efficacité moderne, écrite sous forme de grille
 * (et non de listes comme data-src/types.ts) pour qu'une erreur de recopie dans l'une
 * des deux formes soit détectée par les tests.
 *
 * Lignes : type de l'attaque. Colonnes : type du défenseur, dans l'ordre de TYPE_IDS.
 *   2 = ×2   h = ×0,5   0 = ×0   . = ×1
 */
export const TYPE_CHART_COLUMNS = [
  'normal', 'fire', 'water', 'grass', 'electric', 'ice', 'fighting', 'poison', 'ground',
  'flying', 'psychic', 'bug', 'rock', 'ghost', 'dragon', 'dark', 'steel', 'fairy',
] as const;

//                                  Nor Feu Eau Pla Éle Gla Com Poi Sol Vol Psy Ins Roc Spe Dra Tén Aci Fée
export const TYPE_CHART_GRID: Record<string, string> = {
  normal: /*   */ '.   .   .   .   .   .   .   .   .   .   .   .   h   0   .   .   h   .',
  fire: /*     */ '.   h   h   2   .   2   .   .   .   .   .   2   h   .   h   .   2   .',
  water: /*    */ '.   2   h   h   .   .   .   .   2   .   .   .   2   .   h   .   .   .',
  grass: /*    */ '.   h   2   h   .   .   .   h   2   h   .   h   2   .   h   .   h   .',
  electric: /* */ '.   .   2   h   h   .   .   .   0   2   .   .   .   .   h   .   .   .',
  ice: /*      */ '.   h   h   2   .   h   .   .   2   2   .   .   .   .   2   .   h   .',
  fighting: /* */ '2   .   .   .   .   2   .   h   .   h   h   h   2   0   .   2   2   h',
  poison: /*   */ '.   .   .   2   .   .   .   h   h   .   .   .   h   h   .   .   0   2',
  ground: /*   */ '.   2   .   h   2   .   .   2   .   0   .   h   2   .   .   .   2   .',
  flying: /*   */ '.   .   .   2   h   .   2   .   .   .   .   2   h   .   .   .   h   .',
  psychic: /*  */ '.   .   .   .   .   .   2   2   .   .   h   .   .   .   .   0   h   .',
  bug: /*      */ '.   h   .   2   .   .   h   h   .   h   2   .   .   h   .   2   h   h',
  rock: /*     */ '.   2   .   .   .   2   h   .   h   2   .   2   .   .   .   .   h   .',
  ghost: /*    */ '0   .   .   .   .   .   .   .   .   .   2   .   .   2   .   h   .   .',
  dragon: /*   */ '.   .   .   .   .   .   .   .   .   .   .   .   .   .   2   .   h   0',
  dark: /*     */ '.   .   .   .   .   .   h   .   .   .   2   .   .   2   .   h   .   h',
  steel: /*    */ '.   h   h   .   h   2   .   .   .   .   .   .   2   .   .   .   h   2',
  fairy: /*    */ '.   h   .   .   .   .   2   h   .   .   .   .   .   .   2   2   h   .',
};

const SYMBOL: Record<string, number> = { '2': 2, h: 0.5, '0': 0, '.': 1 };

/** Multiplicateur de référence pour un couple attaquant / défenseur. */
export function referenceFactor(attack: string, defender: string): number {
  const row = TYPE_CHART_GRID[attack];
  if (!row) throw new Error(`Ligne absente : ${attack}`);
  const cells = row.split(/\s+/).filter(Boolean);
  if (cells.length !== TYPE_CHART_COLUMNS.length) throw new Error(`Ligne ${attack} : ${cells.length} cases`);
  const index = TYPE_CHART_COLUMNS.indexOf(defender as (typeof TYPE_CHART_COLUMNS)[number]);
  const symbol = cells[index];
  if (index < 0 || symbol === undefined || !(symbol in SYMBOL)) throw new Error(`Case invalide : ${attack} → ${defender}`);
  return SYMBOL[symbol] as number;
}
