/**
 * Apparence de chaque personnage de la carte : peau, coiffure, tenue, chapeau, accessoires.
 * scripts/lib/art/people en compose les planches public/sprites/people.png (4 directions × 3 images).
 * Les visages et tenues suivent la bible quand elle les décrit ; le reste est nouveau.
 *
 * Le joueur porte un bonnet rouge à bande claire, une écharpe jaune et un manteau bleu.
 */
import { PAL } from './palette';
import type { Outfit } from '../scripts/lib/art/people/body';
import type { HairStyle, HatStyle } from '../scripts/lib/art/people/hair';

const { ink: K, grass: H, leaf: F, earth: E, sand: S, ochre: O, stone: T, water: W, red: R, fire: Y, violet: V, skin: C } = PAL;

/** Une matière : ombre, base, lumière. */
export type Tone = readonly [string, string, string];

export const TONES = {
  black: [K[0], K[1], K[2]], dark: [K[1], K[2], K[3]], gray: [K[3], K[4], K[5]], silver: [K[4], K[5], K[6]], white: [K[5], K[6], K[7]],
  slate: [T[0], T[1], T[2]], steel: [T[1], T[2], T[3]], ice: [T[3], T[4], K[7]],
  green: [H[1], H[2], H[3]], lime: [H[2], H[3], H[4]], forest: [F[1], F[2], F[3]], mint: [F[2], F[3], F[4]],
  brown: [E[0], E[1], E[2]], wood: [E[1], E[2], E[3]], tan: [E[2], E[3], E[4]], sand: [S[0], S[1], S[2]], cream: [S[1], S[2], S[3]],
  rust: [O[1], O[2], O[3]], clay: [O[2], O[3], O[4]],
  navy: [K[1], W[0], W[1]], blue: [W[0], W[1], W[2]], sky: [W[1], W[2], W[3]], aqua: [W[2], W[3], W[4]],
  crimson: [K[1], R[0], R[1]], red: [R[1], R[2], R[3]], orange: [Y[0], Y[1], Y[2]], gold: [Y[1], Y[2], Y[3]],
  plum: [K[1], V[0], V[1]], violet: [V[0], V[1], V[2]], purple: [V[1], V[2], V[3]], lilac: [V[2], V[3], V[4]], rose: [R[1], C[4], C[5]], blush: [C[4], C[5], K[7]],
} as const satisfies Record<string, Tone>;
export type ToneName = keyof typeof TONES;

export const SKINS = {
  fair: [C[2], C[3]], tan: [C[1], C[2]], dark: [C[0], C[1]], pale: [C[5], S[3]], ghostly: [V[3], V[4]],
} as const;

export type Extra = 'scarf' | 'glasses' | 'beard' | 'moustache' | 'mask' | 'goggles' | 'backpack' | 'cape' | 'flower' | 'earrings' | 'blush' | 'whiteBeard';

export interface PersonSource {
  skin: keyof typeof SKINS;
  hair: readonly [HairStyle, ToneName];
  outfit: Outfit;
  top: ToneName;
  bottom: ToneName;
  /** Couvre-chef : forme, couleur, garniture. */
  hat?: readonly [HatStyle, ToneName, ToneName?];
  /** Cravate, ceinture, écharpe, sac… */
  accent?: ToneName;
  shoes?: ToneName;
  extras?: readonly Extra[];
  /** Couleur de la cape (accessoire « cape »). */
  cape?: ToneName;
  /** Monture du joueur. */
  mount?: 'bike' | 'surf';
}

const HERO = { skin: 'fair', hair: ['short', 'brown'], outfit: 'shirt', top: 'blue', bottom: 'tan', accent: 'gold', shoes: 'dark', extras: ['scarf', 'backpack', 'blush'] } as const satisfies PersonSource;
const ECLIPSE = { outfit: 'jacket', top: 'dark', bottom: 'black', accent: 'gray', shoes: 'black' } as const;

