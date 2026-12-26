/**
 * Calcul des dégâts (formule du cahier des charges) :
 *
 *   base = floor(floor(floor(2 × Niveau / 5 + 2) × Puissance × Atq / Déf) / 50) + 2
 *   puis × écran (0,5) × météo × critique (1,5) × aléatoire (0,85–1,00) × STAB (1,5 ; 2 avec
 *   Affinité Pure) × efficacité × brûlure (0,5 en physique) × talent défensif × Éveil Forcé (1,1).
 *
 * Chaque multiplicateur est arrondi à l'inférieur. Une attaque efficace inflige au moins 1 PV.
 * Les talents qui changent la puissance (Assaut Brut, Canons de Laiton, Souffle Céleste) agissent
 * sur la puissance, avant la formule. Un coup critique ignore les baisses d'Attaque du lanceur,
 * les hausses de Défense de la cible et les écrans.
 */
import type { MoveData, TypeId, Weather } from '../../data/schema';
import type { Rng } from '../rng';
import { typeEffectiveness } from '../types/chart';
import { battlerBaseStats, defenderAbility, hasAbilityKind } from './battler';
import { CRIT_MULTIPLIER, applyStage, critChance } from './stages';
import type { Battler } from './types';
import { sandSpDefBoost, weatherDamageMultiplier } from './weather';

export const STAB = 1.5;
export const BURN_MULTIPLIER = 0.5;
export const SCREEN_MULTIPLIER = 0.5;
export const FORCED_AWAKENING_MULTIPLIER = 1.1;
export const RANDOM_MIN = 85;
export const RANDOM_MAX = 100;

/** Type réel de l'attaque (Lutte Désespérée n'a pas de type ; Souffle Céleste change Normal en Vol). */
export function moveTypeFor(attacker: Battler, defender: Battler | null, move: MoveData): TypeId | null {
  if (move.effect?.kind === 'struggle') return null;
  const convert = hasAbilityKind(attacker, defender, 'typeConvert');
  if (convert && move.type === convert.from) return convert.to;
  return move.type;
}

/** Multiplicateur de puissance des talents du lanceur. */
export function abilityPowerMultiplier(attacker: Battler, defender: Battler | null, move: MoveData): number {
  let mult = 1;
  const contact = hasAbilityKind(attacker, defender, 'contactBoost');
  if (contact && move.flags.includes('contact')) mult *= contact.multiplier;
  const flag = hasAbilityKind(attacker, defender, 'flagBoost');
  if (flag && move.flags.includes(flag.flag)) mult *= flag.multiplier;
  const convert = hasAbilityKind(attacker, defender, 'typeConvert');
  if (convert && move.type === convert.from && move.effect?.kind !== 'struggle') mult *= convert.multiplier;
  return mult;
}

/** Bonus de même type (STAB). */
export function stabFor(attacker: Battler, defender: Battler | null, moveType: TypeId | null): number {
  if (!moveType || !attacker.types.includes(moveType)) return 1;
  return hasAbilityKind(attacker, defender, 'stabBoost')?.stab ?? STAB;
}

/** Tire un coup critique (jamais contre Coquille de Nacre). */
export function rollCritical(attacker: Battler, defender: Battler, move: MoveData, rng: Rng): boolean {
  if (defenderAbility(defender, attacker, 'critImmunity')) return false;
  const stage = move.critStage + (attacker.volatile.focusEnergy ? 2 : 0);
  return rng.next() < critChance(stage);
}

/** Dégâts de base de la formule (avant les multiplicateurs). */
export function baseDamage(level: number, power: number, attack: number, defense: number): number {
  const levelFactor = Math.floor((2 * level) / 5 + 2);
  return Math.floor(Math.floor((levelFactor * power * attack) / defense) / 50) + 2;
}

export interface DamageInput {
  attacker: Battler;
  defender: Battler;
  move: MoveData;
  weather: Weather | null;
  /** Écrans du camp de la cible (tours restants). */
  screens: { reflect: number; light: number };
  rng: Rng;
  /** Puissance imposée (second coup de Duo Maternel, confusion…). */
  power?: number;
  /** Critique imposé (null : tiré au sort). */
  crit?: boolean | null;
  /** Ignore le facteur aléatoire (estimations de l'IA). */
  averageRoll?: boolean;
}

export interface DamageResult {
  damage: number;
  effectiveness: number;
  crit: boolean;
  moveType: TypeId | null;
}

export function calcDamage(input: DamageInput): DamageResult {
  const { attacker, defender, move, weather, rng } = input;
  const moveType = moveTypeFor(attacker, defender, move);
  const effectiveness = moveType ? typeEffectiveness(moveType, defender.types) : 1;
  if (effectiveness === 0) return { damage: 0, effectiveness, crit: false, moveType };

  const crit = input.crit ?? rollCritical(attacker, defender, move, rng);
  const physical = move.category === 'physical';
  const atkKey = physical ? 'atk' : 'spa';
  const defKey = physical ? 'def' : 'spd';
  const atkStage = crit ? Math.max(0, attacker.stages[atkKey]) : attacker.stages[atkKey];
  const defStage = crit ? Math.min(0, defender.stages[defKey]) : defender.stages[defKey];
  const attack = applyStage(battlerBaseStats(attacker)[atkKey], atkStage);
  let defense = applyStage(battlerBaseStats(defender)[defKey], defStage);
  if (!physical) defense = Math.floor(defense * sandSpDefBoost(defender, weather));

  const rawPower = input.power ?? move.power ?? 0;
  const power = Math.max(1, Math.floor(rawPower * abilityPowerMultiplier(attacker, defender, move)));

  let damage = baseDamage(attacker.creature.level, power, attack, Math.max(1, defense));
  const screen = physical ? input.screens.reflect : input.screens.light;
  if (!crit && screen > 0) damage = Math.floor(damage * SCREEN_MULTIPLIER);
  damage = Math.floor(damage * weatherDamageMultiplier(weather, moveType));
  if (crit) damage = Math.floor(damage * CRIT_MULTIPLIER);
  const roll = input.averageRoll ? (RANDOM_MIN + RANDOM_MAX) / 2 : rng.int(RANDOM_MIN, RANDOM_MAX);
  damage = Math.floor((damage * roll) / 100);
  damage = Math.floor(damage * stabFor(attacker, defender, moveType));
  damage = Math.floor(damage * effectiveness);
  if (physical && attacker.creature.status === 'brn') damage = Math.floor(damage * BURN_MULTIPLIER);
  const resist = defenderAbility(defender, attacker, 'resistTypes');
  if (resist && moveType && resist.types.includes(moveType)) damage = Math.floor(damage * resist.multiplier);
  if (attacker.forced) damage = Math.floor(damage * FORCED_AWAKENING_MULTIPLIER);
  return { damage: Math.max(1, damage), effectiveness, crit, moveType };
}

/** Dégâts de confusion : attaque typeless de 40 de puissance contre soi-même, sans critique ni aléatoire. */
export function confusionDamage(b: Battler): number {
  const stats = battlerBaseStats(b);
  const attack = applyStage(stats.atk, b.stages.atk);
  const defense = applyStage(stats.def, b.stages.def);
  return Math.max(1, baseDamage(b.creature.level, 40, attack, defense));
}
