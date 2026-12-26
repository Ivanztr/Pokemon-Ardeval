/**
 * Aide à la déclaration compacte des attaques.
 * L'identifiant est conservé comme type littéral, ce qui permet de typer les learnsets
 * (une faute de frappe dans un identifiant d'attaque est détectée par `npm run typecheck`).
 */
import type {
  MoveCategory,
  MoveEffect,
  MoveFlag,
  TypeId,
  Weather,
} from '../../src/data/schema';

export interface MoveOptions {
  priority?: number;
  critStage?: number;
  flags?: MoveFlag[];
  effect?: MoveEffect;
  /** Chance de l'effet en % ; absent = toujours. */
  chance?: number;
  weatherAccuracy?: Partial<Record<Weather, number | null>>;
}

export interface MoveSrc<I extends string = string> {
  id: I;
  name: string;
  type: TypeId;
  category: MoveCategory;
  power: number | null;
  accuracy: number | null;
  pp: number;
  priority: number;
  critStage: number;
  flags: MoveFlag[];
  effect: MoveEffect | null;
  effectChance: number | null;
  weatherAccuracy: Partial<Record<Weather, number | null>> | null;
  description: string;
}

/**
 * Déclare une attaque.
 * @param power    null si l'attaque n'a pas de puissance fixe
 * @param accuracy null si l'attaque ne rate jamais
 */
export function mv<I extends string>(
  id: I,
  name: string,
  type: TypeId,
  category: MoveCategory,
  power: number | null,
  accuracy: number | null,
  pp: number,
  description: string,
  options: MoveOptions = {},
): MoveSrc<I> {
  return {
    id,
    name,
    type,
    category,
    power,
    accuracy,
    pp,
    priority: options.priority ?? 0,
    critStage: options.critStage ?? 0,
    flags: options.flags ?? [],
    effect: options.effect ?? null,
    effectChance: options.chance ?? null,
    weatherAccuracy: options.weatherAccuracy ?? null,
    description,
  };
}

// Raccourcis pour les effets fréquents.
export const status = (s: 'brn' | 'frz' | 'par' | 'psn' | 'tox' | 'slp'): MoveEffect => ({
  kind: 'status',
  status: s,
});
export const selfBoost = (changes: Partial<Record<'atk' | 'def' | 'spa' | 'spd' | 'spe' | 'acc' | 'eva', number>>): MoveEffect => ({
  kind: 'statChange',
  target: 'self',
  changes,
});
export const foeDrop = (changes: Partial<Record<'atk' | 'def' | 'spa' | 'spd' | 'spe' | 'acc' | 'eva', number>>): MoveEffect => ({
  kind: 'statChange',
  target: 'foe',
  changes,
});
