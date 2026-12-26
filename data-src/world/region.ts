/**
 * Carte de la région (phase 8), relevée sur « Pokémon Ardéval – Carte et histoire.png ».
 *
 * Toutes les coordonnées sont celles du PNG affiché en 1820 × 2033 : la carte y occupe
 * x 76 → 1130 et y 350 → 1017. `project` les ramène à l'image du jeu (240 × 124).
 * Les biomes, les tracés des 24 routes et les positions viennent du PNG ; les descriptions
 * viennent des tableaux « Villes », « Routes » et « Lieux spéciaux » de la bible.
 */
export type Pt = readonly [number, number];

/** Taille de l'image du jeu. */
export const REGION_WIDTH = 240;
export const REGION_HEIGHT = 124;
const SCALE = 0.1815;
const OFFSET: Pt = [24, 3];

export function project([x, y]: Pt): [number, number] {
  return [OFFSET[0] + (x - 76) * SCALE, OFFSET[1] + (y - 350) * SCALE];
}

/** Contour de la terre ferme. */
export const LAND: readonly Pt[] = [
  [212, 428], [300, 392], [420, 372], [560, 366], [720, 362], [840, 366], [940, 390], [1040, 424], [1098, 470], [1118, 560],
  [1106, 650], [1066, 760], [1010, 860], [930, 944], [860, 984], [720, 1002], [560, 1006], [420, 990], [290, 940], [205, 860],
  [168, 760], [160, 660], [168, 560], [186, 480],
];

export type Decor = 'hills' | 'trees' | 'dunes' | 'volcano' | 'mountains' | 'snowPeak' | 'clouds' | 'flowers' | 'buildings' | 'bolt' | 'reeds' | 'waves' | 'aurora' | 'grass' | 'palms' | 'none';

/** Tache de biome : ellipse (centre et rayons) ou polygone, avec sa couleur sur la carte. */
export interface RegionBlob {
  biome: string;
  color: string;
  ellipse?: { at: Pt; rx: number; ry: number };
  poly?: readonly Pt[];
  decor: Decor;
}

export const BLOBS: readonly RegionBlob[] = [
  { biome: 'hills', color: '#d4b888', ellipse: { at: [354, 908], rx: 96, ry: 42 }, decor: 'hills' },
  { biome: 'prairie', color: '#b0e078', ellipse: { at: [582, 956], rx: 150, ry: 36 }, decor: 'grass' },
  { biome: 'forest', color: '#6cb45c', ellipse: { at: [274, 760], rx: 106, ry: 92 }, decor: 'trees' },
  // La baie de Port-Azur : une plage, puis la mer.
  { biome: 'beach', color: '#f4e4a8', poly: [[738, 1000], [744, 930], [772, 872], [822, 830], [880, 818], [930, 840], [952, 900], [944, 962], [900, 1020]], decor: 'none' },
  { biome: 'sea', color: '#58a8e0', poly: [[766, 1040], [774, 940], [802, 888], [846, 852], [884, 844], [918, 862], [934, 910], [930, 980], [960, 1040]], decor: 'waves' },
  { biome: 'marsh', color: '#94ac70', ellipse: { at: [688, 694], rx: 88, ry: 50 }, decor: 'reeds' },
  { biome: 'desert', color: '#f4d070', ellipse: { at: [472, 618], rx: 110, ry: 60 }, decor: 'dunes' },
  { biome: 'canyon', color: '#d86848', ellipse: { at: [352, 600], rx: 36, ry: 32 }, decor: 'none' },
  { biome: 'volcano', color: '#c87058', ellipse: { at: [286, 520], rx: 96, ry: 74 }, decor: 'volcano' },
  { biome: 'snow', color: '#f0f4fc', ellipse: { at: [545, 428], rx: 152, ry: 62 }, decor: 'mountains' },
  { biome: 'plateau', color: '#c4e4dc', ellipse: { at: [788, 386], rx: 68, ry: 26 }, decor: 'aurora' },
  { biome: 'clouds', color: '#dce4fa', ellipse: { at: [1018, 474], rx: 84, ry: 58 }, decor: 'clouds' },
  { biome: 'lake', color: '#58b0e0', ellipse: { at: [720, 519], rx: 60, ry: 32 }, decor: 'none' },
  { biome: 'flowers', color: '#f8b8d8', ellipse: { at: [884, 591], rx: 66, ry: 39 }, decor: 'flowers' },
  { biome: 'storm', color: '#aca0d4', ellipse: { at: [1064, 650], rx: 42, ry: 34 }, decor: 'bolt' },
  { biome: 'city', color: '#c0c0c8', ellipse: { at: [968, 768], rx: 78, ry: 58 }, decor: 'buildings' },
];

