/**
 * Stages de stats (−6 à +6), précision/esquive et taux de critique.
 *
 * Atq, Déf, AtqSpé, DéfSpé, Vit : ×(2+n)/2 en hausse, ×2/(2−n) en baisse (×4 à +6, ×0,25 à −6).
 * Précision et esquive : ×(3+n)/3 et ×3/(3−n), appliqués à leur différence (précision − esquive).
 * Critique : stage 0 = 1/24 (taux du cahier des charges), 1 = 1/8, 2 = 1/2, 3 et plus = toujours.
 */
import type { BoostableStat } from '../../data/schema';
import type { Stages } from './types';
import { ofName } from '../french';

export const STAGE_MIN = -6;
export const STAGE_MAX = 6;

export function emptyStages(): Stages {
  return { atk: 0, def: 0, spa: 0, spd: 0, spe: 0, acc: 0, eva: 0 };
}

export function clampStage(value: number): number {
  return Math.max(STAGE_MIN, Math.min(STAGE_MAX, value));
}

/** Multiplicateur d'une stat de combat (Atq, Déf, AtqSpé, DéfSpé, Vit). */
export function statStageMultiplier(stage: number): number {
  const s = clampStage(stage);
  return s >= 0 ? (2 + s) / 2 : 2 / (2 - s);
}

/** Multiplicateur de précision pour un stage combiné (précision du lanceur − esquive de la cible). */
export function accuracyStageMultiplier(stage: number): number {
  const s = clampStage(stage);
  return s >= 0 ? (3 + s) / 3 : 3 / (3 - s);
}

/** Applique un stage à une stat, arrondi à l'inférieur, au moins 1. */
export function applyStage(stat: number, stage: number): number {
  return Math.max(1, Math.floor(stat * statStageMultiplier(stage)));
}

/**
 * Change un stage. Retourne le changement réel (0 si la limite est déjà atteinte).
 */
export function changeStage(stages: Stages, stat: BoostableStat, delta: number): number {
  const before = stages[stat];
  const after = clampStage(before + delta);
  stages[stat] = after;
  return after - before;
}

/** Chance de coup critique selon le stage (0 = 1/24). */
export const CRIT_CHANCES: readonly number[] = [1 / 24, 1 / 8, 1 / 2, 1];

export function critChance(stage: number): number {
  const index = Math.max(0, Math.min(CRIT_CHANCES.length - 1, stage));
  return CRIT_CHANCES[index] ?? 1;
}

export const CRIT_MULTIPLIER = 1.5;

/** Noms des stats dans les messages (avec l'article). */
export const STAT_MESSAGE_NAMES: Record<BoostableStat, string> = {
  atk: "L'Attaque",
  def: 'La Défense',
  spa: "L'Attaque Spéciale",
  spd: 'La Défense Spéciale',
  spe: 'La Vitesse',
  acc: 'La Précision',
  eva: "L'Esquive",
};

/** Message de changement de stat : « L'Attaque de X monte beaucoup ! ». */
export function stageMessage(stat: BoostableStat, name: string, requested: number, applied: number): string {
  const subject = `${STAT_MESSAGE_NAMES[stat]} ${ofName(name)}`;
  if (applied === 0) return requested > 0 ? `${subject} ne peut plus monter !` : `${subject} ne peut plus baisser !`;
  const size = Math.abs(applied);
  const verb = applied > 0 ? 'monte' : 'baisse';
  if (size >= 3) return `${subject} ${verb} énormément !`;
  if (size === 2) return `${subject} ${verb} beaucoup !`;
  return `${subject} ${verb} !`;
}
