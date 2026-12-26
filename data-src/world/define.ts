/**
 * Format des cartes sources (phase 6).
 *
 * Une carte est dessinée en ASCII, une lettre par case de 16 px (catalogue : src/core/world/tiles.ts).
 * Les objets (portes, PNJ, panneaux, objets, dresseurs…) sont des « marqueurs » : un chiffre ou une
 * minuscule posé dans le dessin, décrit dans la légende de la carte. Les positions viennent donc du
 * dessin lui-même. Le caractère « O » pose un rocher à pousser (Poussée).
 *
 * scripts/build-data.ts compile chaque carte en JSON Tiled (public/maps/<id>.json).
 */
import type { Weather } from '../../src/data/schema';
import type { Dir } from '../../src/core/world/geometry';
import type { MapEffect, MapKind, NpcMovement, NpcScript } from '../../src/core/world/map-model';

/** Objet d'une carte source, sans position (elle vient du marqueur). */
export type ObjectSrc =
  | { type: 'warp'; id: string; to: string; toWarp: string }
  | { type: 'npc'; id?: string; name: string; look: string; facing: Dir; move: NpcMovement; text: string[]; script: NpcScript | null; showIf?: string }
  | { type: 'trainer'; id?: string; trainer: string; look: string; facing: Dir; sight: number; move: 'static' | 'turn'; showIf?: string }
  | { type: 'sign'; id?: string; text: string[]; showIf?: string }
  | { type: 'item'; id?: string; item: string; count: number; showIf?: string }
  | { type: 'hidden'; id?: string; item: string; count: number; showIf?: string }
  | { type: 'static'; id?: string; species: number; level: number; look: string; asleep: boolean; text: string[]; showIf?: string }
  | { type: 'blocker'; id?: string; unless: string; look: string | null; facing: Dir; text: string[]; showIf?: string }
  | { type: 'pc'; id?: string }
  | { type: 'starter'; id?: string; species: number }
  | { type: 'bed'; id?: string }
  | { type: 'trigger'; id?: string; event: string; w: number; h: number; showIf?: string }
  | { type: 'switch'; id?: string; group: string; once: boolean; look: string; text: string[]; done: string[] }
  | { type: 'plate'; id?: string; group: string; order: number };

export interface Marker {
  /** Caractère de tuile sous l'objet. */
  tile: string;
  object: ObjectSrc;
  /** Autres objets sur la même case, visibles chacun à leur tour (conditions `showIf` opposées). */
  also?: ObjectSrc[];
}

export type ConnectionSrc = string | { map: string; offset: number };

export interface MapSrc {
  id: string;
  name: string;
  /** Palette du jeu de tuiles (data-src/world/biomes.ts). */
  biome: string;
  kind: MapKind;
  /** Zone de l'onglet Rencontres (data-src/world/encounters.ts). */
  encounters?: string;
  /** Météo imposée aux combats (bible : désert, sommets enneigés, volcan, marais). */
  weather?: Weather;
  effects?: MapEffect[];
  /** Condition qui calme la carte : plus de météo imposée ni d'effets (sommet du Mont Zénith). */
  calmIf?: string;
  /**
   * Ville : identifiant de sa Boutique (null à Clairpré). La case d'Envol est la case devant la porte
   * du Centre de Soins, sauf si `fly` la précise (Clairpré n'a pas de Centre).
   */
  city?: { shop: string | null; fly?: { x: number; y: number } };
  generic?: boolean;
  refuge?: boolean;
  /**
   * Cartes voisines par le bord. Sans décalage explicite, il est calculé en alignant
   * l'ouverture (cases praticables) des deux bords.
   */
  connections?: Partial<Record<Dir, ConnectionSrc>>;
  /** Position sur la carte de la région (0–100), lue sur le PNG de référence. */
  region?: { x: number; y: number };
  rows: string[];
  legend?: Record<string, Marker>;
  /**
   * Tuiles conditionnelles (énigmes) : calques de la taille de la carte, une espace = case inchangée.
   * Ex. { if: 'flag:pz:arene-sylvebois:a', rows: [...] } pose un pont de lianes quand la fleur a est activée.
   */
  overlays?: Array<{ if: string; rows: string[] }>;
}

export const defineMap = (map: MapSrc): MapSrc => map;

/** Plusieurs objets sur une même case, montrés à tour de rôle selon leurs conditions. */
export const either = (first: Marker, ...others: Marker[]): Marker => ({ ...first, also: others.map((m) => m.object) });

// --- Aides pour les légendes ----------------------------------------------------------------

