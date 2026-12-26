/**
 * Types partagés entre le jeu et le script de génération des données.
 * Ils décrivent exactement la forme des fichiers JSON de src/data/.
 * Les identifiants sont en anglais ; les textes affichés sont en français.
 */

// ---------------------------------------------------------------------------
// Types élémentaires
// ---------------------------------------------------------------------------

export const TYPE_IDS = [
  'normal', 'fire', 'water', 'grass', 'electric', 'ice', 'fighting', 'poison', 'ground',
  'flying', 'psychic', 'bug', 'rock', 'ghost', 'dragon', 'dark', 'steel', 'fairy',
] as const;
export type TypeId = (typeof TYPE_IDS)[number];

export interface TypeData {
  id: TypeId;
  /** Nom affiché (français). */
  name: string;
  /** Abréviation de 3 lettres, pour les tableaux étroits. */
  short: string;
  /** Couleur d'interface, format #RRGGBB. */
  color: string;
  /** Types défenseurs contre lesquels ce type attaque à ×2. */
  superEffective: TypeId[];
  /** Types défenseurs contre lesquels ce type attaque à ×0,5. */
  notVeryEffective: TypeId[];
  /** Types défenseurs que ce type n'affecte pas (×0). Les autres subissent ×1. */
  noEffect: TypeId[];
}

// ---------------------------------------------------------------------------
// Stats
// ---------------------------------------------------------------------------

export const STAT_KEYS = ['hp', 'atk', 'def', 'spa', 'spd', 'spe'] as const;
export type StatKey = (typeof STAT_KEYS)[number];
export type StatBlock = Record<StatKey, number>;

/** Stats modifiables par stages (-6 à +6) en combat. */
export type BoostableStat = 'atk' | 'def' | 'spa' | 'spd' | 'spe' | 'acc' | 'eva';

/** Stats qu'une nature peut modifier (jamais les PV). */
export type NatureStat = Exclude<StatKey, 'hp'>;

export interface NatureData {
  id: string;
  /** Nom affiché (français). */
  name: string;
  /** Stat ×1,1 (null pour une nature neutre). */
  up: NatureStat | null;
  /** Stat ×0,9 (null pour une nature neutre). */
  down: NatureStat | null;
}

/** Rapide, Moyenne, Parabolique, Lente. */
export const GROWTH_RATES = ['fast', 'medium_fast', 'medium_slow', 'slow'] as const;
export type GrowthRate = (typeof GROWTH_RATES)[number];

// ---------------------------------------------------------------------------
// Attaques
// ---------------------------------------------------------------------------

export type MoveCategory = 'physical' | 'special' | 'status';
export type MajorStatus = 'brn' | 'frz' | 'par' | 'psn' | 'tox' | 'slp';
export type Weather = 'sun' | 'rain' | 'sand' | 'hail';

/**
 * contact : touche physiquement la cible (talent Assaut Brut).
 * pulse   : attaque « à canon ou pulsation » (talent Canons de Laiton).
 * sound   : attaque sonore.
 * punch   : coup de poing.
 * powder  : poudre ou spores (sans effet sur le type Plante).
 */
export type MoveFlag = 'contact' | 'pulse' | 'sound' | 'punch' | 'powder';

