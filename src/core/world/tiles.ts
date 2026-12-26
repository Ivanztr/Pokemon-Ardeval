/**
 * Catalogue des tuiles de la carte (phase 6).
 *
 * Chaque tuile a :
 * - un caractère, utilisé dans les cartes ASCII de data-src/world/maps ;
 * - une place fixe dans le jeu de tuiles (l'index du tableau) : les 20 biomes partagent le même
 *   ordre, seule la palette change, donc une carte peut changer de biome sans être redessinée ;
 * - un comportement, seul élément que lit la logique de déplacement.
 *
 * Ne réordonnez jamais ce tableau : ajoutez les nouvelles tuiles à la fin
 * (les cartes Tiled référencent les tuiles par leur index).
 */
export type TileBehavior =
  /** Praticable. */
  | 'floor'
  /** Bloquant. */
  | 'solid'
  /** Praticable, rencontres « Herbes ». */
  | 'tallGrass'
  /** Eau : Déferlante pour y aller, rencontres « Surf », pêche. */
  | 'water'
  /** Eau peu profonde du marais : praticable à pied, ni course ni vélo. */
  | 'swamp'
  /** Rebord : on saute vers le bas, la gauche ou la droite, jamais dans l'autre sens. */
  | 'ledgeDown'
  | 'ledgeLeft'
  | 'ledgeRight'
  /** Glace : on glisse jusqu'à un obstacle. */
  | 'ice'
  /** Dalle de roche brûlante : Bottes Ignifugées obligatoires. */
  | 'hot'
  /** Arbuste à couper (Fauchage). */
  | 'cut'
  /** Comptoir : bloquant, on parle à la personne derrière. */
  | 'counter'
  /** Vent (ou courant) : pousse d'une case dans sa direction après chaque pas, tant qu'il continue. */
  | 'windEast'
  | 'windWest'
  | 'windNorth'
  | 'windSouth'
  /** Sables mouvants (arène de Dunesol) : on s'enfonce et l'on revient à l'entrée de la salle. */
  | 'quicksand';

export interface TileDef {
  /** Identifiant (anglais), propriété `kind` dans le jeu de tuiles Tiled. */
  kind: string;
  /** Caractère dans les cartes ASCII. */
  char: string;
  behavior: TileBehavior;
  /** Description courte (rapport et documentation). */
  name: string;
}