interface Opts {
  /** Tuile sous l'objet (par défaut : sol du biome, ou la tuile naturelle de l'objet). */
  tile?: string;
  id?: string;
  showIf?: string;
}

const lines = (text: string | string[]): string[] => (Array.isArray(text) ? text : [text]);

/** Porte de bâtiment : `id` est le nom de cette porte (cible des autres warps). */
export const door = (id: string, to: string, toWarp: string, tile = 'D'): Marker => ({
  tile,
  object: { type: 'warp', id, to, toWarp },
});

/** Passage quelconque : escalier '/', paillasson '[', entrée de grotte '(', sol… */
export const warp = (tile: string, id: string, to: string, toWarp: string): Marker => ({
  tile,
  object: { type: 'warp', id, to, toWarp },
});

/** Sortie d'un intérieur générique : ramène devant la porte par laquelle on est entré. */
export const exitReturn = (id = 'sortie'): Marker => warp('[', id, '@return', '');

export interface NpcOpts extends Opts {
  move?: NpcMovement;
  script?: NpcScript;
  name?: string;
}

export const npc = (look: string, facing: Dir, text: string | string[], opts: NpcOpts = {}): Marker => ({
  tile: opts.tile ?? ',',
  object: {
    type: 'npc',
    id: opts.id,
    name: opts.name ?? '',
    look,
    facing,
    move: opts.move ?? 'static',
    text: lines(text),
    script: opts.script ?? null,
    showIf: opts.showIf,
  },
});

export const sign = (text: string | string[], opts: Opts = {}): Marker => ({
  tile: opts.tile ?? '!',
  object: { type: 'sign', id: opts.id, text: lines(text), showIf: opts.showIf },
});

export const item = (itemId: string, count = 1, opts: Opts = {}): Marker => ({
  tile: opts.tile ?? ',',
  object: { type: 'item', id: opts.id, item: itemId, count, showIf: opts.showIf },
});

export const hidden = (itemId: string, count = 1, opts: Opts = {}): Marker => ({
  tile: opts.tile ?? ',',
  object: { type: 'hidden', id: opts.id, item: itemId, count, showIf: opts.showIf },
});

export interface TrainerOpts extends Opts {
  look?: string;
  sight?: number;
  turn?: boolean;
}

export const trainer = (trainerId: string, facing: Dir, look: string, opts: TrainerOpts = {}): Marker => ({
  tile: opts.tile ?? ',',
  object: {
    type: 'trainer',
    id: opts.id,
    trainer: trainerId,
    look,
    facing,
    sight: opts.sight ?? 4,
    move: opts.turn ? 'turn' : 'static',
    showIf: opts.showIf,
  },
});

/** Obstacle qui disparaît quand la condition `unless` est vraie (garde, grille, tempête…). */
export const blocker = (unless: string, text: string | string[], opts: Opts & { look?: string | null; facing?: Dir } = {}): Marker => ({
  tile: opts.tile ?? ',',
  object: { type: 'blocker', id: opts.id, unless, look: opts.look ?? null, facing: opts.facing ?? 'down', text: lines(text), showIf: opts.showIf },
});

export const staticCreature = (
  species: number,
  level: number,
  text: string | string[],
  opts: Opts & { asleep?: boolean } = {},
): Marker => ({
  tile: opts.tile ?? ',',
  object: {
    type: 'static',
    id: opts.id,
    species,
    level,
    look: `creature:${species}`,
    asleep: opts.asleep ?? false,
    text: lines(text),
    showIf: opts.showIf,
  },
});

/**
 * Déclencheur d'une scène d'histoire (phase 7) : le marqueur est le coin haut-gauche d'un
 * rectangle de w × h cases ; marcher dessus lance la scène  (« on »: « zone »).
 */
export const zone = (event: string, opts: Opts & { w?: number; h?: number } = {}): Marker => ({
  tile: opts.tile ?? ',',
  object: { type: 'trigger', id: opts.id ?? `zone-${event}`, event, w: opts.w ?? 1, h: opts.h ?? 1, showIf: opts.showIf },
});

/** PNJ dont le dialogue est une scène d'histoire (« on »: « talk »). */
export const EVENT = (event: string): NpcScript => ({ kind: 'event', event });

/** Drapeau d'énigme d'une carte (même écriture que src/core/world/puzzles.ts). */
export const PZ = (map: string, group: string): string => `flag:pz:${map}:${group}`;

/**
 * Levier, fleur, interrupteur : bascule le drapeau d'énigme `group` (ou le pose une fois, `once`).
 * Apparences : lever, flower, switch, valve (+ « _on » une fois actionné, dessiné automatiquement).
 */
