/**
 * Thèmes graphiques des biomes : chaque biome choisit ses gammes dans la palette commune
 * (data-src/palette.ts), son type de sol, ses arbres, ses roches, ses maisons et ses intérieurs.
 * scripts/lib/art en tire un jeu de tuiles par biome, public/tilesets/<biome>.png.
 *
 * Toits : le Centre de Soins garde un toit rouge, la Boutique un toit bleu et l'arène un toit doré
 * dans toutes les villes, pour être reconnus d'un coup d'œil ; les autres bâtiments suivent le biome.
 */
import { PAL } from '../palette';

export type Ramp = readonly string[];

/** Motif du sol nu. */
export type GroundStyle = 'grass' | 'snow' | 'earth' | 'paved' | 'marble' | 'ash';
export type TreeKind = 'round' | 'palm' | 'cactus' | 'fir' | 'burnt' | 'willow' | 'jungle' | 'blossom';
/** Parois : falaise naturelle, strates du canyon, murs de blocs taillés, cristaux. */
export type RockStyle = 'cliff' | 'strata' | 'blocks' | 'crystal';
export type HouseStyle = 'tiles' | 'cabin' | 'stilts' | 'adobe' | 'city' | 'chalet' | 'slate' | 'marble';
export type FloorStyle = 'wood' | 'tile' | 'stone' | 'marble';
export type WallStyle = 'plaster' | 'panel' | 'brick' | 'marble';

export interface BiomeTheme {
  /** Sol nu : ombre, base, lumière. */
  ground: Ramp;
  groundStyle: GroundStyle;
  /** Chemin : bord sombre, base, liseré clair. */
  path: Ramp;
  pathStyle: 'earth' | 'paved';
  sand: Ramp;
  /** Hautes herbes, du pied à la pointe (4 tons). */
  tall: Ramp;
  /** Eau : fond d'ombre, ombre, base, reflet, reflet vif, écume (6 tons). */
  water: Ramp;
  /** Berge : terre visible au bord de l'eau, des gouffres et de la glace. */
  bank: string;
  tree: TreeKind;
  /** Feuillage : contour, ombre, base, lumière, éclat (5 tons). */
  leaf: Ramp;
  trunk: Ramp;
  /** Roche : contour, ombre, base, lumière, éclat (5 tons). */
  rock: Ramp;
  rockStyle: RockStyle;
  /** Neige sur les roches et les toits. */
  snow: boolean;
  house: HouseStyle;
  /** Toit : contour, ombre, base, lumière. */
  roof: Ramp;
  /** Façade : ombre, base, lumière. */
  wall: Ramp;
  /** Intérieur : joint, base, lumière. */
  floor: Ramp;
  floorStyle: FloorStyle;
  /** Mur intérieur : ombre, base, lumière ; dessus du mur : contour, base. */
  inner: Ramp;
  innerTop: Ramp;
  innerStyle: WallStyle;
  /** Tapis et tentures : ombre, base, lumière. */
  fabric: Ramp;
  /** Fleurs (cœur, puis pétales). */
  flowers: ReadonlyArray<readonly [petal: string, heart: string]>;
}

const { ink: K, grass: H, leaf: F, earth: E, sand: S, ochre: O, stone: T, water: W, red: R, fire: Y, violet: V, skin: C } = PAL;

const MEADOW_FLOWERS = [[C[4], Y[3]], [K[7], Y[2]], [Y[2], R[2]], [C[5], C[4]]] as const;

const BASE: BiomeTheme = {
  ground: [H[2], H[3], H[4]],
  groundStyle: 'grass',
  path: [E[3], E[4], E[5]],
  pathStyle: 'earth',
  sand: [S[0], S[1], S[2]],
  tall: [H[1], H[2], H[3], H[4]],
  water: W,
  bank: E[2],
  tree: 'round',
  leaf: [H[0], H[1], H[2], H[3], H[4]],
  trunk: [E[0], E[1], E[2]],
  rock: T,
  rockStyle: 'cliff',
  snow: false,
  house: 'tiles',
  roof: [E[1], E[2], O[3], O[4]],
  wall: [S[0], S[2], S[3]],
  floor: [E[3], E[4], E[5]],
  floorStyle: 'wood',
  inner: [S[1], S[2], S[3]],
  innerTop: [K[1], K[2]],
  innerStyle: 'plaster',
  fabric: [R[1], R[2], R[3]],
  flowers: MEADOW_FLOWERS,
};

