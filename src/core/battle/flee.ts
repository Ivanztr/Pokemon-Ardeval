/**
 * Fuite (formule des 3e et 4e générations) :
 *   si Vit(joueur) ≥ Vit(sauvage) : fuite réussie ;
 *   sinon F = floor(Vit(joueur) × 128 / Vit(sauvage)) + 30 × tentatives ;
 *   F > 255 : réussite ; sinon réussite si un tirage entre 0 et 255 est < F.
 * `attempts` compte la tentative en cours (1 à la première).
 * Impossible contre un dresseur (vérifié par le moteur).
 */
import type { Rng } from '../rng';

export function fleeOdds(playerSpeed: number, foeSpeed: number, attempts: number): number {
  if (playerSpeed >= foeSpeed) return 256;
  return Math.floor((playerSpeed * 128) / Math.max(1, foeSpeed)) + 30 * attempts;
}

export function fleeChance(playerSpeed: number, foeSpeed: number, attempts: number): number {
  return Math.min(1, fleeOdds(playerSpeed, foeSpeed, attempts) / 256);
}

export function attemptFlee(playerSpeed: number, foeSpeed: number, attempts: number, rng: Rng): boolean {
  const odds = fleeOdds(playerSpeed, foeSpeed, attempts);
  if (odds > 255) return true;
  return rng.int(0, 255) < odds;
}
