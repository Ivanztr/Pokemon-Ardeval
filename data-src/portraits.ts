/**
 * Portraits des personnages principaux (phase 8), dessinés par scripts/lib/portraits/render.ts.
 * Les traits suivent le caractère donné par la bible (« Vieux mineur bourru », « Botaniste rêveuse »…) et
 * les couleurs des silhouettes de la carte (data-src/people.ts). Le visage exact est nouveau.
 *
 * `names` : noms affichés qui appellent ce portrait dans les dialogues.
 */
export type HairStyle = 'short' | 'spiky' | 'wild' | 'long' | 'bob' | 'bun' | 'ponytail' | 'curly' | 'slick' | 'braids' | 'bald' | 'none';
export type Mouth = 'smile' | 'flat' | 'frown' | 'smirk' | 'open';
export type Brows = 'calm' | 'angry' | 'worried' | 'thick';
export type Extra =
  | 'cap' | 'beanie' | 'helmet' | 'furHat' | 'hood' | 'nurseCap' | 'headband' | 'topHat' | 'beret' | 'crown'
  | 'glasses' | 'goggles' | 'mask' | 'beard' | 'stubble' | 'moustache'
  | 'scarf' | 'tie' | 'coat' | 'cape' | 'flower' | 'earrings' | 'scar' | 'wrinkles' | 'freckles';

export interface PortraitSource {
  id: string;
  names: readonly string[];
  bg: string;
  skin: string;
  hair: string;
  style: HairStyle;
  top: string;
  /** Couleur des accessoires (chapeau, écharpe, bandeau…). */
  accent?: string;
  /** Couleur du bonnet, quand elle diffère de l'accessoire (écharpe). */
  hat?: string;
  eye?: string;
  mouth?: Mouth;
  brows?: Brows;
  /** Enfant : visage plus rond, plus petit. */
  young?: boolean;
  extras?: readonly Extra[];
}

const SKIN = '#f8d0a8';
const TAN = '#d8a070';
const DARK = '#986040';

