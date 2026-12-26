/**
 * Courbes d'expérience et XP gagnée.
 *
 * XP totale nécessaire pour atteindre le niveau n (n ≥ 2) :
 *   Rapide      : floor(4n³ / 5)
 *   Moyenne     : n³
 *   Parabolique : floor(6n³ / 5) − 15n² + 100n − 140
 *   Lente       : floor(5n³ / 4)
 * Au niveau 1, l'XP vaut 0 pour toutes les courbes (la formule Parabolique y serait négative).
 *
 * XP gagnée = floor((XP_base × Niveau_ennemi × bonus) / 7), bonus 1,5 contre un dresseur,
 * puis partagée à parts égales entre les participants encore debout.
 */
import type { GrowthRate } from '../../data/schema';
import { LEVEL_MAX, LEVEL_MIN } from './stats';

export const GROWTH_NAMES: Record<GrowthRate, string> = {
  fast: 'Rapide',
  medium_fast: 'Moyenne',
  medium_slow: 'Parabolique',
  slow: 'Lente',
};

/** XP totale pour atteindre `level`. */
export function expForLevel(rate: GrowthRate, level: number): number {
  const n = Math.max(LEVEL_MIN, Math.min(LEVEL_MAX, Math.floor(level)));
  if (n === 1) return 0;
  const n3 = n * n * n;
  switch (rate) {
    case 'fast':
      return Math.floor((4 * n3) / 5);
    case 'medium_fast':
      return n3;
    case 'medium_slow':
      return Math.floor((6 * n3) / 5) - 15 * n * n + 100 * n - 140;
    case 'slow':
      return Math.floor((5 * n3) / 4);
  }
}

/** XP maximale (niveau 100). */
export function maxExp(rate: GrowthRate): number {
  return expForLevel(rate, LEVEL_MAX);
}

/** Niveau correspondant à une XP totale. */
export function levelForExp(rate: GrowthRate, exp: number): number {
  let level = LEVEL_MIN;
  while (level < LEVEL_MAX && exp >= expForLevel(rate, level + 1)) level++;
  return level;
}

/** Progression vers le niveau suivant : XP acquise dans le niveau, XP du niveau, fraction 0–1. */
export function levelProgress(rate: GrowthRate, level: number, exp: number): { current: number; needed: number; ratio: number } {
  if (level >= LEVEL_MAX) return { current: 0, needed: 0, ratio: 1 };
  const start = expForLevel(rate, level);
  const end = expForLevel(rate, level + 1);
  const current = Math.max(0, Math.min(exp - start, end - start));
  return { current, needed: end - start, ratio: (end - start) > 0 ? current / (end - start) : 1 };
}

export const TRAINER_BONUS = 1.5;

/** XP totale offerte par un adversaire vaincu, avant partage. */
export function expYield(baseXp: number, enemyLevel: number, trainerBattle: boolean): number {
  // ×1,5 calculé en entiers : × 3 / 2, puis / 7.
  return trainerBattle
    ? Math.floor((baseXp * enemyLevel * 3) / 14)
    : Math.floor((baseXp * enemyLevel) / 7);
}

/** Part de chaque participant (au moins 1 point s'il y a de l'XP à partager). */
export function sharedExp(total: number, participants: number): number {
  if (participants <= 0 || total <= 0) return 0;
  return Math.max(1, Math.floor(total / participants));
}
