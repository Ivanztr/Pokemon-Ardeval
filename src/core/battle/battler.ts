/**
 * Enveloppe de combat d'une créature : stats effectives, types, talent, états volatils.
 */
import { getAbility, getCreature } from '../../data';
import type { AbilityEffect, StatBlock, StatKey, TypeId } from '../../data/schema';
import { computeStats, displayName, maxHp, type CreatureInstance } from '../creature/instance';
import { applyStage, emptyStages } from './stages';
import type { Battler, SideId, Volatile } from './types';

export function emptyVolatile(): Volatile {
  return {
    confusion: 0,
    flinch: false,
    leechSeed: false,
    trap: null,
    charging: null,
    recharge: false,
    rampage: null,
    rage: null,
    bide: null,
    substitute: 0,
    disabled: null,
    focusEnergy: false,
    toxicCounter: 0,
    physicalDamageThisTurn: 0,
    hitThisTurn: false,
  };
}

export function createBattler(side: SideId, creature: CreatureInstance): Battler {
  return {
    side,
    creature,
    awakening: null,
    forced: false,
    transformed: null,
    types: [...getCreature(creature.species).types],
    ability: null,
    stages: emptyStages(),
    moves: creature.moves,
    volatile: emptyVolatile(),
    lastMove: null,
    actedThisTurn: false,
  };
}

/** Stats de base actuelles (Éveil compris), avant stages. */
export function battlerBaseStats(b: Battler): StatBlock {
  if (b.transformed) return { ...b.transformed.stats, hp: maxHp(b.creature) };
  const stats = computeStats(b.creature, b.awakening?.baseStats);
  // Les PV max ne changent jamais en combat (toutes les formes Éveillées gardent les PV de base).
  return { ...stats, hp: maxHp(b.creature) };
}

export function battlerMaxHp(b: Battler): number {
  return maxHp(b.creature);
}

/** Stat avec son stage (sans paralysie). */
export function battlerStat(b: Battler, key: Exclude<StatKey, 'hp'>): number {
  return applyStage(battlerBaseStats(b)[key], b.stages[key]);
}

/** Vitesse utilisée pour l'ordre d'action : stages et paralysie (×0,5) compris. */
export function effectiveSpeed(b: Battler): number {
  const speed = battlerStat(b, 'spe');
  return b.creature.status === 'par' ? Math.max(1, Math.floor(speed / 2)) : speed;
}

export function hasType(b: Battler, type: TypeId): boolean {
  return b.types.includes(type);
}

/** Nom affiché de la créature. */
export function battlerName(b: Battler): string {
  return displayName(b.creature);
}

/** Espèce affichée (celle copiée par Reflet Vivant, sinon la sienne). */
export function battlerSpecies(b: Battler): number {
  return b.transformed?.species ?? b.creature.species;
}

/**
 * Talent actif. Esprit Miroir copie celui de l'adversaire (s'il en a un).
 * `ignoredBy` : si l'adversaire a Fureur Abyssale et attaque, le talent est ignoré.
 */
export function abilityId(b: Battler, foe: Battler | null): string | null {
  if (!b.ability) return null;
  if (b.ability === 'mind_mirror') {
    const copied = foe?.ability ?? null;
    return copied && copied !== 'mind_mirror' ? copied : null;
  }
  return b.ability;
}

export function abilityEffect(b: Battler, foe: Battler | null): AbilityEffect | null {
  const id = abilityId(b, foe);
  return id ? getAbility(id).effect : null;
}

/** Vrai si le talent du porteur a cet effet (et n'est pas ignoré). */
export function hasAbilityKind<K extends AbilityEffect['kind']>(
  b: Battler,
  foe: Battler | null,
  kind: K,
): Extract<AbilityEffect, { kind: K }> | null {
  const effect = abilityEffect(b, foe);
  return effect && effect.kind === kind ? (effect as Extract<AbilityEffect, { kind: K }>) : null;
}

/** Vrai si l'attaquant ignore les talents de la cible (Fureur Abyssale). */
export function ignoresAbilities(attacker: Battler, defender: Battler): boolean {
  return hasAbilityKind(attacker, defender, 'ignoreFoeAbility') !== null;
}

/** Talent de la cible tel qu'il s'applique contre cet attaquant. */
export function defenderAbility<K extends AbilityEffect['kind']>(
  defender: Battler,
  attacker: Battler,
  kind: K,
): Extract<AbilityEffect, { kind: K }> | null {
  if (ignoresAbilities(attacker, defender)) return null;
  return hasAbilityKind(defender, attacker, kind);
}

/** Réinitialise l'enveloppe quand la créature quitte le terrain (stages, volatils, Éveil). */
export function resetOnLeave(b: Battler): void {
  b.awakening = null;
  b.forced = false;
  b.transformed = null;
  b.types = [...getCreature(b.creature.species).types];
  b.ability = null;
  b.stages = emptyStages();
  b.moves = b.creature.moves;
  b.volatile = emptyVolatile();
  b.lastMove = null;
}

export function isAwakened(b: Battler): boolean {
  return b.awakening !== null;
}
