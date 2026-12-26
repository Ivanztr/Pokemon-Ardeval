/**
 * Construit le jeu de données complet à partir des sources de data-src/.
 * Tout est déterministe : deux exécutions donnent exactement les mêmes fichiers.
 *
 * Valeurs dérivées quand la source ne les fixe pas (règles signalées comme nouvelles) :
 * - stade d'évolution : déduit des chaînes d'évolution ;
 * - taux de capture : légendaire 3, mythique 45 ; base 190 (total ≤ 300) ou 120 ;
 *   intermédiaire 90 ; forme finale 45 ; sans évolution 45 / 60 / 90 selon le total (≥ 500 / ≥ 450 / moins) ;
 * - XP de base : total des stats × 0,20 (base), 0,35 (intermédiaire), 0,45 (finale, légendaire),
 *   0,38 (sans évolution) ;
 * - EV donnés : 1 (base), 2 (intermédiaire ou sans évolution), 3 (finale, légendaire), sur la meilleure
 *   stat ; partagés 1 point avec la deuxième si elle est à moins de 10 % ;
 * - DT/DE compatibles : règle de la machine + couverture de la famille + ajouts explicites ;
 *   une évolution apprend toujours ce que sa pré-évolution apprend ;
 * - objets (phase 5) : poche déduite de la catégorie ; chaque DT et DE devient un objet de la poche DT/DE
 *   (prix d'une DT : 3 000 ; une DE ne se vend pas) ; les Gemmes ne se vendent pas.
 */
import { ABILITIES_SRC } from '../../data-src/abilities';
import { AWAKENINGS_SRC } from '../../data-src/awakenings';
import { BALLS_SRC, FOSSILS_SRC, KEY_ITEMS_SRC, POCKET_ITEMS_SRC, type ItemSrc } from '../../data-src/items';
import { MACHINES_SRC } from '../../data-src/machines';
import { MOVES_SRC } from '../../data-src/moves';
import { NATURES_SRC } from '../../data-src/natures';
import { SHOPS_SRC } from '../../data-src/shops';
import { FAMILIES_SRC } from '../../data-src/species';
import type { FamilySrc, SpeciesSrc, Stats6 } from '../../data-src/species/define';
import { TERMS } from '../../data-src/terms';
import { TYPES_SRC } from '../../data-src/types';
import {
  STAT_KEYS,
  type AbilityData,
  type AwakeningData,
  type BagPocket,
  type CreatureData,
  type Dataset,
  type ItemCategory,
  type ItemData,
  type LearnsetEntry,
  type MachineData,
  type MoveData,
  type StatBlock,
  type StatKey,
  type TypeData,
  type TypeId,
} from '../../src/data/schema';

export const DATA_VERSION = 1;

/** Prix d'une DT en boutique (nouveau, phase 5). Une DE ne se vend pas. */
export const MACHINE_PRICE = 3000;

/** Poche du sac de chaque catégorie d'objet. */
export const POCKET_OF: Record<ItemCategory, BagPocket> = {
  medicine: 'items',
  battle: 'items',
  vitamin: 'items',
  evolution: 'items',
  ball: 'balls',
  machine: 'machines',
  awakening_gem: 'gems',
  fossil: 'key',
  key: 'key',
};

const toItem = (src: ItemSrc): ItemData => ({
  id: src.id,
  name: src.name,
  category: src.category,
  pocket: POCKET_OF[src.category],
  price: src.price,
  description: src.description,
  effect: src.effect ? structuredClone(src.effect) : null,
});

/** Place d'une créature dans sa famille, utilisée pour les valeurs par défaut. */
export type EvolutionRole = 'basic' | 'middle' | 'final' | 'single';

export function toStatBlock(s: Stats6): StatBlock {
  return { hp: s[0], atk: s[1], def: s[2], spa: s[3], spd: s[4], spe: s[5] };
}

export function statTotal(b: StatBlock): number {
  return STAT_KEYS.reduce((sum, k) => sum + b[k], 0);
}