export const TILES: readonly TileDef[] = [
  { kind: 'ground', char: ',', behavior: 'floor', name: 'sol du biome (herbe rase, sable, neige, roche…)' },
  { kind: 'path', char: '.', behavior: 'floor', name: 'chemin, pavés' },
  { kind: 'sand', char: ':', behavior: 'floor', name: 'sable, gravier' },
  { kind: 'flowers', char: '*', behavior: 'floor', name: 'fleurs' },
  { kind: 'tallGrass', char: '"', behavior: 'tallGrass', name: 'hautes herbes (rencontres)' },
  { kind: 'tree', char: 'T', behavior: 'solid', name: 'arbre (conifère, palmier, cactus selon le biome)' },
  { kind: 'rock', char: '#', behavior: 'solid', name: 'roche, falaise, paroi de grotte' },
  { kind: 'crystal', char: '^', behavior: 'solid', name: 'cristal, stalagmite, colonne' },
  { kind: 'water', char: '~', behavior: 'water', name: 'eau (Déferlante)' },
  { kind: 'swamp', char: '%', behavior: 'swamp', name: 'eau peu profonde du marais' },
  { kind: 'bridge', char: '=', behavior: 'floor', name: 'pont, passerelle' },
  { kind: 'ledgeDown', char: 'v', behavior: 'ledgeDown', name: 'rebord (saut vers le bas)' },
  { kind: 'ledgeLeft', char: '<', behavior: 'ledgeLeft', name: 'rebord (saut vers la gauche)' },
  { kind: 'ledgeRight', char: '>', behavior: 'ledgeRight', name: 'rebord (saut vers la droite)' },
  { kind: 'ice', char: 'I', behavior: 'ice', name: 'glace (glissade)' },
  { kind: 'hotRock', char: 'H', behavior: 'hot', name: 'roche brûlante (Bottes Ignifugées)' },
  { kind: 'lava', char: 'L', behavior: 'solid', name: 'lave' },
  { kind: 'cutTree', char: 'X', behavior: 'cut', name: 'arbuste (Fauchage)' },
  { kind: 'roof', char: 'R', behavior: 'solid', name: 'toit' },
  { kind: 'roofCentre', char: 'C', behavior: 'solid', name: 'toit du Centre de Soins' },
  { kind: 'roofShop', char: 'M', behavior: 'solid', name: 'toit de la Boutique' },
  { kind: 'roofGym', char: 'G', behavior: 'solid', name: "toit d'arène" },
  { kind: 'wall', char: 'W', behavior: 'solid', name: 'façade' },
  { kind: 'window', char: '|', behavior: 'solid', name: 'façade avec fenêtre' },
  { kind: 'door', char: 'D', behavior: 'floor', name: 'porte' },
  { kind: 'fence', char: 'F', behavior: 'solid', name: 'barrière, rambarde' },
  { kind: 'counter', char: 'K', behavior: 'counter', name: 'comptoir' },
  { kind: 'table', char: 'P', behavior: 'solid', name: 'table, machine' },
  { kind: 'shelf', char: 'B', behavior: 'solid', name: 'étagère, armoire' },
  { kind: 'innerWall', char: 'Z', behavior: 'solid', name: 'mur intérieur' },
  { kind: 'floor', char: '_', behavior: 'floor', name: 'plancher, dallage intérieur' },
  { kind: 'carpet', char: '-', behavior: 'floor', name: 'tapis' },
  { kind: 'mat', char: '[', behavior: 'floor', name: 'paillasson de sortie' },
  { kind: 'stairs', char: '/', behavior: 'floor', name: 'escalier, échelle' },
  { kind: 'caveEntrance', char: '(', behavior: 'floor', name: 'entrée de grotte' },
  { kind: 'rail', char: 'U', behavior: 'floor', name: 'rails de mine' },
  { kind: 'cloud', char: 'Q', behavior: 'solid', name: 'mer de nuages' },
  { kind: 'statue', char: 'S', behavior: 'solid', name: 'statue' },
  { kind: 'void', char: '&', behavior: 'solid', name: 'vide (noir)' },
  { kind: 'terminal', char: '$', behavior: 'solid', name: 'PC, terminal' },
  { kind: 'bed', char: '+', behavior: 'solid', name: 'lit' },
  { kind: 'sign', char: '!', behavior: 'solid', name: 'panneau' },
  { kind: 'pillar', char: 'A', behavior: 'solid', name: 'pilier, lampadaire, poteau' },
  { kind: 'grave', char: 'N', behavior: 'solid', name: 'stèle' },
  { kind: 'windEast', char: '}', behavior: 'windEast', name: 'vent ou courant vers l’est' },
  { kind: 'windWest', char: '{', behavior: 'windWest', name: 'vent ou courant vers l’ouest' },
  // Phase 7 : énigmes d'arène.
  { kind: 'barrier', char: 'J', behavior: 'solid', name: 'barrière électrique' },
  { kind: 'currentNorth', char: 'Y', behavior: 'windNorth', name: 'bassin, courant vers le nord' },
  { kind: 'currentSouth', char: 'V', behavior: 'windSouth', name: 'bassin, courant vers le sud' },
  { kind: 'currentEast', char: ')', behavior: 'windEast', name: 'bassin, courant vers l’est' },
  { kind: 'currentWest', char: ']', behavior: 'windWest', name: 'bassin, courant vers l’ouest' },
  { kind: 'quicksand', char: '@', behavior: 'quicksand', name: 'sables mouvants' },
  { kind: 'vine', char: ';', behavior: 'floor', name: 'pont de lianes' },
  { kind: 'teleporter', char: 'E', behavior: 'floor', name: 'téléporteur' },
  { kind: 'mirror', char: '?', behavior: 'solid', name: 'miroir' },
  { kind: 'plateSun', char: '☼', behavior: 'floor', name: 'dalle gravée d’un soleil' },
  { kind: 'plateMoon', char: '☽', behavior: 'floor', name: 'dalle gravée d’une lune' },
  { kind: 'plateStar', char: '★', behavior: 'floor', name: 'dalle gravée d’une étoile' },
  { kind: 'plateEye', char: '◆', behavior: 'floor', name: 'dalle gravée d’un œil' },
  { kind: 'plateLit', char: '✦', behavior: 'floor', name: 'dalle illuminée' },
  { kind: 'gap', char: '`', behavior: 'solid', name: 'gouffre' },
];

/** Rocher à pousser (Poussée) : caractère réservé, posé comme objet sur le sol du biome. */
export const BOULDER_CHAR = 'O';

const byChar = new Map(TILES.map((t, i) => [t.char, i]));
const byKind = new Map(TILES.map((t, i) => [t.kind, i]));

export function tileIndexOfChar(char: string): number | undefined {
  return byChar.get(char);
}

export function tileIndexOfKind(kind: string): number | undefined {
  return byKind.get(kind);
}

export function tileAt(index: number): TileDef {
  const tile = TILES[index];
  if (!tile) throw new Error(`Tuile inconnue : ${index}`);
  return tile;
}

/** Caractères des marqueurs propres à chaque carte (objets) : chiffres et minuscules sauf v. */
export function isMarkerChar(char: string): boolean {
  return /^[0-9a-uw-z]$/.test(char);
}

export const isSolid = (b: TileBehavior): boolean => b === 'solid' || b === 'counter' || b === 'cut';
export const isLedge = (b: TileBehavior): boolean => b === 'ledgeDown' || b === 'ledgeLeft' || b === 'ledgeRight';