/** Îles, dessinées sur la mer. */
export const ISLANDS: readonly RegionBlob[] = [
  { biome: 'ashcoast', color: '#8c4c3c', ellipse: { at: [118, 544], rx: 36, ry: 26 }, decor: 'none' },
  { biome: 'beach', color: '#f4e4a8', ellipse: { at: [1024, 974], rx: 58, ry: 26 }, decor: 'none' },
  { biome: 'jungle', color: '#58a848', ellipse: { at: [1024, 973], rx: 42, ry: 16 }, decor: 'none' },
];

export type SpotKind = 'city' | 'route' | 'place';

export interface RegionSpotSource {
  id: string;
  name: string;
  kind: SpotKind;
  biome: string;
  /** Point du curseur ; pour une route, le milieu de son tracé par défaut. */
  at?: Pt;
  /** Tracé d'une route. */
  path?: readonly Pt[];
  /** Ligne d'information (bible). */
  note: string;
  /** Cartes du jeu couvertes ; l'identifiant du lieu par défaut. */
  maps?: readonly string[];
}

const P: Record<string, Pt> = {
  clairpre: [578, 977], roccabrune: [383, 923], mines: [302, 880], sylvebois: [253, 755], r45: [525, 842],
  portAzur: [779, 901], voltaria: [958, 771], pics: [1067, 657], brumemarais: [682, 690], dunesol: [438, 619],
  r1011: [362, 598], cendrecime: [329, 554], r1213: [228, 485], r1314: [298, 430], givrecime: [536, 424],
  lac: [720, 519], fleurville: [877, 592], r1718: [960, 538], celestia: [1023, 473], corallia: [1024, 974],
  victoire: [915, 413], aurore: [785, 380], cendree: [118, 544], zenith: [427, 370],
};
const at = (key: string): Pt => {
  const p = P[key];
  if (!p) throw new Error(`Point inconnu : ${key}`);
  return p;
};