/** Effet secondaire ou principal d'une attaque. Chaque variante est implémentée en phase 4. */
export type MoveEffect =
  | { kind: 'status'; status: MajorStatus }
  | { kind: 'confuse' }
  | { kind: 'flinch' }
  /** Brûlure, gel ou paralysie, tiré au sort. */
  | { kind: 'triStatus' }
  | { kind: 'statChange'; target: 'self' | 'foe'; changes: Partial<Record<BoostableStat, number>> }
  | { kind: 'multiHit'; min: number; max: number }
  /** Le lanceur subit cette fraction des dégâts infligés. */
  | { kind: 'recoil'; fraction: number }
  /** Le lanceur récupère cette fraction des dégâts infligés. */
  | { kind: 'drain'; fraction: number; requiresSleepingTarget?: boolean }
  | { kind: 'ohko' }
  | { kind: 'fixedDamage'; amount: number }
  /** Dégâts égaux au niveau du lanceur. */
  | { kind: 'levelDamage' }
  /** Dégâts entre 0,5 et 1,5 fois le niveau du lanceur. */
  | { kind: 'randomLevelDamage' }
  /** Retire la moitié des PV restants de la cible. */
  | { kind: 'halveHp' }
  /** Renvoie le double des dégâts physiques subis ce tour. */
  | { kind: 'counter' }
  /** Encaisse 2 tours puis rend le double des dégâts subis. */
  | { kind: 'bide' }
  /** Attaque en deux tours. */
  | {
      kind: 'charge';
      invulnerable?: 'air' | 'underground';
      skipIn?: Weather;
      boostOnCharge?: Partial<Record<BoostableStat, number>>;
    }
  | { kind: 'recharge' }
  /** 2 à 3 tours imposés, puis confusion. */
  | { kind: 'rampage' }
  /** Piège 4 à 5 tours, 1/8 des PV max par tour, empêche la fuite. */
  | { kind: 'trap' }
  | { kind: 'selfDestruct' }
  /** Si l'attaque échoue, le lanceur perd la moitié de ses PV max. */
  | { kind: 'crashOnMiss' }
  | { kind: 'heal'; fraction: number }
  | { kind: 'rest' }
  | { kind: 'leechSeed' }
  | { kind: 'mist' }
  | { kind: 'haze' }
  | { kind: 'screen'; screen: 'light' | 'reflect' }
  | { kind: 'focusEnergy' }
  | { kind: 'substitute' }
  | { kind: 'transform' }
  | { kind: 'mimic' }
  | { kind: 'metronome' }
  | { kind: 'mirrorMove' }
  | { kind: 'disable' }
  | { kind: 'conversion' }
  /** Met fin à un combat sauvage. */
  | { kind: 'roar' }
  /** Le lanceur fuit un combat sauvage. */
  | { kind: 'teleport' }
  | { kind: 'rage' }
  | { kind: 'payDay' }
  | { kind: 'weather'; weather: Weather }
  /** Attaque sans type utilisée quand plus aucune attaque n'a de PP. */
  | { kind: 'struggle' };

export type MoveEffectKind = MoveEffect['kind'];

export interface MoveData {
  id: string;
  name: string;
  type: TypeId;
  category: MoveCategory;
  /** null : pas de puissance fixe (statut, K.O. en un coup, dégâts fixes…). */
  power: number | null;
  /** null : ne rate jamais. */
  accuracy: number | null;
  pp: number;
  priority: number;
  /** 0 = taux normal (1/24), 1 = taux élevé. */
  critStage: number;
  flags: MoveFlag[];
  effect: MoveEffect | null;
  /** Chance de l'effet en %. null : l'effet s'applique toujours. */
  effectChance: number | null;
  /** Précision modifiée par la météo (null = ne rate jamais sous cette météo). */
  weatherAccuracy: Partial<Record<Weather, number | null>> | null;
  description: string;
  /** Machine qui enseigne l'attaque (DT ou DE), sinon null. Champ dérivé. */
  machine: string | null;
}

// ---------------------------------------------------------------------------
// Machines (DT = Disque Technique, DE = Disque d'Exploration)
// ---------------------------------------------------------------------------

/**
 * Règle de compatibilité d'une DT :
 * universal : toutes les créatures (sauf celles qui n'apprennent rien) ;
 * finals    : seulement les créatures qui n'évoluent plus ;
 * type      : créatures du type de l'attaque, ou qui ont ce type dans leur couverture ;
 * physical  : créatures dont l'Attaque est au moins égale à l'Attaque Spéciale ;
 * special   : créatures dont l'Attaque Spéciale est au moins égale à l'Attaque ;
 * explicit  : seulement les créatures qui la listent.
 */
