/**
 * Rencontre de la Réserve Safari (Île Corallia) : on ne combat pas, on lance des Sphères Safari,
 * de l'Appât ou un Caillou, ou l'on fuit. Logique pure, sans Phaser.
 *
 * Règles reprises de la 1re génération (absentes de la bible et du tableur : données nouvelles,
 * signalées dans docs/phase-6-nouveautes.md) :
 * - Caillou : la créature s'énerve 1 à 5 tours ; taux de capture ×2, mais elle fuit 2 fois plus.
 * - Appât : la créature mange 1 à 5 tours ; taux de capture ÷2, mais elle fuit 4 fois moins.
 *   Lancer l'un annule l'autre.
 * - Fuite de la créature : après chaque action, probabilité (2 × Vitesse, plafonnée à 255) / 256.
 * - Capture : formule officielle (capture.ts), PV pleins, Sphère Safari ×1,5.
 */
import { getItem } from '../../data';
import { computeStats, type CreatureInstance } from '../creature/instance';
import type { Rng } from '../rng';
import { attemptCapture, type CaptureResult } from './capture';

export const SAFARI_BALL = 'safari_sphere';
const MOOD_MIN_TURNS = 1;
const MOOD_MAX_TURNS = 5;

export type SafariAction = 'ball' | 'bait' | 'rock' | 'run';

export interface SafariFoe {
  creature: CreatureInstance;
  /** Taux de capture de l'espèce (0 à 255). */
  catchRate: number;
  speed: number;
  /** Tours d'énervement restants (Caillou). */
  angry: number;
  /** Tours de repas restants (Appât). */
  eating: number;
}

export type SafariOutcome = 'continue' | 'caught' | 'foeFled' | 'run' | 'noBalls';

export interface SafariTurn {
  action: SafariAction;
  capture: CaptureResult | null;
  /** Humeur après l'action (pour le message). */
  mood: 'angry' | 'eating' | null;
  outcome: SafariOutcome;
}

export function createSafariFoe(creature: CreatureInstance, catchRate: number): SafariFoe {
  return { creature, catchRate, speed: computeStats(creature).spe, angry: 0, eating: 0 };
}

/** Taux de capture du moment (Caillou ×2, Appât ÷2), entre 1 et 255. */
export function safariCatchRate(foe: SafariFoe): number {
  let rate = foe.catchRate;
  if (foe.angry > 0) rate *= 2;
  else if (foe.eating > 0) rate = Math.floor(rate / 2);
  return Math.max(1, Math.min(255, rate));
}

/** Seuil de fuite sur 256 (Caillou ×2, Appât ÷4). */
export function safariFleeThreshold(foe: SafariFoe): number {
  let threshold = Math.min(255, foe.speed * 2);
  if (foe.angry > 0) threshold = Math.min(255, threshold * 2);
  else if (foe.eating > 0) threshold = Math.floor(threshold / 4);
  return threshold;
}

/**
 * Joue un tour. `balls` est le nombre de Sphères Safari restantes avant l'action ; l'appelant
 * retire une Sphère quand l'action vaut « ball ».
 */
export function playSafariTurn(foe: SafariFoe, action: SafariAction, balls: number, rng: Rng): SafariTurn {
  if (action === 'run') return { action, capture: null, mood: null, outcome: 'run' };
  let capture: CaptureResult | null = null;
  if (action === 'ball') {
    const maxHp = computeStats(foe.creature).hp;
    capture = attemptCapture(
      {
        maxHp,
        hp: maxHp,
        catchRate: safariCatchRate(foe),
        ballMultiplier: ballMultiplier(),
        status: null,
      },
      rng,
    );
    if (capture.caught) return { action, capture, mood: null, outcome: 'caught' };
    if (balls - 1 <= 0) return { action, capture, mood: null, outcome: 'noBalls' };
  } else if (action === 'rock') {
    foe.eating = 0;
    foe.angry += rng.int(MOOD_MIN_TURNS, MOOD_MAX_TURNS);
  } else {
    foe.angry = 0;
    foe.eating += rng.int(MOOD_MIN_TURNS, MOOD_MAX_TURNS);
  }
  const mood = foe.angry > 0 ? 'angry' : foe.eating > 0 ? 'eating' : null;
  const fled = rng.int(0, 255) < safariFleeThreshold(foe);
  if (foe.angry > 0) foe.angry -= 1;
  if (foe.eating > 0) foe.eating -= 1;
  return { action, capture, mood, outcome: fled ? 'foeFled' : 'continue' };
}

function ballMultiplier(): number {
  const effect = getItem(SAFARI_BALL).effect;
  return effect?.kind === 'ball' ? effect.catchMultiplier : 1;
}
