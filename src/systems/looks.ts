/**
 * Apparences des personnages et objets de la carte.
 * - Personnages (et le spectre) : une ligne de public/sprites/people.png par identifiant,
 *   4 directions × 3 images (arrêt, pas gauche, pas droit). Source : data-src/people.ts.
 * - Objets (Sphère, éboulis, levier…) : une image de public/sprites/props.png chacun.
 * - « creature:<n°> » : créature posée sur la carte.
 */
import type { Dir } from '../core/world/geometry';
import data from '../data/people.json';

const PEOPLE: readonly string[] = data.people;
const PROPS: readonly string[] = data.props;

/** Côté d'une image des deux planches. */
export const LOOK_FRAME = 24;
/** Image de marche : 0 à l'arrêt, 1 et 2 pour les deux pas. */
export type Step = 0 | 1 | 2;

const DIR_ORDER: readonly Dir[] = ['down', 'up', 'left', 'right'];
const STEPS = 3;

/** Numéro d'image d'un personnage dans la planche, null si ce n'est pas un personnage. */
export function personFrame(look: string, dir: Dir, step: Step): number | null {
  const row = PEOPLE.indexOf(look);
  return row < 0 ? null : (row * DIR_ORDER.length + DIR_ORDER.indexOf(dir)) * STEPS + step;
}

/** Numéro d'image d'un objet dans sa planche, null s'il est inconnu. */
export function propFrame(look: string): number | null {
  const i = PROPS.indexOf(look);
  return i < 0 ? null : i;
}

export function creatureOf(look: string): number | null {
  const match = /^creature:(\d+)$/.exec(look);
  return match ? Number(match[1]) : null;
}

export function isLookIn(look: string, people: readonly string[], props: readonly string[]): boolean {
  return people.includes(look) || props.includes(look) || creatureOf(look) !== null;
}

/** Apparence connue (personnage, objet ou créature fixe) ? */
export function isKnownLook(look: string): boolean {
  return isLookIn(look, PEOPLE, PROPS);
}