export const lever = (
  group: string,
  look: string,
  text: string | string[],
  opts: Opts & { once?: boolean; done?: string | string[] } = {},
): Marker => ({
  tile: opts.tile ?? ',',
  object: { type: 'switch', id: opts.id, group, once: opts.once ?? false, look, text: lines(text), done: lines(opts.done ?? text) },
});

/** Dalle gravée à fouler dans l'ordre (tuile ☼ ☽ ★ ◆ dessous). */
export const plate = (group: string, order: number, tile: string, opts: { id?: string } = {}): Marker => ({
  tile,
  object: { type: 'plate', id: opts.id, group, order },
});

export const pc = (): Marker => ({ tile: '$', object: { type: 'pc' } });
export const bed = (): Marker => ({ tile: '+', object: { type: 'bed' } });
export const starterBall = (species: number): Marker => ({ tile: 'P', object: { type: 'starter', species } });

// --- Scripts de PNJ ---------------------------------------------------------------------------

export const giftItem = (
  item: string,
  given: string | string[],
  after: string | string[],
  opts: { count?: number; requires?: string; notYet?: string | string[]; more?: Array<{ item: string; count: number }> } = {},
): NpcScript => ({
  kind: 'gift',
  item,
  count: opts.count ?? 1,
  more: opts.more ?? [],
  requires: opts.requires ?? null,
  notYet: lines(opts.notYet ?? []),
  given: lines(given),
  after: lines(after),
});

export const giftCreature = (
  species: number | number[],
  level: number,
  given: string | string[],
  after: string | string[],
  opts: { requires?: string; notYet?: string | string[] } = {},
): NpcScript => ({
  kind: 'giftCreature',
  species: Array.isArray(species) ? species : [species],
  level,
  requires: opts.requires ?? null,
  notYet: lines(opts.notYet ?? []),
  given: lines(given),
  after: lines(after),
});

export const trade = (
  wants: number,
  gives: number,
  text: { ask: string | string[]; done: string | string[]; refused: string | string[]; after: string | string[] },
): NpcScript => ({
  kind: 'trade',
  wants,
  gives,
  level: 0,
  ask: lines(text.ask),
  done: lines(text.done),
  refused: lines(text.refused),
  after: lines(text.after),
});

export const sellCreature = (
  species: number,
  level: number,
  price: number,
  text: { ask: string | string[]; done: string | string[]; refused: string | string[] },
): NpcScript => ({
  kind: 'sellCreature',
  species,
  level,
  price,
  ask: lines(text.ask),
  done: lines(text.done),
  refused: lines(text.refused),
});

export const questGift = (
  needsSpecies: number,
  itemId: string,
  text: { ask: string | string[]; given: string | string[]; after: string | string[] },
): NpcScript => ({
  kind: 'questGift',
  needsSpecies,
  item: itemId,
  ask: lines(text.ask),
  given: lines(text.given),
  after: lines(text.after),
});

/** Trajet (téléphérique, métro) vers le passage `toWarp` de la carte `to`. */
export const ride = (to: string, toWarp: string, ask: string | string[], travel: string, pass: string | null = null): NpcScript => ({
  kind: 'cableCar',
  to,
  toWarp,
  ask: lines(ask),
  pass,
  travel,
});

export const HEAL: NpcScript = { kind: 'heal' };
export const SHOP: NpcScript = { kind: 'shop' };
export const FOSSIL_LAB: NpcScript = { kind: 'fossil' };
export const PENSION: NpcScript = { kind: 'pension' };
export const SAFARI_GATE: NpcScript = { kind: 'safari' };
export const BIKE_SHOP: NpcScript = { kind: 'bikeShop' };
export const CONTEST: NpcScript = { kind: 'contest' };

// --- Post-game ----------------------------------------------------------------------------------

/** Revanche au jour réel (« rival » : variante de Léo selon le starter). Les répliques sont celles du dresseur. */
export const rematch = (trainerId: string, opts: { rival?: boolean } = {}): NpcScript => ({ kind: 'rematch', trainer: trainerId, rival: opts.rival ?? false });
/** Hôte de la Ligue : ouvre ou arrête un défi de la Ligue revanche. */
export const LEAGUE_HOST: NpcScript = { kind: 'league' };
/** Tour Aurore : réception (séries de combats) et comptoir d'échange. */
export const TOWER_DESK: NpcScript = { kind: 'tower' };
export const TOWER_EXCHANGE: NpcScript = { kind: 'towerShop' };