export type MachineRule = 'universal' | 'finals' | 'type' | 'physical' | 'special' | 'explicit';
export type FieldUse = 'cut' | 'flash' | 'surf' | 'strength' | 'fly';

export interface MachineData {
  id: string;
  kind: 'technique' | 'field';
  move: string;
  rule: MachineRule | 'field';
  /** Pour une DE : usage sur la carte et badge requis. */
  field: { use: FieldUse; badge: number } | null;
}

// ---------------------------------------------------------------------------
// Créatures
// ---------------------------------------------------------------------------

export type Evolution =
  | { to: number; method: 'level'; level: number }
  | { to: number; method: 'item'; item: string }
  /** Remplace l'évolution par échange : niveau 37 OU objet Câble de Lien. */
  | { to: number; method: 'bond'; level: number; item: string };

export type Rarity = 'standard' | 'legendary' | 'mythical';

export interface LearnsetEntry {
  level: number;
  move: string;
}

export interface CreatureData {
  id: number;
  key: string;
  name: { fr: string; en: string };
  types: TypeId[];
  baseStats: StatBlock;
  /** Total des stats de base. */
  bst: number;
  catchRate: number;
  baseXp: number;
  growthRate: GrowthRate;
  evYield: Partial<StatBlock>;
  learnset: LearnsetEntry[];
  /** Identifiants des DT et DE compatibles. */
  machines: string[];
  evolutions: Evolution[];
  evolvesFrom: number | null;
  family: string;
  stage: number;
  rarity: Rarity;
  dex: { text: string; heightM: number; weightKg: number };
  /** Identifiants des formes Éveillées de cette créature. */
  awakenings: string[];
}

// ---------------------------------------------------------------------------
// Éveil Prisme (formes temporaires en combat) et talents
// ---------------------------------------------------------------------------

export type AbilityEffect =
  | { kind: 'resistTypes'; types: TypeId[]; multiplier: number }
  | { kind: 'contactBoost'; multiplier: number }
  | { kind: 'weatherOnEntry'; weather: Weather }
  | { kind: 'flagBoost'; flag: MoveFlag; multiplier: number }
  | { kind: 'stabBoost'; stab: number }
  | { kind: 'alwaysHit' }
  | { kind: 'copyFoeAbility' }
  | { kind: 'critImmunity' }
  | { kind: 'trapFoe' }
  | { kind: 'parentalHit'; secondHitMultiplier: number }
  | { kind: 'typeConvert'; from: TypeId; to: TypeId; multiplier: number }
  | { kind: 'ignoreFoeAbility' }
  | { kind: 'boostOnFlinch'; stat: BoostableStat; stages: number }
  | { kind: 'statusImmunity'; status: MajorStatus };

export interface AbilityData {
  id: string;
  name: string;
  description: string;
  effect: AbilityEffect;
}

export interface AwakeningData {
  id: string;
  species: number;
  name: string;
  types: TypeId[];
  baseStats: StatBlock;
  bst: number;
  ability: string;
  gem: { itemId: string; name: string };
  /** Où et comment obtenir la Gemme (repris de la bible). */
  obtain: string;
}

// ---------------------------------------------------------------------------
// Objets (phase 1 : objets d'évolution et Gemmes ; phase 4 : combat ; phase 5 : tous les objets)
// ---------------------------------------------------------------------------

/**
 * medicine      : soins (PV, statut, K.O., PP), en combat et hors combat
 * ball          : Sphères (capture)
 * battle        : objets de combat (Attaque +, Muscle +, Défense Spé…)
 * vitamin       : améliorations permanentes (PV Plus…, PP Plus, Super Bonbon)
 * evolution     : pierres et Câble de Lien
 * awakening_gem : Gemmes d'Éveil (tenues par la créature)
 * machine       : Disques Techniques (DT) et Disques d'Exploration (DE)
 * fossil        : fossiles à ranimer
 * key           : objets clés (Bracelet Prisme, Vélo, Cannes…)
 */
