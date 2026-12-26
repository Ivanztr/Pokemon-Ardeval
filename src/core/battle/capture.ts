/**
 * Capture : formule officielle (3e et 4e générations).
 *
 *   a = floor((3 × PVmax − 2 × PV) × taux × Sphère / (3 × PVmax)) × bonus de statut
 *   bonus : Sommeil ou Gel ×2 ; Paralysie, Poison ou Brûlure ×1,5.
 *   Si a ≥ 255 : capture assurée. Sinon b = floor(1048560 / √√(16711680 / a)),
 *   puis 4 tirages entre 0 et 65535 : chaque tirage < b fait une secousse.
 *   4 réussites = capture. À l'écran, on montre 0 à 3 secousses, puis la capture ou l'évasion.
 */
import type { MajorStatus } from '../../data/schema';
import type { Rng } from '../rng';

export const CAPTURE_CHECKS = 4;
export const MAX_SHAKES_SHOWN = 3;

export function statusCatchBonus(status: MajorStatus | null): number {
  if (status === 'slp' || status === 'frz') return 2;
  if (status === 'par' || status === 'psn' || status === 'tox' || status === 'brn') return 1.5;
  return 1;
}

export interface CaptureInput {
  maxHp: number;
  hp: number;
  catchRate: number;
  ballMultiplier: number;
  status: MajorStatus | null;
  /** Sphère Maîtresse. */
  guaranteed?: boolean;
}

/** Valeur « a » de la formule. */
export function captureValue(input: CaptureInput): number {
  const max = Math.max(1, input.maxHp);
  const hp = Math.max(1, Math.min(input.hp, max));
  const a = Math.floor(((3 * max - 2 * hp) * input.catchRate * input.ballMultiplier) / (3 * max));
  return Math.floor(a * statusCatchBonus(input.status));
}

/** Seuil « b » de chaque secousse (65536 : réussite assurée). */
export function shakeThreshold(a: number): number {
  if (a >= 255) return 65536;
  if (a <= 0) return 0;
  return Math.floor(1048560 / Math.sqrt(Math.sqrt(16711680 / a)));
}

/** Probabilité de capture (pour les tests et l'affichage de debug). */
export function captureProbability(input: CaptureInput): number {
  if (input.guaranteed) return 1;
  const b = shakeThreshold(captureValue(input));
  return Math.min(1, b / 65536) ** CAPTURE_CHECKS;
}

export interface CaptureResult {
  caught: boolean;
  /** Secousses à montrer (0 à 3). */
  shakes: number;
}

export function attemptCapture(input: CaptureInput, rng: Rng): CaptureResult {
  if (input.guaranteed) return { caught: true, shakes: MAX_SHAKES_SHOWN };
  const b = shakeThreshold(captureValue(input));
  let passed = 0;
  while (passed < CAPTURE_CHECKS && rng.int(0, 65535) < b) passed += 1;
  const caught = passed >= CAPTURE_CHECKS;
  return { caught, shakes: Math.min(passed, MAX_SHAKES_SHOWN) };
}

/** Message d'évasion selon le nombre de secousses (comme dans la série). */
export function escapeMessage(shakes: number, name: string): string {
  switch (shakes) {
    case 0:
      return `Oh non ! ${name} s'est libéré !`;
    case 1:
      return 'Raah ! On y était presque !';
    case 2:
      return 'Aaaah ! Presque !';
    default:
      return 'Mince ! Ça y était presque !';
  }
}