export const PEOPLE: Record<string, PersonSource> = {
  player: { ...HERO, hat: ['beanie', 'red', 'white'] },
  player_bike: { ...HERO, hat: ['bikeHelmet', 'red', 'white'], extras: ['scarf', 'blush'], mount: 'bike' },
  player_surf: { ...HERO, hat: ['beanie', 'red', 'white'], extras: ['scarf', 'blush'], mount: 'surf' },
  // Famille et entourage.
  mom: { skin: 'fair', hair: ['long', 'wood'], outfit: 'dress', top: 'rose', bottom: 'cream', extras: ['blush'] },
  professor: { skin: 'fair', hair: ['bun', 'silver'], outfit: 'coat', top: 'white', bottom: 'wood', accent: 'violet', extras: ['glasses', 'earrings'] },
  assistant: { skin: 'tan', hair: ['short', 'wood'], outfit: 'coat', top: 'white', bottom: 'blue', accent: 'sky' },
  leo: { skin: 'fair', hair: ['spiky', 'rust'], outfit: 'jacket', top: 'green', bottom: 'slate', accent: 'gold', shoes: 'red' },
  tilleul: { skin: 'tan', hair: ['curly', 'wood'], outfit: 'coat', top: 'white', bottom: 'forest', accent: 'green', extras: ['glasses'] },
  // Services.
  nurse: { skin: 'fair', hair: ['bun', 'brown'], outfit: 'apron', top: 'mint', bottom: 'mint', hat: ['nurse', 'mint', 'white'], extras: ['blush'] },
  clerk: { skin: 'tan', hair: ['short', 'brown'], outfit: 'apron', top: 'sky', bottom: 'slate' },
  guide: { skin: 'tan', hair: ['short', 'brown'], outfit: 'vest', top: 'white', bottom: 'slate', hat: ['cap', 'orange', 'white'], accent: 'orange' },
  guard: { skin: 'tan', hair: ['short', 'black'], outfit: 'uniform', top: 'slate', bottom: 'navy', hat: ['peaked', 'slate', 'gold'], accent: 'gold' },
  police: { skin: 'tan', hair: ['short', 'black'], outfit: 'uniform', top: 'blue', bottom: 'navy', hat: ['peaked', 'blue', 'silver'], accent: 'silver', extras: ['moustache'] },
  host: { skin: 'dark', hair: ['slick', 'black'], outfit: 'suit', top: 'crimson', bottom: 'black', accent: 'gold' },
  // Habitants.
  kid: { skin: 'fair', hair: ['short', 'wood'], outfit: 'overall', top: 'lime', bottom: 'sky', accent: 'gold', extras: ['blush'] },
  boy: { skin: 'tan', hair: ['short', 'black'], outfit: 'shirt', top: 'orange', bottom: 'blue', hat: ['cap', 'sky', 'white'] },
  girl: { skin: 'fair', hair: ['ponytail', 'gold'], outfit: 'dress', top: 'rose', bottom: 'white', accent: 'red', extras: ['blush'] },
  man: { skin: 'tan', hair: ['short', 'brown'], outfit: 'vest', top: 'steel', bottom: 'brown', accent: 'wood' },
  woman: { skin: 'fair', hair: ['bob', 'rust'], outfit: 'dress', top: 'purple', bottom: 'violet', extras: ['earrings'] },
  oldman: { skin: 'fair', hair: ['bald', 'silver'], outfit: 'vest', top: 'tan', bottom: 'brown', accent: 'forest', extras: ['whiteBeard'] },
  oldwoman: { skin: 'fair', hair: ['bun', 'silver'], outfit: 'dress', top: 'crimson', bottom: 'violet', extras: ['glasses'] },
  beauty: { skin: 'fair', hair: ['long', 'red'], outfit: 'dress', top: 'gold', bottom: 'rose', extras: ['earrings', 'flower', 'blush'] },
  gentleman: { skin: 'fair', hair: ['short', 'silver'], outfit: 'suit', top: 'dark', bottom: 'black', hat: ['topHat', 'black', 'crimson'], accent: 'red', extras: ['moustache'] },
  merchant: { skin: 'tan', hair: ['short', 'brown'], outfit: 'apron', top: 'tan', bottom: 'wood', hat: ['bandana', 'red', 'white'], extras: ['moustache'] },
  smith: { skin: 'dark', hair: ['bald', 'black'], outfit: 'apron', top: 'rust', bottom: 'black', extras: ['beard'] },
  // Dresseurs des routes.
  youngster: { skin: 'tan', hair: ['short', 'brown'], outfit: 'shirt', top: 'cream', bottom: 'orange', hat: ['cap', 'green', 'white'] },
  lass: { skin: 'fair', hair: ['braids', 'wood'], outfit: 'dress', top: 'red', bottom: 'blue', accent: 'gold', extras: ['blush'] },
  bugcatcher: { skin: 'fair', hair: ['short', 'wood'], outfit: 'shirt', top: 'lime', bottom: 'tan', hat: ['brim', 'cream', 'green'], extras: ['backpack'], accent: 'forest' },
  hiker: { skin: 'tan', hair: ['short', 'brown'], outfit: 'vest', top: 'rust', bottom: 'wood', hat: ['brim', 'wood', 'crimson'], accent: 'forest', extras: ['beard', 'backpack'] },
  miner: { skin: 'tan', hair: ['short', 'black'], outfit: 'overall', top: 'orange', bottom: 'dark', hat: ['helmet', 'gold', 'white'], accent: 'gold' },
  worker: { skin: 'dark', hair: ['short', 'black'], outfit: 'vest', top: 'slate', bottom: 'dark', hat: ['helmet', 'orange', 'white'], accent: 'orange' },
  fisher: { skin: 'tan', hair: ['short', 'wood'], outfit: 'vest', top: 'mint', bottom: 'slate', hat: ['brim', 'sand', 'blue'], accent: 'forest' },
  swimmer: { skin: 'tan', hair: ['short', 'gold'], outfit: 'swim', top: 'sky', bottom: 'sky', extras: ['goggles'] },
  sailor: { skin: 'tan', hair: ['short', 'black'], outfit: 'shirt', top: 'white', bottom: 'navy', hat: ['sailor', 'blue', 'white'], accent: 'blue', extras: ['scarf'] },
  scientist: { skin: 'fair', hair: ['slick', 'gray'], outfit: 'coat', top: 'white', bottom: 'steel', accent: 'crimson', extras: ['glasses'] },
  ranger: { skin: 'tan', hair: ['ponytail', 'wood'], outfit: 'vest', top: 'green', bottom: 'tan', hat: ['brim', 'forest', 'gold'], accent: 'forest' },
  blackbelt: { skin: 'dark', hair: ['short', 'black'], outfit: 'gi', top: 'white', bottom: 'white', hat: ['headband', 'red'], accent: 'black', shoes: 'wood' },
  psychic: { skin: 'fair', hair: ['bob', 'violet'], outfit: 'robe', top: 'purple', bottom: 'plum', accent: 'gold' },
  skier: { skin: 'fair', hair: ['short', 'gold'], outfit: 'parka', top: 'sky', bottom: 'white', hat: ['beanie', 'orange', 'white'], accent: 'gold', extras: ['goggles'] },
  botanist: { skin: 'fair', hair: ['braids', 'rust'], outfit: 'apron', top: 'green', bottom: 'tan', hat: ['brim', 'sand', 'rose'], accent: 'rose' },
  veteran: { skin: 'fair', hair: ['slick', 'dark'], outfit: 'suit', top: 'navy', bottom: 'black', accent: 'gold', cape: 'crimson', extras: ['cape'] },
  archeologist: { skin: 'tan', hair: ['short', 'wood'], outfit: 'vest', top: 'cream', bottom: 'tan', hat: ['brim', 'tan', 'brown'], accent: 'sand', extras: ['backpack'] },
  // Champions d'arène.
  gaspard: { skin: 'tan', hair: ['short', 'gray'], outfit: 'overall', top: 'rust', bottom: 'brown', hat: ['helmet', 'gold', 'white'], accent: 'gold', extras: ['whiteBeard'] },
  mila: { skin: 'fair', hair: ['long', 'lime'], outfit: 'dress', top: 'cream', bottom: 'green', extras: ['flower', 'blush'] },
  nerea: { skin: 'tan', hair: ['ponytail', 'sky'], outfit: 'swim', top: 'white', bottom: 'aqua', accent: 'aqua', extras: ['earrings'] },
  ivan_ohm: { skin: 'fair', hair: ['spiky', 'gold'], outfit: 'coat', top: 'white', bottom: 'slate', accent: 'gold', extras: ['goggles'] },
  samira: { skin: 'dark', hair: ['braids', 'black'], outfit: 'robe', top: 'sand', bottom: 'rust', hat: ['circlet', 'gold', 'aqua'], accent: 'rust', extras: ['earrings'] },
  ignace: { skin: 'tan', hair: ['wild', 'red'], outfit: 'apron', top: 'rust', bottom: 'brown', extras: ['beard'] },
  hilda: { skin: 'fair', hair: ['long', 'ice'], outfit: 'parka', top: 'blue', bottom: 'slate', hat: ['fur', 'blue', 'white'], accent: 'aqua' },
  elio: { skin: 'fair', hair: ['curly', 'cream'], outfit: 'robe', top: 'lilac', bottom: 'violet', accent: 'gold', extras: ['blush'] },
  // Ligue.
  vipera: { skin: 'fair', hair: ['bob', 'violet'], outfit: 'coat', top: 'lime', bottom: 'plum', accent: 'violet', extras: ['glasses'] },
  bastien: { skin: 'dark', hair: ['bald', 'black'], outfit: 'gi', top: 'red', bottom: 'dark', accent: 'black', extras: ['moustache'] },
  octavia: { skin: 'pale', hair: ['long', 'violet'], outfit: 'robe', top: 'plum', bottom: 'black', hat: ['topHat', 'plum', 'lilac'], accent: 'lilac', extras: ['earrings'] },
  azur: { skin: 'tan', hair: ['long', 'blue'], outfit: 'suit', top: 'navy', bottom: 'black', accent: 'sky', cape: 'blue', extras: ['cape'] },
  valerian: { skin: 'fair', hair: ['slick', 'gold'], outfit: 'uniform', top: 'white', bottom: 'blue', hat: ['circlet', 'gold', 'white'], accent: 'gold', cape: 'blue', extras: ['cape'] },
  // Team Éclipse : uniforme sombre, foulard gris ; chaque admin porte sa couleur.
  kael_masked: { skin: 'fair', hair: ['spiky', 'dark'], ...ECLIPSE, outfit: 'coat', extras: ['scarf', 'mask'] },
  kael: { skin: 'fair', hair: ['spiky', 'dark'], ...ECLIPSE, outfit: 'coat', extras: ['scarf'] },
  ombre: { skin: 'tan', hair: ['short', 'black'], ...ECLIPSE, hat: ['hood', 'dark'], extras: ['scarf'] },
  ombre_f: { skin: 'fair', hair: ['bob', 'rust'], ...ECLIPSE, hat: ['beret', 'dark'], extras: ['scarf'] },
  sabine: { skin: 'tan', hair: ['bob', 'purple'], ...ECLIPSE, accent: 'lilac', extras: ['scarf', 'earrings'] },
  torin: { skin: 'dark', hair: ['crest', 'black'], ...ECLIPSE, hat: ['headband', 'red'], accent: 'red', extras: ['scarf'] },
  nyx: { skin: 'pale', hair: ['long', 'violet'], ...ECLIPSE, hat: ['beret', 'purple'], accent: 'purple', extras: ['scarf'] },
  // Prismatech.
  fontaine: { skin: 'fair', hair: ['slick', 'tan'], outfit: 'suit', top: 'blue', bottom: 'navy', accent: 'aqua' },
  guard_prisma: { skin: 'tan', hair: ['short', 'black'], outfit: 'uniform', top: 'white', bottom: 'sky', hat: ['cap', 'aqua', 'white'], accent: 'aqua' },
  // Post-game.
  orion: { skin: 'pale', hair: ['wild', 'ice'], outfit: 'parka', top: 'slate', bottom: 'dark', accent: 'ice', cape: 'slate', extras: ['scarf', 'cape'] },
  maitre_tour: { skin: 'fair', hair: ['slick', 'silver'], outfit: 'suit', top: 'violet', bottom: 'plum', hat: ['topHat', 'violet', 'gold'], accent: 'gold', cape: 'crimson', extras: ['cape', 'moustache'] },
};

/** Objets et apparences qui ne sont pas des personnages (dessinés par scripts/lib/art/people/props.ts). */
export const PROPS = [
  'sphere', 'rock', 'gate', 'minecart', 'lever', 'lever_on', 'flower', 'flower_on', 'switch', 'switch_on', 'valve', 'valve_on', 'emote-exclaim', 'emote-question', 'emote-dots',
  // Ombres au sol des personnages : debout, en plein saut.
  'shadow', 'shadow_small',
  // Rond d'écume autour d'un nageur : serré, puis élargi.
  'ripple', 'ripple_wide',
] as const;