export const SPOTS: readonly RegionSpotSource[] = [
  // --- Villes
  { id: 'clairpre', name: 'Clairpré', kind: 'city', biome: 'prairie', at: at('clairpre'), note: 'Le village du départ : labo d’Aubépine, maisons du joueur et de Léo.' },
  { id: 'roccabrune', name: 'Roccabrune', kind: 'city', biome: 'hills', at: at('roccabrune'), note: 'Village taillé dans la falaise. Arène Roche de Gaspard.' },
  { id: 'sylvebois', name: 'Sylvebois', kind: 'city', biome: 'forest', at: at('sylvebois'), note: 'Cabanes perchées. Arène Plante de Mila, dans un arbre millénaire.' },
  { id: 'port-azur', name: 'Port-Azur', kind: 'city', biome: 'beach', at: at('portAzur'), note: 'Port, marché et phare. Arène Eau de Néréa.' },
  { id: 'voltaria', name: 'Voltaria', kind: 'city', biome: 'city', at: at('voltaria'), note: 'Siège de Prismatech, centrale, métro. Arène Électrik d’Ivan Ohm.', maps: ['voltaria', 'centrale-voltaria'] },
  { id: 'brumemarais', name: 'Brumemarais', kind: 'city', biome: 'marsh', at: at('brumemarais'), note: 'Village sur pilotis, au milieu des marais.' },
  { id: 'dunesol', name: 'Dunesol', kind: 'city', biome: 'desert', at: at('dunesol'), note: 'Oasis et bazar. Arène Sol de Samira, dans une pyramide.' },
  { id: 'cendrecime', name: 'Cendrecime', kind: 'city', biome: 'volcano', at: at('cendrecime'), note: 'Ville dans la caldeira, forges, sources chaudes. Arène Feu d’Ignace.' },
  { id: 'givrecime', name: 'Givrecime', kind: 'city', biome: 'snow', at: at('givrecime'), note: 'Chalets au sommet, téléphérique. Arène Glace de Hilda.' },
  { id: 'fleurville', name: 'Fleurville', kind: 'city', biome: 'flowers', at: at('fleurville'), note: 'Champs de fleurs. La pension garde vos Pokémon.' },
  { id: 'celestia', name: 'Célestia', kind: 'city', biome: 'clouds', at: at('celestia'), note: 'Ville-temple sur une mer de nuages. Arène Psy d’Elio.' },
  { id: 'plateau-aurore', name: 'Plateau Aurore', kind: 'city', biome: 'plateau', at: at('aurore'), note: 'Le sommet nordique où siège la Ligue.', maps: ['plateau-aurore', 'sanctuaire-originel'] },
  // --- Lieux spéciaux
  { id: 'mines-roccabrune', name: 'Mines de Roccabrune', kind: 'place', biome: 'cave', at: at('mines'), note: 'Grotte sur plusieurs niveaux, d’où l’on tire la Prismite.', maps: ['mines-roccabrune-1', 'mines-roccabrune-2'] },
  { id: 'foret-sylvebois', name: 'Forêt de Sylvebois', kind: 'place', biome: 'forest', at: [292, 700], note: 'Forêt labyrinthe, peuplée de Pokémon Insecte et Plante.' },
  { id: 'grotte-marine', name: 'Grotte Marine', kind: 'place', biome: 'cave', at: [856, 926], note: 'Grotte côtière inondée. On y va par la mer.' },
  { id: 'tour-des-ames', name: 'Tour des Âmes', kind: 'place', biome: 'tower', at: [640, 668], note: 'Une tour hantée. Les spectres y rôdent.', maps: ['tour-des-ames-1', 'tour-des-ames-2', 'tour-des-ames-3'] },
  { id: 'ruines-dunesol', name: 'Ruines de Dunesol', kind: 'place', biome: 'ruins', at: [500, 598], note: 'Ruines antiques : fresques du Prisme et fossiles.', maps: ['ruines-dunesol-1', 'ruines-dunesol-2'] },
  { id: 'coeur-du-volcan', name: 'Cœur du Volcan', kind: 'place', biome: 'volcano', at: [265, 512], note: 'Les profondeurs du volcan.' },
  { id: 'pic-glace', name: 'Pic Glacé', kind: 'place', biome: 'snow', at: [622, 436], note: 'Un sommet gelé, sous une grêle sans fin.' },
  { id: 'pics-orageux', name: 'Pics Orageux', kind: 'place', biome: 'storm', at: at('pics'), note: 'Falaises foudroyées, au bout de la zone industrielle.' },
  { id: 'ile-corallia', name: 'Île Corallia', kind: 'place', biome: 'jungle', at: at('corallia'), note: 'Jungle et mangrove. La Réserve Safari s’y visite.', maps: ['ile-corallia', 'reserve-safari'] },
  { id: 'lac-miroir', name: 'Lac Miroir', kind: 'place', biome: 'lake', at: at('lac'), note: 'Un lac de montagne, avec une île en son centre.' },
  { id: 'ile-cendree', name: 'Île Cendrée', kind: 'place', biome: 'ashcoast', at: at('cendree'), note: 'Île volcanique. Un vieux laboratoire y tombe en ruine.', maps: ['ile-cendree', 'caverne-interdite'] },
  { id: 'route-victoire', name: 'Route Victoire', kind: 'place', biome: 'crystal', at: at('victoire'), note: 'Grotte de cristal : dernier donjon avant la Ligue.', maps: ['route-victoire-1', 'route-victoire-2'] },
  { id: 'mont-zenith', name: 'Mont Zénith', kind: 'place', biome: 'snow', at: at('zenith'), note: 'Le plus haut sommet d’Ardéval.', maps: ['mont-zenith-1', 'mont-zenith-2', 'mont-zenith-3'] },
  // --- Routes
  { id: 'route-01', name: 'Route 1', kind: 'route', biome: 'prairie', path: [at('clairpre'), at('roccabrune')], note: 'Prairie. Clairpré – Roccabrune.' },
  { id: 'route-02', name: 'Route 2', kind: 'route', biome: 'hills', path: [at('roccabrune'), at('mines')], note: 'Sentier rocheux. Roccabrune – Mines.' },
  { id: 'route-03', name: 'Route 3', kind: 'route', biome: 'forest', path: [at('mines'), at('sylvebois')], note: 'Lisière boisée. Mines – Forêt de Sylvebois.' },
  { id: 'route-04', name: 'Route 4', kind: 'route', biome: 'forest', path: [at('sylvebois'), at('r45')], note: 'Rivière forestière. Un arbuste barre le chemin.' },
  { id: 'route-05', name: 'Route 5', kind: 'route', biome: 'beach', path: [at('r45'), at('portAzur')], note: 'Plage. Mène à Port-Azur.' },
  { id: 'route-06', name: 'Route 6', kind: 'route', biome: 'sea', path: [at('portAzur'), at('voltaria')], note: 'Pont maritime. Port-Azur – Voltaria.' },
  { id: 'route-07', name: 'Route 7', kind: 'route', biome: 'city', path: [at('voltaria'), at('pics')], note: 'Zone industrielle. Voltaria – Pics Orageux.' },
  { id: 'route-08', name: 'Route 8', kind: 'route', biome: 'marsh', path: [at('voltaria'), at('brumemarais')], note: 'Marécages, sous une pluie permanente.' },
  { id: 'route-09', name: 'Route 9', kind: 'route', biome: 'desert', path: [at('brumemarais'), at('dunesol')], note: 'Dunes. Il faut des Lunettes Sable.' },
  { id: 'route-10', name: 'Route 10', kind: 'route', biome: 'canyon', path: [at('dunesol'), at('r1011')], note: 'Canyon Écarlate.' },
  { id: 'route-11', name: 'Route 11', kind: 'route', biome: 'volcano', path: [at('r1011'), at('cendrecime')], note: 'Pentes volcaniques. Il faut des Bottes Ignifugées.' },
  { id: 'route-12', name: 'Route 12', kind: 'route', biome: 'ashcoast', path: [at('cendrecime'), at('r1213')], note: 'Côte de lave refroidie.' },
  { id: 'route-13', name: 'Route 13', kind: 'route', biome: 'conifer', path: [at('r1213'), at('r1314')], note: 'Forêt de conifères.' },
  { id: 'route-14', name: 'Route 14', kind: 'route', biome: 'snow', path: [at('r1314'), at('givrecime')], note: 'Col enneigé. À pied ou en téléphérique.' },
  { id: 'route-15', name: 'Route 15', kind: 'route', biome: 'tundra', path: [at('givrecime'), at('lac')], note: 'Toundra. Givrecime – Lac Miroir.' },
  { id: 'route-16', name: 'Route 16', kind: 'route', biome: 'flowers', path: [at('lac'), at('fleurville')], note: 'Champs de fleurs. Lac Miroir – Fleurville.' },
  { id: 'route-17', name: 'Route 17', kind: 'route', biome: 'cliffs', path: [at('fleurville'), at('r1718')], note: 'Falaises de Ventcourt. Le vent y pousse les passants.' },
  { id: 'route-18', name: 'Route 18', kind: 'route', biome: 'clouds', path: [at('r1718'), at('celestia')], note: 'Sentier des nuages. Mène à Célestia.' },
  { id: 'route-19', name: 'Route 19', kind: 'route', biome: 'sea', path: [at('portAzur'), [848, 980], at('corallia')], at: [902, 979], note: 'Mer tropicale. Port-Azur – Île Corallia.' },
  { id: 'route-20', name: 'Route 20', kind: 'route', biome: 'plateau', path: [at('celestia'), at('victoire')], note: 'Plateau d’altitude. Il faut les huit badges.' },
  { id: 'route-21', name: 'Route 21', kind: 'route', biome: 'aurora', path: [at('victoire'), at('aurore')], note: 'Toundra aux aurores. Mène à la Ligue.' },
  { id: 'route-22', name: 'Route 22', kind: 'route', biome: 'sea', path: [at('cendrecime'), [320, 592], [200, 583], at('cendree')], at: [170, 572], note: 'Mer volcanique. Cendrecime – Île Cendrée.' },
  { id: 'route-23', name: 'Route 23', kind: 'route', biome: 'prairie', path: [at('voltaria'), at('fleurville')], note: 'Raccourci de campagne. Voltaria – Fleurville.' },
  { id: 'route-24', name: 'Route 24', kind: 'route', biome: 'snow', path: [at('givrecime'), at('zenith')], note: 'Sentier gelé. Givrecime – Mont Zénith.' },
];
