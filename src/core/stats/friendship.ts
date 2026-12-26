/**
 * Jauge d'Amitié (0–255).
 * Elle monte quand la créature combat, monte de niveau, marche avec le joueur ou reçoit des soins,
 * et baisse quand elle tombe K.O. Il faut au moins 150 pour l'Éveil Prisme (phase 4).
 *
 * Comme pour l'Amitié classique, les gains diminuent quand la jauge est déjà haute :
 * colonne 1 pour 0–99, colonne 2 pour 100–199, colonne 3 pour 200–255.
 * Les gains de montée de niveau (+5/+3/+2) et la perte au K.O. (−1) suivent l'Amitié classique ;
 * les autres valeurs sont nouvelles et signalées comme telles.
 */
export const FRIENDSHIP_MIN = 0;
export const FRIENDSHIP_MAX = 255;
/** Amitié d'une créature à sa capture ou à sa réception. */
export const BASE_FRIENDSHIP = 70;
/** Amitié minimale pour l'Éveil Prisme. */
export const AWAKENING_FRIENDSHIP = 150;
/** Nombre de pas pour un gain d'Amitié en marchant. */
export const STEPS_PER_FRIENDSHIP = 128;

export type FriendshipEvent =
  /** Montée de niveau. */
  | 'levelUp'
  /** Participation à un combat gagné. */
  | 'battle'
  /** 128 pas dans l'équipe. */
  | 'walk'
  /** Soin au Centre de Soins ou avec un objet. */
  | 'heal'
  /** K.O. en combat. */
  | 'faint';

const CHANGES: Record<FriendshipEvent, readonly [number, number, number]> = {
  levelUp: [5, 3, 2],
  battle: [2, 1, 1],
  walk: [1, 1, 1],
  heal: [2, 1, 1],
  faint: [-1, -1, -1],
};

export function clampFriendship(value: number): number {
  return Math.max(FRIENDSHIP_MIN, Math.min(FRIENDSHIP_MAX, Math.round(value)));
}

/** Variation d'Amitié pour un événement, selon la valeur actuelle. */
export function friendshipDelta(current: number, event: FriendshipEvent): number {
  const band = current < 100 ? 0 : current < 200 ? 1 : 2;
  return CHANGES[event][band] as number;
}

/** Nouvelle Amitié après un événement (bornée à 0–255). */
export function applyFriendship(current: number, event: FriendshipEvent): number {
  return clampFriendship(current + friendshipDelta(current, event));
}

export function canAwaken(friendship: number): boolean {
  return friendship >= AWAKENING_FRIENDSHIP;
}

/** Texte d'humeur affiché dans le résumé (phase 8) et les dialogues. */
export function friendshipMood(friendship: number): string {
  if (friendship >= 220) return 'Elle vous adore.';
  if (friendship >= AWAKENING_FRIENDSHIP) return 'Elle a une grande confiance en vous.';
  if (friendship >= 100) return 'Elle vous apprécie.';
  if (friendship >= 50) return 'Elle commence à vous connaître.';
  return 'Elle se méfie encore de vous.';
}