export type ItemCategory =
  | 'medicine'
  | 'ball'
  | 'battle'
  | 'vitamin'
  | 'evolution'
  | 'awakening_gem'
  | 'machine'
  | 'fossil'
  | 'key';

/** Poches du sac, dans l'ordre d'affichage. */
export const BAG_POCKETS = ['items', 'balls', 'machines', 'gems', 'key'] as const;
export type BagPocket = (typeof BAG_POCKETS)[number];

export type ItemEffect =
  /** Multiplicateur de capture de la Sphère ; guaranteed : capture assurée. */
  | { kind: 'ball'; catchMultiplier: number; guaranteed: boolean }
  /** Soin d'une créature debout : PV (nombre ou tous) et, si cureStatus, statut et confusion. */
  | { kind: 'heal'; hp: number | 'full'; cureStatus: boolean }
  /** Soigne ces statuts ('all' : tous, et la confusion en combat). */
  | { kind: 'cure'; statuses: MajorStatus[] | 'all' }
  /** Ranime une créature K.O. avec cette fraction de ses PV max. */
  | { kind: 'revive'; fraction: number }
  /** Rend des PP (nombre ou tous), à une attaque ou à toutes. */
  | { kind: 'pp'; amount: number | 'full'; allMoves: boolean }
  /** En combat : stage(s) gagné(s) par la créature active. */
  | { kind: 'battleStat'; stat: BoostableStat; stages: number }
  /** En combat : taux de critique augmenté (comme Souffle Calme). */
  | { kind: 'critBoost' }
  /** En combat : les stats du camp ne peuvent plus baisser pendant ces tours (comme Voile Givré). */
  | { kind: 'guard'; turns: number }
  /** EV gagnés dans une stat (limites habituelles : 252 par stat, 510 au total). */
  | { kind: 'ev'; stat: StatKey; amount: number }
  /** PP Plus : +20 % des PP de base d'une attaque (3 fois au plus). */
  | { kind: 'ppUp' }
  /** Super Bonbon : un niveau de plus. */
  | { kind: 'levelUp' };

export interface ItemData {
  id: string;
  name: string;
  category: ItemCategory;
  /** Poche du sac (déduite de la catégorie). */
  pocket: BagPocket;
  /** Prix en boutique. Revente : la moitié. 0 : ni vendu en boutique, ni rachetable. */
  price: number;
  description: string;
  /** Effet sur une créature (null : objets d'évolution, Gemmes, machines, objets clés). */
  effect: ItemEffect | null;
}

/** Boutique d'une ville : stock fixe, propre à la ville. */
export interface ShopData {
  id: string;
  /** Ville (nom de la bible). */
  city: string;
  /** Ordre de passage dans l'histoire (1 : première boutique rencontrée). */
  order: number;
  /** Identifiants d'objets (et de DT) vendus, dans l'ordre d'affichage. */
  stock: string[];
}

// ---------------------------------------------------------------------------
// Vocabulaire et métadonnées
// ---------------------------------------------------------------------------

export interface Terms {
  gameTitle: string;
  creature: { singular: string; plural: string };
  codex: string;
  ball: string;
  healCenter: string;
  shop: string;
  awakening: {
    name: string;
    button: string;
    forced: string;
    gem: string;
    bracelet: string;
    amplifier: string;
    awakenedSuffix: string;
  };
  energy: string;
  machines: { technique: string; techniqueShort: string; field: string; fieldShort: string };
  bondCable: string;
}

export interface DataMeta {
  dataVersion: number;
  counts: {
    types: number;
    moves: number;
    creatures: number;
    awakenings: number;
    abilities: number;
    machines: number;
    items: number;
    natures: number;
    shops: number;
  };
}

