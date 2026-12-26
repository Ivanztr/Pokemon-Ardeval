/**
 * Aide à la déclaration des créatures, regroupées par famille d'évolution.
 *
 * Une famille partage :
 * - une courbe de croissance ;
 * - un learnset commun : chaque entrée [niveau, attaque, filtre?] est apprise par toutes les
 *   créatures de la famille, sauf filtre. Filtre nombre = stade minimum (2 ou 3) ;
 *   filtre tableau = liste des numéros qui l'apprennent (évolutions à embranchement) ;
 * - une couverture de DT (`machineTypes`) : types supplémentaires dont la famille peut
 *   apprendre les DT de règle « type » ;
 * - des DT explicites (`machinesExtra`) et des DE explicites (`field`).
 *
 * Les champs absents (taux de capture, XP de base, EV) sont calculés par scripts/lib/derive.ts.
 */
import type { Evolution, GrowthRate, Rarity, TypeId } from '../../src/data/schema';
import type { EvolutionItemId } from '../items';
import type { FieldMoveId, MachineId } from '../machines';
import type { MoveId } from '../moves';

/** PV, Atq, Déf, AtqSpé, DéfSpé, Vit */
export type Stats6 = readonly [number, number, number, number, number, number];

export type LearnEntry = readonly [level: number, move: MoveId, filter?: number | readonly number[]];

export interface SpeciesOptions {
  evo?: Evolution[];
  catchRate?: number;
  baseXp?: number;
  rarity?: Rarity;
  /** N'apprend aucune DT/DE (larves, cocons). */
  noMachines?: boolean;
  /** Apprend toutes les DT et DE. */
  allMachines?: boolean;
  machinesExtra?: MachineId[];
  field?: FieldMoveId[];
}

export interface SpeciesSrc extends SpeciesOptions {
  id: number;
  key: string;
  fr: string;
  en: string;
  types: readonly TypeId[];
  stats: Stats6;
  heightM: number;
  weightKg: number;
  dex: string;
}

export interface FamilySrc {
  key: string;
  growth: GrowthRate;
  machineTypes?: readonly TypeId[];
  machinesExtra?: readonly MachineId[];
  field?: readonly FieldMoveId[];
  learnset: readonly LearnEntry[];
  species: readonly SpeciesSrc[];
}

export const family = (f: FamilySrc): FamilySrc => f;

export function sp(
  id: number,
  key: string,
  fr: string,
  en: string,
  types: readonly TypeId[],
  stats: Stats6,
  heightM: number,
  weightKg: number,
  dex: string,
  options: SpeciesOptions = {},
): SpeciesSrc {
  return { id, key, fr, en, types, stats, heightM, weightKg, dex, ...options };
}

/** Évolution par niveau. */
export const lvl = (to: number, level: number): Evolution => ({ to, method: 'level', level });

/** Évolution par objet (pierre). */
export const stone = (to: number, item: EvolutionItemId): Evolution => ({ to, method: 'item', item });

/** Remplace l'évolution par échange : niveau 37 ou Câble de Lien. */
export const bond = (to: number): Evolution => ({ to, method: 'bond', level: 37, item: 'bond_cable' });

