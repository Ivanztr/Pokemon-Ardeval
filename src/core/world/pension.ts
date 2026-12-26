/**
 * Pension de Fleurville : on y laisse une créature, elle gagne de l'XP à chaque pas du joueur.
 *
 * Bible et tableur : la Gemme Kangourex (ex-Kangourexite) récompense le joueur qui fait garder
 * une créature pendant 500 pas. Règles nouvelles (signalées) reprises des jeux de 1re et
 * 2e génération : 1 point d'XP par pas, une seule créature à la fois, frais de
 * 100 pièces + 100 par niveau gagné, pas d'évolution à la pension, et une attaque apprise
 * avec 4 attaques déjà connues remplace la plus ancienne.
 */
import { gainExperience } from '../creature/progression';
import type { CreatureInstance } from '../creature/instance';
import { learnMove } from '../creature/learnset';

export const PENSION_GEM_STEPS = 500;
export const PENSION_BASE_FEE = 100;
export const PENSION_FEE_PER_LEVEL = 100;

export interface PensionState {
  creature: CreatureInstance | null;
  /** Pas faits depuis le dépôt. */
  steps: number;
  /** Niveau au moment du dépôt (pour les frais). */
  levelAtDeposit: number;
}

export function emptyPension(): PensionState {
  return { creature: null, steps: 0, levelAtDeposit: 0 };
}

export function depositInPension(pension: PensionState, creature: CreatureInstance): void {
  pension.creature = creature;
  pension.steps = 0;
  pension.levelAtDeposit = creature.level;
}

/** Un pas du joueur : la créature gardée progresse (l'XP est appliquée au retrait). */
export function pensionStep(pension: PensionState, steps = 1): void {
  if (pension.creature) pension.steps += steps;
}

/** Niveau qu'aura la créature au retrait (pour annoncer les frais). */
export function previewPensionLevel(pension: PensionState): number {
  const creature = pension.creature;
  if (!creature) return 0;
  const copy: CreatureInstance = structuredClone(creature);
  gainExperience(copy, pension.steps);
  return copy.level;
}

export function pensionFee(pension: PensionState): number {
  const gained = Math.max(0, previewPensionLevel(pension) - pension.levelAtDeposit);
  return PENSION_BASE_FEE + PENSION_FEE_PER_LEVEL * gained;
}

/** Les 500 pas de la Gemme sont-ils atteints ? */
export function pensionGemEarned(pension: PensionState): boolean {
  return pension.creature !== null && pension.steps >= PENSION_GEM_STEPS;
}

export interface PensionReturn {
  creature: CreatureInstance;
  levelsGained: number;
  learned: string[];
}

/** Rend la créature avec l'XP gagnée (attaques apprises d'office, la plus ancienne oubliée). */
export function withdrawFromPension(pension: PensionState): PensionReturn | null {
  const creature = pension.creature;
  if (!creature) return null;
  const result = gainExperience(creature, pension.steps);
  const learned: string[] = [];
  for (const event of result.events) {
    if (event.kind === 'moveLearned') learned.push(event.move);
    if (event.kind === 'movePrompt' && learnMove(creature, event.move, 0).kind === 'learned') {
      // Comme à la pension des jeux de 2e génération : la plus ancienne attaque laisse sa place.
      const [oldest] = creature.moves.splice(0, 1);
      if (oldest) creature.moves.push(oldest);
      learned.push(event.move);
    }
  }
  pension.creature = null;
  pension.steps = 0;
  pension.levelAtDeposit = 0;
  return { creature, levelsGained: result.levelsGained, learned };
}