interface SpeciesContext {
  src: SpeciesSrc;
  family: FamilySrc;
  evolvesFrom: number | null;
  stage: number;
  role: EvolutionRole;
}

/** Associe chaque créature à sa famille, sa pré-évolution, son stade et son rôle. */
function buildContexts(families: readonly FamilySrc[]): Map<number, SpeciesContext> {
  const parent = new Map<number, number>();
  const raw = new Map<number, { src: SpeciesSrc; family: FamilySrc }>();
  for (const family of families) {
    for (const src of family.species) {
      raw.set(src.id, { src, family });
      for (const evo of src.evo ?? []) parent.set(evo.to, src.id);
    }
  }
  const stageOf = (id: number, guard = 0): number => {
    const p = parent.get(id);
    if (p === undefined || guard > 5) return 1;
    return 1 + stageOf(p, guard + 1);
  };
  const contexts = new Map<number, SpeciesContext>();
  for (const [id, { src, family }] of raw) {
    const stage = stageOf(id);
    const evolves = (src.evo ?? []).length > 0;
    const role: EvolutionRole =
      stage === 1 ? (evolves ? 'basic' : 'single') : evolves ? 'middle' : 'final';
    contexts.set(id, { src, family, evolvesFrom: parent.get(id) ?? null, stage, role });
  }
  return contexts;
}

function expandLearnset(ctx: SpeciesContext): LearnsetEntry[] {
  const entries: LearnsetEntry[] = [];
  const seen = new Set<string>();
  const applicable = ctx.family.learnset.filter(([, , filter]) => {
    if (filter === undefined) return true;
    if (typeof filter === 'number') return ctx.stage >= filter;
    return filter.includes(ctx.src.id);
  });
  const sorted = [...applicable].sort((a, b) => a[0] - b[0]);
  for (const [level, move] of sorted) {
    if (seen.has(move)) continue;
    seen.add(move);
    entries.push({ level, move });
  }
  return entries;
}

function defaultCatchRate(ctx: SpeciesContext, bst: number): number {
  const rarity = ctx.src.rarity ?? 'standard';
  if (rarity === 'legendary') return 3;
  if (rarity === 'mythical') return 45;
  switch (ctx.role) {
    case 'basic':
      return bst <= 300 ? 190 : 120;
    case 'middle':
      return 90;
    case 'final':
      return 45;
    case 'single':
      return bst >= 500 ? 45 : bst >= 450 ? 60 : 90;
  }
}

function defaultBaseXp(ctx: SpeciesContext, bst: number): number {
  const rarity = ctx.src.rarity ?? 'standard';
  const factor =
    rarity !== 'standard'
      ? 0.45
      : { basic: 0.2, middle: 0.35, final: 0.45, single: 0.38 }[ctx.role];
  return Math.round(bst * factor);
}

function deriveEvYield(ctx: SpeciesContext, stats: StatBlock): Partial<StatBlock> {
  const rarity = ctx.src.rarity ?? 'standard';
  const points =
    rarity !== 'standard' ? 3 : { basic: 1, middle: 2, final: 3, single: 2 }[ctx.role];
  const ranked: StatKey[] = [...STAT_KEYS].sort((a, b) => stats[b] - stats[a]);
  const top = ranked[0] as StatKey;
  const second = ranked[1] as StatKey;
  if (points >= 2 && stats[second] >= stats[top] * 0.9) {
    return { [top]: points - 1, [second]: 1 };
  }
  return { [top]: points };
}

/** Règles automatiques des Disques d'Exploration. */
function fieldAuto(move: string, types: readonly TypeId[], atk: number): boolean {
  const has = (t: TypeId) => types.includes(t);
  switch (move) {
    case 'reap':
      return has('grass') || has('bug');
    case 'take_flight':
      return has('flying');
    case 'breaker_wave':
      return has('water');
    case 'push':
      return (has('fighting') || has('rock') || has('ground')) && atk >= 70;
    case 'glow':
      return has('electric') || has('psychic') || has('fairy');
    default:
      return false;
  }
}

