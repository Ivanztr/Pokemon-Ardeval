/**
 * Partie « monde » de l'état de jeu (phase 6) : mode de déplacement, retour des intérieurs,
 * dernier Centre de Soins, villes visitées (Envol), pension, Réserve Safari.
 */
import type { TravelMode } from '../core/world/movement';
import { emptyPension, type PensionState } from '../core/world/pension';

export interface MapPoint {
  map: string;
  x: number;
  y: number;
}

export interface SafariState {
  /** Sphères Safari restantes. */
  balls: number;
  /** Pas restants dans la Réserve. */
  steps: number;
}

export interface WorldState {
  mode: TravelMode;
  /** Où ramène la sortie d'un intérieur générique (Centre, Boutique, maison). */
  returnTo: MapPoint | null;
  /** Ville du dernier Centre de Soins utilisé et case devant sa porte (défaite, Envol). */
  lastHeal: MapPoint | null;
  /** Villes visitées (destinations d'Envol), dans l'ordre de découverte. */
  visited: string[];
  pension: PensionState;
  safari: SafariState | null;
}

export function createWorldState(): WorldState {
  return {
    mode: 'walk',
    returnTo: null,
    lastHeal: null,
    visited: [],
    pension: emptyPension(),
    safari: null,
  };
}

/** Drapeaux posés par la carte (objets ramassés, dresseurs battus, cadeaux reçus…). */
export const worldFlag = {
  picked: (map: string, id: string) => `got:${map}:${id}`,
  beaten: (trainer: string) => `beat:${trainer}`,
  gift: (map: string, id: string) => `gift:${map}:${id}`,
  statique: (map: string, id: string) => `static:${map}:${id}`,
} as const;
