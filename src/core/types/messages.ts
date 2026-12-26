/**
 * Messages d'efficacité affichés après une attaque (textes du cahier des charges, phase 3).
 * ×4 et ×2 donnent le même message ; ×0,5 et ×0,25 aussi ; ×1 n'en affiche aucun.
 */
export type EffectivenessKind = 'immune' | 'notVeryEffective' | 'neutral' | 'superEffective';

export const EFFECTIVENESS_MESSAGES = {
  superEffective: "C'est super efficace !",
  notVeryEffective: "Ce n'est pas très efficace…",
  immune: "Ça n'affecte pas…",
} as const;

export function effectivenessKind(multiplier: number): EffectivenessKind {
  if (multiplier <= 0) return 'immune';
  if (multiplier < 1) return 'notVeryEffective';
  if (multiplier > 1) return 'superEffective';
  return 'neutral';
}

/**
 * Message à afficher pour un multiplicateur, ou null s'il est neutre.
 * Avec le nom de la cible, le message d'immunité devient « Ça n'affecte pas Herbizarre… ».
 */
export function effectivenessMessage(multiplier: number, targetName?: string): string | null {
  const kind = effectivenessKind(multiplier);
  switch (kind) {
    case 'neutral':
      return null;
    case 'immune':
      return targetName ? `Ça n'affecte pas ${targetName}…` : EFFECTIVENESS_MESSAGES.immune;
    default:
      return EFFECTIVENESS_MESSAGES[kind];
  }
}