const theme = (overrides: Partial<BiomeTheme>): BiomeTheme => ({ ...BASE, ...overrides });

export const BIOMES: Record<string, BiomeTheme> = {
  /** Clairpré, Route 1. */
  prairie: theme({}),
  /** Roccabrune, Route 2 : collines rocheuses, herbe jaunie, maisons de pierre. */
  hills: theme({ ground: [H[3], H[4], H[5]], path: [E[2], E[3], E[4]], rock: [E[0], E[1], E[2], E[3], E[4]], roof: [O[0], O[1], O[2], O[3]], wall: [T[2], T[3], T[4]], tall: [H[1], H[2], H[3], H[5]] }),
  /** Mines, grottes. */
  cave: theme({ ground: [E[1], E[2], E[3]], groundStyle: 'earth', path: [E[2], E[3], E[4]], rock: [E[0], E[0], E[1], E[2], E[3]], bank: E[0], water: [W[0], W[0], W[1], W[2], W[3], W[4]], floor: [E[1], E[2], E[3]], floorStyle: 'stone', inner: [E[0], E[1], E[2]], innerStyle: 'brick', fabric: [Y[0], Y[1], Y[2]] }),
  /** Forêt ancienne : Sylvebois, sa forêt, Routes 3 et 4. Cabanes de rondins. */
  forest: theme({ ground: [H[1], H[2], H[3]], tall: [F[0], F[1], H[1], H[2]], path: [E[2], E[3], E[4]], bank: E[1], leaf: F, house: 'cabin', roof: [E[0], F[1], F[2], F[3]], wall: [E[2], E[3], E[4]] }),
  /** Côte : Port-Azur, Route 5. Murs blancs, toits turquoise. */
  beach: theme({ ground: [H[3], H[4], H[5]], sand: [S[1], S[2], S[3]], path: [S[0], S[1], S[2]], bank: S[0], water: [W[1], W[2], W[3], W[4], W[5], K[7]], tree: 'palm', roof: [F[0], F[2], F[3], F[4]], wall: [K[5], K[6], K[7]], floor: [W[2], W[4], W[5]], floorStyle: 'tile', inner: [K[4], W[4], W[5]], innerTop: [W[0], W[1]], innerStyle: 'panel', fabric: [W[1], W[2], W[3]] }),
  /** Mer et pont maritime : Routes 6, 19, 22. */
  sea: theme({ sand: [S[1], S[2], S[3]], path: [T[2], T[3], T[4]], pathStyle: 'paved', bank: T[1] }),
  /** Métropole industrielle : Voltaria, Routes 7 et 23. */
  city: theme({ ground: [K[4], K[5], K[6]], groundStyle: 'paved', path: [T[0], T[1], T[2]], pathStyle: 'paved', rock: [K[0], K[1], K[2], K[3], K[4]], rockStyle: 'blocks', house: 'city', roof: [K[0], T[0], T[1], T[2]], wall: [T[1], T[2], T[3]], floor: [K[4], K[5], K[6]], floorStyle: 'tile', inner: [T[2], T[3], T[4]], innerStyle: 'panel', fabric: [Y[1], Y[2], Y[3]] }),
  /** Marais : Brumemarais, Route 8. Maisons sur pilotis. */
  marsh: theme({ ground: [F[2], F[3], F[4]], tall: [F[0], F[1], F[2], S[0]], path: [E[1], E[2], E[3]], bank: E[0], water: [F[0], F[0], F[1], F[2], F[3], F[4]], tree: 'willow', leaf: F, rock: [F[0], T[0], T[1], T[2], T[3]], house: 'stilts', roof: [E[0], E[1], E[2], E[3]], wall: [E[1], E[2], E[3]], flowers: [[V[3], Y[3]], [V[4], V[2]]] }),
  /** Désert : Dunesol, Route 9. Maisons d'adobe. */
  desert: theme({ ground: [S[0], S[1], S[2]], groundStyle: 'earth', path: [O[3], E[4], E[5]], tall: [E[2], E[3], S[0], S[2]], bank: O[2], tree: 'cactus', rock: O, rockStyle: 'strata', house: 'adobe', roof: [O[0], O[1], O[2], O[3]], wall: [O[3], O[4], E[5]], floor: [S[0], S[1], S[2]], floorStyle: 'stone', inner: [O[2], O[3], O[4]], innerStyle: 'brick' }),
  /** Ruines de Dunesol (intérieur). */
  ruins: theme({ ground: [E[3], S[0], S[1]], groundStyle: 'earth', path: [S[0], S[1], S[2]], rock: [E[0], E[1], E[2], E[3], E[4]], rockStyle: 'blocks', floor: [E[3], S[0], S[1]], floorStyle: 'stone', inner: [E[2], E[3], E[4]], innerStyle: 'brick', fabric: [W[1], W[2], W[3]] }),
  /** Canyon Écarlate : Route 10. */
  canyon: theme({ ground: [O[2], O[3], O[4]], groundStyle: 'earth', path: [E[4], E[5], S[3]], tall: [O[0], O[1], S[0], S[1]], bank: O[1], tree: 'cactus', rock: O, rockStyle: 'strata', floor: [O[1], O[2], O[3]], floorStyle: 'stone', inner: [O[0], O[1], O[2]], innerStyle: 'brick' }),
  /** Volcan : Route 11, Cendrecime, Cœur du Volcan. Maisons de basalte. */
  volcano: theme({ ground: [K[1], K[2], K[3]], groundStyle: 'ash', path: [O[0], E[2], E[3]], sand: [K[2], K[3], K[4]], tall: [O[0], O[1], O[2], Y[1]], bank: O[0], tree: 'burnt', leaf: [K[0], E[0], O[0], O[1], O[2]], rock: [K[0], E[0], O[0], E[1], E[2]], house: 'slate', roof: [K[0], K[1], K[2], K[3]], wall: [T[1], T[2], T[3]], floor: [K[1], K[2], K[3]], floorStyle: 'stone', inner: [E[0], O[0], O[1]], innerStyle: 'brick', flowers: [[Y[1], Y[3]]] }),
  /** Côte de lave refroidie : Route 12, Île Cendrée. */
  ashcoast: theme({ ground: [K[2], K[3], K[4]], groundStyle: 'ash', sand: [K[3], K[4], K[5]], path: [K[1], K[2], K[3]], tall: [F[0], F[1], F[2], F[4]], bank: K[1], tree: 'burnt', leaf: [K[0], E[0], K[1], K[2], K[3]], rock: [K[0], K[1], K[2], K[3], K[4]], house: 'slate', roof: [K[0], K[1], K[2], K[3]], wall: [T[2], T[3], T[4]] }),
  /** Forêt de conifères : Route 13. */
  conifer: theme({ ground: [F[2], F[3], F[4]], tall: [F[0], F[1], F[2], F[4]], path: [E[2], E[3], E[4]], tree: 'fir', leaf: F }),
  /** Montagne enneigée : Route 14, Givrecime, Pic Glacé, Mont Zénith. Chalets de bois. */
  snow: theme({ ground: [T[4], K[6], K[7]], groundStyle: 'snow', path: [K[4], K[5], K[6]], tall: [F[1], F[2], F[4], K[7]], bank: T[2], water: [W[1], W[2], W[3], W[4], W[5], K[7]], tree: 'fir', leaf: F, rock: [T[0], T[1], T[2], T[3], T[4]], snow: true, house: 'chalet', roof: [R[0], R[1], O[2], O[3]], wall: [E[2], E[3], E[4]], floor: [T[2], T[3], T[4]], floorStyle: 'stone' }),
  /** Toundra : Route 15. */
  tundra: theme({ ground: [F[3], F[4], S[3]], tall: [F[1], F[2], F[3], S[1]], path: [E[3], E[4], E[5]], tree: 'fir', leaf: F, snow: true }),
  /** Lac Miroir. */
  lake: theme({ water: [W[1], W[2], W[3], W[4], W[5], K[7]], tree: 'fir', leaf: [H[0], H[0], H[1], H[2], H[3]], flowers: [[K[7], Y[2]], [V[3], Y[3]]] }),
  /** Champs de fleurs : Fleurville, Route 16. Cerisiers et maisons roses. */
  flowers: theme({ ground: [H[3], H[4], H[5]], tree: 'blossom', leaf: [R[0], R[1], C[4], C[5], K[7]], roof: [R[0], R[1], C[4], C[5]], wall: [C[5], K[6], K[7]], tall: [H[1], H[2], H[3], H[5]], flowers: [[C[4], Y[3]], [R[2], Y[3]], [Y[2], K[7]], [V[3], Y[3]], [K[7], Y[2]]] }),
  /** Falaises de Ventcourt : Route 17. */
  cliffs: theme({ ground: [F[3], H[4], H[5]], tall: [F[1], F[2], F[3], H[4]], path: [T[2], T[3], T[4]], bank: T[1] }),
  /** Cité au-dessus des nuages : Célestia, Route 18. Marbre blanc, arbres lilas. */
  clouds: theme({ ground: [H[4], H[5], K[7]], path: [K[4], K[6], K[7]], pathStyle: 'paved', tall: [F[2], F[3], F[4], H[5]], water: [W[2], W[3], W[4], W[5], K[7], K[7]], tree: 'round', leaf: [V[0], V[1], V[2], V[3], V[4]], house: 'marble', roof: [V[0], V[1], V[2], V[3]], wall: [K[5], K[6], K[7]], flowers: [[V[3], Y[3]], [K[7], Y[2]], [Y[3], Y[1]]] }),
  /** Plateau d'altitude : Route 20, abords de la Ligue. */
  plateau: theme({ ground: [F[3], F[4], H[5]], tall: [F[1], F[2], F[3], H[5]], path: [K[4], K[5], K[6]], pathStyle: 'paved', house: 'marble', roof: [W[0], W[1], W[2], W[3]], wall: [K[5], K[6], K[7]] }),
  /** Route Victoire : grotte de cristal. */
  crystal: theme({ ground: [K[1], K[2], K[3]], groundStyle: 'earth', path: [K[2], K[3], K[4]], rock: [V[0], V[0], V[1], V[2], V[3]], rockStyle: 'crystal', bank: V[0], water: [W[0], W[0], W[1], W[2], W[3], W[4]], floor: [T[1], T[2], T[3]], floorStyle: 'marble', inner: [V[0], V[1], V[2]], innerTop: [K[0], V[0]], innerStyle: 'marble', fabric: [W[1], W[2], W[3]] }),
  /** Plateau Aurore, Route 21 : toundra sous les aurores. */
  aurora: theme({ ground: [T[2], T[3], T[4]], groundStyle: 'snow', tall: [F[1], F[2], F[3], W[5]], path: [K[3], K[4], K[5]], tree: 'fir', leaf: F, snow: true, floor: [T[2], T[3], T[4]], floorStyle: 'marble', inner: [W[0], T[1], T[2]], innerTop: [K[0], W[0]], innerStyle: 'marble', fabric: [F[1], F[2], F[3]] }),
  /** Tour des Âmes. */
  tower: theme({ ground: [K[1], K[2], K[3]], groundStyle: 'earth', path: [K[2], K[3], K[4]], rock: [K[0], V[0], K[1], K[2], K[3]], rockStyle: 'blocks', floor: [K[1], K[2], K[3]], floorStyle: 'stone', inner: [V[0], K[1], K[2]], innerTop: [K[0], K[1]], innerStyle: 'brick', fabric: [V[0], V[1], V[2]], leaf: [K[0], V[0], V[1], V[2], V[3]] }),
  /** Île Corallia : jungle et mangrove. */
  jungle: theme({ ground: [H[1], H[2], H[3]], tall: [H[0], H[1], H[2], H[4]], sand: [S[1], S[2], S[3]], water: [W[1], W[2], W[3], W[4], W[5], K[7]], bank: S[0], tree: 'jungle', leaf: [H[0], H[1], H[2], H[3], H[4]], rock: [F[0], F[1], T[1], T[2], F[4]], house: 'stilts', roof: [E[1], E[2], E[3], E[4]], wall: [E[2], E[4], E[5]], flowers: [[R[2], Y[3]], [Y[1], Y[3]], [C[4], Y[2]]] }),
  /** Pics Orageux. */
  storm: theme({ ground: [T[1], T[2], T[3]], groundStyle: 'earth', path: [T[2], T[3], T[4]], tall: [F[0], F[1], T[1], T[3]], rock: [K[0], K[1], T[0], T[1], T[2]], tree: 'burnt', leaf: [K[0], K[1], T[0], T[1], T[2]] }),
  /** Sanctuaire Originel, arène de Célestia, Panthéon. */
  sanctuary: theme({ ground: [V[3], V[4], K[7]], groundStyle: 'marble', path: [V[3], K[6], K[7]], rock: [V[0], V[1], V[2], V[3], V[4]], rockStyle: 'crystal', water: [V[1], V[2], W[3], W[4], W[5], K[7]], floor: [V[3], V[4], K[7]], floorStyle: 'marble', inner: [V[1], V[2], V[3]], innerTop: [K[0], V[0]], innerStyle: 'marble', fabric: [Y[1], Y[2], Y[3]] }),
  /** Caverne Interdite (après le générique). */
  forbidden: theme({ ground: [K[0], K[1], V[1]], groundStyle: 'earth', path: [K[1], V[1], V[2]], rock: [K[0], V[0], V[1], V[2], V[3]], bank: K[0], water: [V[0], V[0], V[1], V[2], V[3], V[4]], floor: [V[0], K[2], K[3]], floorStyle: 'stone', inner: [K[0], V[0], V[1]], innerTop: [K[0], K[1]], innerStyle: 'brick', fabric: [V[1], V[2], V[3]] }),
  /** Intérieurs : maisons, Centres, Boutiques. */
  interior: theme({}),
  /** Laboratoires et bâtiments techniques (Aubépine, Voltaria, Prismatech). */
  lab: theme({ floor: [K[5], K[6], K[7]], floorStyle: 'tile', inner: [K[4], K[6], K[7]], innerTop: [T[0], T[1]], innerStyle: 'panel', fabric: [W[1], W[2], W[3]] }),
};

