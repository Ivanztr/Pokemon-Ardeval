/**
 * Concours de beauté de Fleurville (mini-jeu). Logique pure, sans Phaser.
 *
 * Règles nouvelles (absentes de la bible et du tableur, signalées dans docs/phase-6-nouveautes.md) :
 * - Inscription : 200 pièces. On présente une créature de l'équipe face à trois rivaux.
 * - Charme = Amitié/255 × 50 + Niveau/100 × 20 + chance (0 à 30), arrondi : de 0 à 100 points.
 * - Chaque rival tire entre 25 et 75 points ; il faut battre strictement les trois.
 * - Première victoire : un Super Bonbon ; victoires suivantes : 1 000 pièces.
 */
import type { Rng } from '../rng';

export const CONTEST_FEE = 200;
export const CONTEST_PRIZE_MONEY = 1000;
export const CONTEST_FIRST_PRIZE = 'rare_candy';
export const CONTEST_LUCK_MAX = 30;
export const CONTEST_RIVAL_MIN = 25;
export const CONTEST_RIVAL_MAX = 75;
export const CONTEST_RIVALS = ['Capucine', 'Anatole', 'Rose'] as const;

/** Charme d'une créature (0 à 100). */
export function contestAppeal(friendship: number, level: number, luck: number): number {
  return Math.round((friendship / 255) * 50 + (level / 100) * 20 + luck);
}

export interface ContestResult {
  score: number;
  rivals: Array<{ name: string; score: number }>;
  won: boolean;
}

/** Fait concourir une créature : son charme contre les trois rivaux. */
export function runContest(friendship: number, level: number, rng: Rng): ContestResult {
  const score = contestAppeal(friendship, level, rng.int(0, CONTEST_LUCK_MAX));
  const rivals = CONTEST_RIVALS.map((name) => ({ name, score: rng.int(CONTEST_RIVAL_MIN, CONTEST_RIVAL_MAX) }));
  return { score, rivals, won: rivals.every((r) => r.score < score) };
}
