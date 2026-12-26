/**
 * Types du moteur de combat (logique pure, sans Phaser).
 *
 * Le moteur reçoit les créatures de l'équipe et les modifie directement pour tout ce qui dure
 * après le combat (PV, statut, PP, XP, EV, Amitié, attaques apprises). Ce qui ne dure que le temps
 * du combat (stages, confusion, Éveil, Leurre…) vit dans un `Battler`, l'enveloppe de combat.
 */
import type { AwakeningData, BoostableStat, MajorStatus, StatBlock, TypeId, Weather } from '../../data/schema';
import type { CreatureInstance } from '../creature/instance';
import type { MoveSlot } from '../creature/move-slot';

export type SideId = 'player' | 'foe';

export const BOOSTABLE_STATS: readonly BoostableStat[] = ['atk', 'def', 'spa', 'spd', 'spe', 'acc', 'eva'];
export type Stages = Record<BoostableStat, number>;

/** États volatils : effacés quand la créature quitte le terrain. */
export interface Volatile {
  /** Tours de confusion restants (0 : pas confus). */
  confusion: number;
  /** A peur ce tour-ci (posé par une attaque qui a frappé avant elle). */
  flinch: boolean;
  leechSeed: boolean;
  /** Piégée (Enlacement…) : tours restants et créature qui la retient. */
  trap: { turns: number; moveId: string; sourceUid: number } | null;
  /** Attaque en deux tours en préparation. */
  charging: { moveId: string; invulnerable: 'air' | 'underground' | null } | null;
  /** Doit se reposer ce tour (après Rayon Absolu). */
  recharge: boolean;
  /** Déchaînement en cours : tours restants. */
  rampage: { moveId: string; turns: number } | null;
  /** Rancœur : enfermée dans l'attaque jusqu'à la fin. */
  rage: string | null;
  /** Riposte Lente : tours d'encaissement restants et dégâts accumulés. */
  bide: { moveId: string; turns: number; damage: number } | null;
  /** PV du Leurre (0 : pas de Leurre). */
  substitute: number;
  /** Attaque bloquée par Verrou. */
  disabled: { moveId: string; turns: number } | null;
  /** Souffle Calme : +2 stages de critique. */
  focusEnergy: boolean;
  /** Compteur du poison grave (1, 2, 3… seizièmes). */
  toxicCounter: number;
  /** Dégâts physiques et spéciaux subis ce tour (pour Retour de Bâton). */
  physicalDamageThisTurn: number;
  /** A été touchée par une attaque de la créature d'en face ce tour (pour Rancœur). */
  hitThisTurn: boolean;
}

/** Forme copiée par Reflet Vivant. */
export interface TransformState {
  species: number;
  types: TypeId[];
  stats: StatBlock;
}

export interface Battler {
  side: SideId;
  creature: CreatureInstance;
  /** Éveil en cours (Prisme ou Forcé), sinon null. */
  awakening: AwakeningData | null;
  forced: boolean;
  transformed: TransformState | null;
  /** Types actuels (changés par l'Éveil, Mue Chromatique ou Reflet Vivant). */
  types: TypeId[];
  /** Talent actuel (seules les formes Éveillées en ont un), ou copié par Esprit Miroir. */
  ability: string | null;
  stages: Stages;
  /**
   * Attaques en combat : le même tableau que celui de la créature (les PP se conservent),
   * sauf après Imitation ou Reflet Vivant, où c'est une copie propre au combat.
   */
  moves: MoveSlot[];
  volatile: Volatile;
  /** Dernière attaque lancée (Imitation, Écho Inversé, Verrou). */
  lastMove: string | null;
  /** A agi ce tour (pour la peur et Retour de Bâton). */
  actedThisTurn: boolean;
}

export interface WeatherState {
  type: Weather;
  /** Tours restants ; null : permanente (talent ou zone). */
  turns: number | null;
  source: 'move' | 'ability' | 'zone';
}