export const BIOME_IDS = Object.keys(BIOMES);

/** Toits reconnaissables : Centre de Soins (rouge), Boutique (bleu), arène (or). */
export const ROOF_RAMPS = {
  centre: [R[0], R[1], R[2], R[3]],
  shop: [W[0], W[1], W[2], W[3]],
  gym: [E[1], Y[0], Y[2], Y[3]],
} as const;

/** Noms affichés des biomes (carte de la région, profil d'une route). */
export const BIOME_NAMES: Record<string, string> = {
  prairie: 'Prairie',
  hills: 'Collines rocheuses',
  cave: 'Grotte',
  forest: 'Forêt ancienne',
  beach: 'Côte et plages',
  sea: 'Mer',
  city: 'Métropole industrielle',
  marsh: 'Marais',
  desert: 'Désert',
  ruins: 'Ruines antiques',
  canyon: 'Canyon rouge',
  volcano: 'Volcan',
  ashcoast: 'Côte de lave refroidie',
  conifer: 'Forêt de conifères',
  snow: 'Montagne enneigée',
  tundra: 'Toundra',
  lake: 'Lac de montagne',
  flowers: 'Champs de fleurs',
  cliffs: 'Falaises ventées',
  clouds: 'Mer de nuages',
  plateau: 'Plateau d’altitude',
  crystal: 'Grotte de cristal',
  aurora: 'Toundra aux aurores',
  tower: 'Tour hantée',
  jungle: 'Jungle et mangrove',
  storm: 'Falaises foudroyées',
  sanctuary: 'Sanctuaire',
  forbidden: 'Caverne profonde',
  interior: 'Intérieur',
  lab: 'Bâtiment technique',
};