function ownMachines(ctx: SpeciesContext, stats: StatBlock, moveTypes: Map<string, TypeId>): Set<string> {
  const { src, family, role } = ctx;
  const result = new Set<string>();
  if (src.noMachines) return result;
  if (src.allMachines) {
    for (const m of MACHINES_SRC) result.add(m.id);
    return result;
  }
  const coverage = new Set<TypeId>([...src.types, ...(family.machineTypes ?? [])]);
  const explicit = new Set<string>([...(family.machinesExtra ?? []), ...(src.machinesExtra ?? [])]);
  const fieldList = new Set<string>([...(family.field ?? []), ...(src.field ?? [])]);
  const isFinal = role === 'final' || role === 'single';
  for (const m of MACHINES_SRC) {
    let ok = explicit.has(m.id);
    if (!ok) {
      switch (m.rule) {
        case 'universal':
          ok = true;
          break;
        case 'finals':
          ok = isFinal;
          break;
        case 'type':
          ok = coverage.has(moveTypes.get(m.move) as TypeId);
          break;
        case 'physical':
          ok = stats.atk >= stats.spa;
          break;
        case 'special':
          ok = stats.spa >= stats.atk;
          break;
        case 'explicit':
          ok = false;
          break;
        case 'field':
          ok = fieldList.has(m.move) || fieldAuto(m.move, src.types, stats.atk);
          break;
      }
    }
    if (ok) result.add(m.id);
  }
  return result;
}