/** Ensemble complet des données générées. */
export interface Dataset {
  meta: DataMeta;
  types: TypeData[];
  moves: MoveData[];
  creatures: CreatureData[];
  awakenings: AwakeningData[];
  abilities: AbilityData[];
  machines: MachineData[];
  items: ItemData[];
  shops: ShopData[];
  natures: NatureData[];
  terms: Terms;
}

// ---------------------------------------------------------------------------
// Monde (phase 6) : rencontres sauvages, dresseurs, index des cartes
// ---------------------------------------------------------------------------

/** Méthodes de l'onglet Rencontres : Herbes, Grotte, Surf, Canne, Super Canne, Méga Canne, Safari. */
export const ENCOUNTER_METHODS = ['grass', 'cave', 'surf', 'old', 'good', 'super', 'safari'] as const;
export type EncounterTableMethod = (typeof ENCOUNTER_METHODS)[number];

export interface EncounterSlot {
  species: number;
  min: number;
  max: number;
  /** Taux en % ; la somme fait 100 par méthode. */
  rate: number;
}

export interface EncounterZoneData {
  id: string;
  /** Nom de la zone dans l'onglet Rencontres du tableur. */
  name: string;
  /** Biome indiqué par le tableur. */
  biome: string;
  tables: Partial<Record<EncounterTableMethod, EncounterSlot[]>>;
  /** Rencontres fixes (méthode Statique) ; les cartes les placent comme objets. */
  statics: Array<{ species: number; level: number }>;
}

export interface TrainerMemberData {
  species: number;
  level: number;
  heldItem: string | null;
  /** Attaques imposées ; sans elles, les 4 dernières apprises à ce niveau. */
  moves?: string[];
  /** Même valeur d'IV pour toutes les stats (31 : Orion) ; sans elle, IV au hasard. */
  ivs?: number;
  nature?: string;
  evs?: Partial<StatBlock>;
}

/** Réserve d'où sort une équipe différente à chaque revanche (Orion ; core/world/drawn-team.ts). */
export interface TeamPool {
  /** Créatures tirées de `members` (celle de `last` s'y ajoute). */
  size: number;
  members: TrainerMemberData[];
  /** Toujours en dernier : son partenaire, sous une forme ou une autre. */
  last: TrainerMemberData[];
}

export interface TrainerData {
  id: string;
  /** Catégorie affichée : « Gamin », « Champion », « Conseil 4 »… */
  title: string;
  name: string;
  /** Gain de base : le gain final est ce montant × niveau de la dernière créature. */
  payout: number;
  /** perfect : sans hasard, change de créature et anticipe (Orion). */
  ai: 'trainer' | 'champion' | 'perfect';
  team: TrainerMemberData[];
  /** Objets de soin utilisés par l'IA (champions). */
  items: Array<{ itemId: string; count: number }>;
  hasBracelet: boolean;
  /** Amplificateur Prisme : Éveil Forcé (gardes de Prismatech, Fontaine, Mewtwo contrôlé). */
  hasAmplifier: boolean;
  /** Réplique quand il repère le joueur, puis à la défaite, puis s'il est revu. */
  intro: string[];
  defeat: string[];
  after: string[];
  /** Récompense en plus de l'argent (badge, DE, objets). */
  reward: { badge: number | null; items: Array<{ item: string; count: number }>; text: string[] } | null;
  /** Doit avoir battu ces dresseurs avant (Conseil 4 dans l'ordre). */
  requires: string[];
  /** Portrait à montrer, s'il n'est pas celui de son nom (Kaël masqué, avant la révélation). */
  portrait?: string;
  /** Musique réservée à ce combat (src/data/music.json). */
  music?: string;
  /** Revanche au jour réel (post-game) : une victoire par jour ou par semaine. */
  period?: 'day' | 'week';
  /** Équipe tirée d'une réserve à chaque revanche (remplace `team`). */
  pool?: TeamPool;
  /** Champion d'Arène : son combat de la Tournée des Champions, une fois battu et après le générique. */
  rematch?: string;
  /** spreadsheet : équipe de l'onglet Dresseurs ; new : dresseur nouveau (signalé). */
  source: 'spreadsheet' | 'new';
}

