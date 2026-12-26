/**
 * Événements produits par le moteur, joués dans l'ordre par la scène de combat.
 * Ils portent une copie de ce qu'il faut afficher : la scène ne relit jamais l'état du moteur
 * pendant la lecture (le moteur a déjà calculé tout le tour).
 */
import type { MajorStatus, TypeId, Weather } from '../../data/schema';
import type { ProgressEvent } from '../creature/progression-events';
import type { SideId } from './types';

/** Instantané d'une créature sur le terrain. */
export interface BattlerView {
  uid: number;
  side: SideId;
  name: string;
  /** Espèce affichée (celle copiée par Reflet Vivant le cas échéant). */
  species: number;
  level: number;
  hp: number;
  maxHp: number;
  status: MajorStatus | null;
  types: TypeId[];
  /** Forme Éveillée affichée, sinon null. */
  awakening: string | null;
  forced: boolean;
  /** Progression vers le niveau suivant (0 à 1), créatures du joueur seulement. */
  expFraction: number;
}

export type AnimKind = 'attack' | 'hit' | 'statUp' | 'statDown' | 'status' | 'heal';

export type BattleEvent =
  | { kind: 'message'; text: string }
  /** Une créature entre sur le terrain. */
  | { kind: 'send'; view: BattlerView }
  /** La créature du camp quitte le terrain (rappel). */
  | { kind: 'withdraw'; side: SideId }
  | { kind: 'hp'; side: SideId; hp: number; maxHp: number }
  | { kind: 'status'; side: SideId; status: MajorStatus | null }
  | { kind: 'faint'; side: SideId }
  /** `move` : attaque en cause (attaque lancée ou coup reçu), pour choisir l'effet à l'écran. */
  | { kind: 'anim'; side: SideId; anim: AnimKind; type?: TypeId | null; move?: string }
  /** Éveil Prisme (aura prismatique) ou Éveil Forcé (aura rouge, sprite fissuré). */
  | { kind: 'awaken'; view: BattlerView; forced: boolean }
  /** Retour à la forme normale (K.O. ou fin de combat). */
  | { kind: 'revert'; view: BattlerView }
  /** Reflet Vivant : nouvelle apparence. */
  | { kind: 'transform'; view: BattlerView }
  | { kind: 'weather'; weather: Weather | null }
  /** Sphère lancée : secousses (0 à 3) puis capture ou évasion. */
  | { kind: 'capture'; itemId: string; shakes: number; caught: boolean }
  /** XP gagnée par une créature du joueur, puis ses montées de niveau à jouer. */
  | { kind: 'exp'; uid: number; amount: number; progress: ProgressEvent[]; view: BattlerView | null }
  /** L'Amplificateur Prisme se brise : courte scène de la créature soulagée. */
  | { kind: 'amplifierBreak'; view: BattlerView };