export const PORTRAITS: readonly PortraitSource[] = [
  { id: 'player', names: [], bg: '#a8d8f0', skin: SKIN, hair: '#402818', style: 'short', top: '#2b57a5', accent: '#fcb13f', hat: '#e04b45', eye: '#603818', mouth: 'smile', young: true, extras: ['beanie', 'scarf'] },
  { id: 'leo', names: ['Léo'], bg: '#f8d8a0', skin: SKIN, hair: '#c86830', style: 'spiky', top: '#2f8a4c', eye: '#2868a8', mouth: 'smirk', brows: 'angry', young: true },
  { id: 'aubepine', names: ['Pr. Aubépine', 'Aubépine'], bg: '#c8e8c0', skin: SKIN, hair: '#c8c8c8', style: 'bun', top: '#f8f8f8', accent: '#705878', eye: '#506850', mouth: 'smile', extras: ['coat', 'glasses', 'wrinkles', 'earrings'] },
  { id: 'helene', names: ['Hélène'], bg: '#f8e0d0', skin: SKIN, hair: '#a05028', style: 'long', top: '#e08890', eye: '#487048', mouth: 'smile', brows: 'worried' },
  { id: 'masked', names: ['Homme masqué'], bg: '#585068', skin: SKIN, hair: '#303038', style: 'spiky', top: '#282838', accent: '#707078', eye: '#a0a8b8', mouth: 'flat', extras: ['mask', 'scarf'] },
  { id: 'kael', names: ['Kaël'], bg: '#8088a0', skin: SKIN, hair: '#303038', style: 'spiky', top: '#282838', accent: '#707078', eye: '#603818', mouth: 'flat', brows: 'worried', extras: ['scarf', 'stubble'] },
  { id: 'sabine', names: ['Sabine'], bg: '#c0a8d0', skin: TAN, hair: '#7838a0', style: 'bob', top: '#3a3a48', accent: '#9868c0', eye: '#583078', mouth: 'flat', brows: 'angry', extras: ['scarf', 'earrings'] },
  { id: 'torin', names: ['Torin'], bg: '#d8a898', skin: DARK, hair: '#181010', style: 'short', top: '#3a3a48', accent: '#c84030', eye: '#301810', mouth: 'frown', brows: 'thick', extras: ['headband', 'scar'] },
  { id: 'nyx', names: ['Nyx'], bg: '#9890d0', skin: '#f0e0f0', hair: '#3828a0', style: 'long', top: '#3a3a48', accent: '#6848c8', eye: '#8048c0', mouth: 'flat', young: true, extras: ['beret', 'scarf'] },
  { id: 'fontaine', names: ['Fontaine', 'Gérald Fontaine'], bg: '#a8c8e8', skin: SKIN, hair: '#a08860', style: 'slick', top: '#304878', accent: '#38a8c0', eye: '#405870', mouth: 'smirk', brows: 'angry', extras: ['tie'] },
  { id: 'ombre', names: ['Ombre'], bg: '#686878', skin: TAN, hair: '#202020', style: 'short', top: '#3a3a48', accent: '#808088', eye: '#383840', mouth: 'flat', extras: ['hood', 'scarf'] },
  { id: 'police', names: ['Policier'], bg: '#b8c8e0', skin: TAN, hair: '#181818', style: 'short', top: '#283880', accent: '#283880', mouth: 'flat', brows: 'thick', extras: ['cap', 'moustache'] },
  { id: 'nurse', names: ['Infirmière'], bg: '#d0f4f4', skin: SKIN, hair: '#885440', style: 'bun', top: '#80b892', accent: '#fcfcf4', eye: '#2a6c5a', mouth: 'smile', extras: ['nurseCap'] },
  { id: 'chercheur', names: ['Chercheur'], bg: '#d0e0e0', skin: SKIN, hair: '#606870', style: 'curly', top: '#f0f8f8', accent: '#506070', mouth: 'open', extras: ['coat', 'glasses'] },
  // Champions d'Arène
  { id: 'gaspard', names: ['Gaspard'], bg: '#d8c098', skin: TAN, hair: '#909090', style: 'short', top: '#886848', accent: '#f0d040', mouth: 'flat', brows: 'thick', extras: ['helmet', 'beard', 'wrinkles'] },
  { id: 'mila', names: ['Mila'], bg: '#b8e0a0', skin: SKIN, hair: '#78b048', style: 'long', top: '#f0f0c0', accent: '#f070a0', eye: '#387030', mouth: 'smile', brows: 'worried', extras: ['flower'] },
  { id: 'nerea', names: ['Néréa'], bg: '#90d8f0', skin: TAN, hair: '#2878d8', style: 'ponytail', top: '#f8f8f8', accent: '#38a8e8', eye: '#1860a0', mouth: 'open', extras: ['earrings'] },
  { id: 'ivan', names: ['Ivan Ohm'], bg: '#f8f0a0', skin: SKIN, hair: '#f8d830', style: 'wild', top: '#f8f8f8', accent: '#384050', eye: '#707010', mouth: 'open', extras: ['goggles', 'coat'] },
  { id: 'samira', names: ['Samira'], bg: '#f8dca0', skin: DARK, hair: '#201818', style: 'braids', top: '#e0b860', accent: '#f0c840', eye: '#603010', mouth: 'smile', extras: ['headband', 'earrings'] },
  { id: 'ignace', names: ['Ignace'], bg: '#f8b088', skin: TAN, hair: '#d83818', style: 'wild', top: '#583830', eye: '#902008', mouth: 'open', brows: 'thick', extras: ['beard'] },
  { id: 'hilda', names: ['Hilda'], bg: '#c8e0f8', skin: SKIN, hair: '#c8d8f0', style: 'long', top: '#4878b8', accent: '#f8f8f8', eye: '#4068a0', mouth: 'flat', extras: ['furHat'] },
  { id: 'elio', names: ['Elio'], bg: '#d8c0f0', skin: SKIN, hair: '#f8f0e0', style: 'curly', top: '#a070d8', eye: '#8040c0', mouth: 'smile', young: true },
  // Ligue
  { id: 'vipera', names: ['Vipéra'], bg: '#c0d8a0', skin: SKIN, hair: '#583878', style: 'bob', top: '#88c050', eye: '#408020', mouth: 'smirk', brows: 'angry', extras: ['coat', 'glasses'] },
  { id: 'bastien', names: ['Bastien'], bg: '#f0b0a0', skin: DARK, hair: '#181010', style: 'bald', top: '#e85040', eye: '#301810', mouth: 'smile', brows: 'thick', extras: ['moustache', 'scar'] },
  { id: 'octavia', names: ['Octavia'], bg: '#7868a0', skin: '#e8d8f0', hair: '#683888', style: 'long', top: '#382848', accent: '#281838', eye: '#a060d0', mouth: 'smirk', extras: ['topHat', 'earrings'] },
  { id: 'azur', names: ['Azur'], bg: '#90a0d8', skin: TAN, hair: '#3858c8', style: 'long', top: '#283868', accent: '#181828', eye: '#2040a0', mouth: 'flat', brows: 'angry', extras: ['cape'] },
  // Post-game. Orion : pas un mot, un regard qui a vu trop de neige.
  { id: 'orion', names: ['Orion'], bg: '#5c6c8c', skin: '#f0d8c0', hair: '#e8ecf4', style: 'wild', top: '#46506c', accent: '#c8d4e8', eye: '#88b8e0', mouth: 'flat', extras: ['scarf', 'coat'] },
  { id: 'tilleul', names: ['Pr. Tilleul'], bg: '#d8e8b8', skin: TAN, hair: '#6a4a2c', style: 'curly', top: '#f8f8f8', accent: '#5a7a48', eye: '#486838', mouth: 'smile', extras: ['coat', 'glasses', 'stubble'] },
  { id: 'maitre-tour', names: ['Maître de la Tour'], bg: '#4c4478', skin: SKIN, hair: '#d8d8e8', style: 'slick', top: '#3c2c5c', accent: '#a888e8', eye: '#7858c8', mouth: 'smirk', extras: ['topHat', 'cape', 'moustache'] },
  { id: 'valerian', names: ['Valérian'], bg: '#f8f0c8', skin: SKIN, hair: '#d0a050', style: 'slick', top: '#f8f8f8', accent: '#384890', eye: '#385098', mouth: 'smile', extras: ['cape', 'crown'] },
];