export interface WorldMapIndexEntry {
  id: string;
  name: string;
  biome: string;
  kind: 'city' | 'route' | 'dungeon' | 'interior';
  /** Ville : boutique et case d'arrivée d'Envol (devant le Centre de Soins). */
  city: { shop: string | null; fly: { x: number; y: number } | null } | null;
  /** Position approximative sur la carte de la région (0–100), d'après le PNG de référence. */
  region: { x: number; y: number } | null;
}

export interface WorldIndex {
  /** Carte et case de départ d'une nouvelle partie. */
  start: { map: string; x: number; y: number };
  /** Centre de Soins générique et case de réapparition après une défaite. */
  healCentre: { map: string; x: number; y: number };
  /** Refuge du Mont Zénith : réapparition après une défaite sur la montagne (bible). */
  refuge: { map: string; x: number; y: number };
  maps: WorldMapIndexEntry[];
  /** Biomes (palette du jeu de tuiles public/tilesets/<biome>.png). */
  biomes: string[];
}

// ---------------------------------------------------------------------------
// Carte de la région et décors (phase 8)
// ---------------------------------------------------------------------------

export interface RegionSpot {
  id: string;
  name: string;
  kind: 'city' | 'route' | 'place';
  biome: string;
  /** Position sur l'image public/sprites/region.png. */
  x: number;
  y: number;
  note: string;
}

export interface RegionData {
  width: number;
  height: number;
  spots: RegionSpot[];
  /** Carte du jeu → lieu (les intérieurs génériques n'y sont pas). */
  mapSpot: Record<string, string>;
  /** Zone de rencontres → lieux (habitats du Codex). */
  zoneSpots: Record<string, string[]>;
}

export interface BiomeData {
  id: string;
  name: string;
  /** Couleurs des petits effets au sol (#RRGGBB) : brins d'herbe (du pied à la pointe), poussière, trace de pas. */
  grass: string[];
  dust: string[];
  print: string;
  /** Sol meuble : les pas y laissent des traces (neige, sable, cendre). */
  soft: boolean;
}

/** Portrait d'un personnage principal : case de public/sprites/portraits.png (48 × 48, 8 par ligne). */
export interface PortraitData {
  id: string;
  /** Noms affichés qui l'appellent dans les dialogues. */
  names: string[];
  frame: number;
}

// ---------------------------------------------------------------------------
// Musiques (phase 8), jouées par src/systems/audio
// ---------------------------------------------------------------------------

export type ScaleMode = 'major' | 'minor' | 'dorian' | 'phrygian' | 'lydian' | 'mixolydian' | 'harmonic' | 'phrygianDominant';
export type LeadWave = 'pulse' | 'square' | 'triangle' | 'sawtooth';
export type BassPattern = 'slow' | 'root' | 'walk' | 'pump' | 'waltz';
export type ArpPattern = 'none' | 'up' | 'alt' | 'broken';
export type DrumPattern = 'none' | 'soft' | 'march' | 'rock' | 'desert' | 'drip' | 'bells' | 'tick';

export interface MusicTheme {
  /** Identifiant : un biome, ou « title », « battle-… », « victory », « evolution ». */
  id: string;
  name: string;
  bpm: number;
  beatsPerBar: number;
  /** Tonique : « C4 », « F#3 »… */
  root: string;
  mode: ScaleMode;
  wave: LeadWave;
  bass: BassPattern;
  arp: ArpPattern;
  drums: DrumPattern;
  /** Degré de l'accord, mesure par mesure. */
  chords: number[];
  /** Mélodie : une chaîne par mesure, un signe par croche (voir data-src/audio/themes.ts). */
  lead: string[];
}