/** Construit l'ensemble des données à partir des sources. */
export function buildDataset(): Dataset {
  const types: TypeData[] = TYPES_SRC.map((t) => ({
    ...t,
    superEffective: [...t.superEffective],
    notVeryEffective: [...t.notVeryEffective],
    noEffect: [...t.noEffect],
  }));

  const machineByMove = new Map<string, string>();
  for (const m of MACHINES_SRC) machineByMove.set(m.move, m.id);

  const moves: MoveData[] = MOVES_SRC.map((m) => ({
    id: m.id,
    name: m.name,
    type: m.type,
    category: m.category,
    power: m.power,
    accuracy: m.accuracy,
    pp: m.pp,
    priority: m.priority,
    critStage: m.critStage,
    flags: [...m.flags],
    effect: m.effect,
    effectChance: m.effectChance,
    weatherAccuracy: m.weatherAccuracy,
    description: m.description,
    machine: machineByMove.get(m.id) ?? null,
  }));
  const moveTypes = new Map<string, TypeId>(moves.map((m) => [m.id, m.type]));

  const machines: MachineData[] = MACHINES_SRC.map((m) => ({
    id: m.id,
    kind: m.field ? 'field' : 'technique',
    move: m.move,
    rule: m.rule,
    field: m.field ? { ...m.field } : null,
  }));
  const machineOrder = new Map<string, number>(machines.map((m, i) => [m.id, i]));

  const contexts = buildContexts(FAMILIES_SRC);
  const byStage = [...contexts.values()].sort((a, b) => a.stage - b.stage || a.src.id - b.src.id);

  const machineSets = new Map<number, Set<string>>();
  for (const ctx of byStage) {
    const stats = toStatBlock(ctx.src.stats);
    const set = ownMachines(ctx, stats, moveTypes);
    if (ctx.evolvesFrom !== null && !ctx.src.noMachines) {
      for (const id of machineSets.get(ctx.evolvesFrom) ?? []) set.add(id);
    }
    machineSets.set(ctx.src.id, set);
  }

  const awakeningsBySpecies = new Map<number, string[]>();
  for (const a of AWAKENINGS_SRC) {
    const list = awakeningsBySpecies.get(a.species) ?? [];
    list.push(a.id);
    awakeningsBySpecies.set(a.species, list);
  }

  const creatures: CreatureData[] = [...contexts.values()]
    .sort((a, b) => a.src.id - b.src.id)
    .map((ctx) => {
      const { src, family } = ctx;
      const baseStats = toStatBlock(src.stats);
      const bst = statTotal(baseStats);
      const machinesList = [...(machineSets.get(src.id) ?? [])].sort(
        (a, b) => (machineOrder.get(a) ?? 0) - (machineOrder.get(b) ?? 0),
      );
      return {
        id: src.id,
        key: src.key,
        name: { fr: src.fr, en: src.en },
        types: [...src.types],
        baseStats,
        bst,
        catchRate: src.catchRate ?? defaultCatchRate(ctx, bst),
        baseXp: src.baseXp ?? defaultBaseXp(ctx, bst),
        growthRate: family.growth,
        evYield: deriveEvYield(ctx, baseStats),
        learnset: expandLearnset(ctx),
        machines: machinesList,
        evolutions: (src.evo ?? []).map((e) => ({ ...e })),
        evolvesFrom: ctx.evolvesFrom,
        family: family.key,
        stage: ctx.stage,
        rarity: src.rarity ?? 'standard',
        dex: { text: src.dex, heightM: src.heightM, weightKg: src.weightKg },
        awakenings: awakeningsBySpecies.get(src.id) ?? [],
      };
    });
  const creatureById = new Map(creatures.map((c) => [c.id, c]));

  const awakenings: AwakeningData[] = AWAKENINGS_SRC.map((a) => {
    const baseStats = toStatBlock(a.stats);
    return {
      id: a.id,
      species: a.species,
      name: a.name,
      types: [...a.types],
      baseStats,
      bst: statTotal(baseStats),
      ability: a.ability,
      gem: { itemId: a.gemId, name: a.gemName },
      obtain: a.obtain,
    };
  });

  const abilities: AbilityData[] = ABILITIES_SRC.map((a) => ({ ...a }));

  const gemItems: ItemData[] = AWAKENINGS_SRC.map((a) => {
    const species = creatureById.get(a.species);
    const speciesName = species ? species.name.fr : `n° ${a.species}`;
    return toItem({
      id: a.gemId,
      name: a.gemName,
      category: 'awakening_gem',
      price: 0,
      description: `Tenue par ${speciesName}, elle permet l'${TERMS.awakening.name} en ${a.name}.`,
      effect: null,
    });
  });
  const moveById = new Map(moves.map((m) => [m.id, m]));
  const machineItems: ItemData[] = machines.map((m) => {
    const move = moveById.get(m.move);
    const label = m.kind === 'technique' ? TERMS.machines.technique : TERMS.machines.field;
    return toItem({
      id: m.id,
      name: `${m.id} ${move?.name ?? m.move}`,
      category: 'machine',
      price: m.kind === 'technique' ? MACHINE_PRICE : 0,
      description: `${label} : apprend ${move?.name ?? m.move} à une créature compatible. Il ne s'use pas.`,
      effect: null,
    });
  });
  // Ordre du sac : poche par poche, dans l'ordre des sources.
  const items: ItemData[] = [
    ...POCKET_ITEMS_SRC.map(toItem),
    ...BALLS_SRC.map(toItem),
    ...machineItems,
    ...gemItems,
    ...KEY_ITEMS_SRC.map(toItem),
    ...FOSSILS_SRC.map(toItem),
  ];
  const shops = SHOPS_SRC.map((shop) => ({ ...shop, stock: [...shop.stock] }));

  return {
    meta: {
      dataVersion: DATA_VERSION,
      counts: {
        types: types.length,
        moves: moves.length,
        creatures: creatures.length,
        awakenings: awakenings.length,
        abilities: abilities.length,
        machines: machines.length,
        items: items.length,
        natures: NATURES_SRC.length,
        shops: shops.length,
      },
    },
    types,
    moves,
    creatures,
    awakenings,
    abilities,
    machines,
    items,
    shops,
    natures: NATURES_SRC.map((n) => ({ ...n })),
    terms: structuredClone(TERMS),
  };
}