export interface SideState {
  id: SideId;
  party: CreatureInstance[];
  /** Index dans `party` de la créature sur le terrain. */
  activeIndex: number;
  screens: { reflect: number; light: number };
  mist: number;
  /** Un seul Éveil par combat et par camp. */
  awakeningUsed: boolean;
  /** Créature Éveillée du camp : elle garde sa forme si on la rappelle, jusqu'au K.O. ou à la fin du combat. */
  awakened: { uid: number; form: AwakeningData; forced: boolean } | null;
  /** Possède le Bracelet Prisme. */
  hasBracelet: boolean;
  /** Amplificateur Prisme : Éveil Forcé sans Amitié (ennemis seulement). */
  hasAmplifier: boolean;
}

/** Niveau de l'IA : sauvage (au hasard), dresseur, champion (objets + Éveil), parfaite (Orion). */
export type AiLevel = 'wild' | 'trainer' | 'champion' | 'perfect';

export interface TrainerInfo {
  /** « Champion », « Garde Prismatech »… */
  title: string;
  name: string;
  /** Gain de base : le gain final est ce montant × niveau de la dernière créature. */
  payout: number;
  ai: AiLevel;
  /** Objets de soin de l'IA (champions). */
  items: Array<{ itemId: string; count: number }>;
  hasBracelet: boolean;
  hasAmplifier: boolean;
  /** Portrait imposé (src/data/portraits.json) ; sinon celui de son nom. */
  portrait?: string;
  /** Musique imposée (Orion). */
  music?: string;
}

export interface BattleRules {
  kind: 'wild' | 'trainer';
  canFlee: boolean;
  canCapture: boolean;
  /** Sphère Maîtresse autorisée (refusée contre Orion). */
  allowMasterSphere: boolean;
  /** Météo imposée par la zone (désert, sommets, volcan, marais), sinon null. */
  zoneWeather: Weather | null;
  /** Où le joueur revient s'il perd. */
  defeatReturn: 'center' | 'refuge';
  /** Duel amical : perdre ne coûte rien, l'équipe est soignée sur place. */
  friendly?: boolean;
  /**
   * Combat de démonstration (Tour Aurore) : l'équipe est une copie, il n'y a ni XP, ni Amitié, ni
   * argent, et perdre n'a aucune conséquence hors de la Tour.
   */
  exhibition?: boolean;
}

export interface BattleRequest {
  rules: BattleRules;
  /** Équipe du joueur (modifiée directement). */
  party: CreatureInstance[];
  /** Créature sauvage (une seule) ou équipe du dresseur. */
  foes: CreatureInstance[];
  trainer: TrainerInfo | null;
  playerHasBracelet: boolean;
  /** Sac du joueur (Sphères et soins consommés directement). */
  bag: Record<string, number>;
}

export type BattleAction =
  | { kind: 'move'; index: number; awaken?: boolean }
  /** Attaque imposée (préparation, déchaînement…) ou Lutte Désespérée. */
  | { kind: 'forced'; moveId: string }
  | { kind: 'switch'; partyIndex: number }
  /**
   * Objet : soin donné à une créature de l'équipe (uid ; `moveIndex` pour une Huile), objet de combat
   * sur la créature active ou Sphère lancée (uid ignoré).
   */
  | { kind: 'item'; itemId: string; targetUid: number; moveIndex?: number }
  | { kind: 'flee' };

export type BattleOutcome = 'win' | 'lose' | 'flee' | 'caught' | 'foeFled';

export interface BattleResult {
  outcome: BattleOutcome;
  /** Argent gagné contre un dresseur. */
  prizeMoney: number;
  /** Pièces ramassées (Pièces Volantes), données sauf en cas de défaite. */
  payDay: number;
  caught: CreatureInstance | null;
  /** Créatures qui ont gagné au moins un niveau (évolutions à proposer). */
  levelledUp: number[];
  /** Espèces vues pendant le combat. */
  seen: number[];
}

/** Ce que le moteur attend ensuite. */
export type Pending =
  | { kind: 'action' }
  /** Le joueur doit envoyer une nouvelle créature (après un K.O.). */
  | { kind: 'replace' }
  | { kind: 'over'; result: BattleResult };

export type { MajorStatus };
