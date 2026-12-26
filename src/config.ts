/**
 * Réglages d'affichage.
 * Le jeu est dessiné dans un écran virtuel de 240 × 160 pixels (15 × 10 tuiles de 16 px),
 * agrandi 4 fois par la caméra. Le texte utilise une police pixel dessinée à cette échelle (src/ui/font).
 */
export const VIEW_WIDTH = 240;
export const VIEW_HEIGHT = 160;
export const ZOOM = 4;
export const CANVAS_WIDTH = VIEW_WIDTH * ZOOM;
export const CANVAS_HEIGHT = VIEW_HEIGHT * ZOOM;
export const TILE_SIZE = 16;

/** Agrandissement entier le plus grand de l'écran virtuel qui tient dans `width` × `height` pixels d'écran. */
export function integerScale(width: number, height: number): number {
  return Math.max(1, Math.floor(Math.min(width / VIEW_WIDTH, height / VIEW_HEIGHT)));
}

/** Couleurs de l'interface, prises dans la palette commune (data-src/palette.ts, vérifié par tests/ui.test.ts). */
export const PALETTE = {
  /** Fond des écrans pleins, et son motif. */
  background: 0x24529c,
  backgroundAlt: 0x1c2c66,
  /** Papier des fenêtres, et son ombre. */
  panel: 0xfcfcf4,
  panelShade: 0xe4eaee,
  panelDark: 0xc2cad8,
  /** Cadres : trait, bordure, reflet. */
  frameOuter: 0x1a1628,
  frameInner: 0x3482ca,
  frameLight: 0x8cdaec,
  header: 0x2c3252,
  headerLine: 0xf8b242,
  text: 0x2e2a46,
  textMuted: 0x6e7292,
  textDisabled: 0x9aa0b8,
  textLight: 0xfcfcf4,
  accent: 0xde4c46,
  accentDark: 0xaa2c42,
  cursor: 0xde4c46,
  highlight: 0xfcf2d0,
  hpHigh: 0x6ab658,
  hpHighLight: 0x9ad068,
  hpMid: 0xf8b242,
  hpMidLight: 0xfce87c,
  hpLow: 0xde4c46,
  hpLowLight: 0xf4846a,
  /** Partie de la barre qui vient d'être perdue. */
  hpLost: 0xf4dca2,
  xp: 0x3482ca,
  xpLight: 0x4eb2e2,
  friendship: 0xee86a6,
  friendshipLight: 0xfcc6ce,
  barBack: 0x4a4a6a,
  /** Herbe claire sous les Pokémon des fiches. */
  ground: 0xd2ea90,
  gold: 0xf8b242,
  good: 0x439150,
  dark: 0x1a1628,
} as const;

/** Couleur Phaser (nombre) vers chaîne CSS. */
export function css(color: number): string {
  return `#${color.toString(16).padStart(6, '0')}`;
}

/**
 * Mode debug (menu de la carte) : en développement, ou avec « ?debug » dans l'adresse de la page.
 */
export const DEBUG_ENABLED: boolean =
  import.meta.env?.DEV === true || (typeof location !== 'undefined' && new URLSearchParams(location.search).has('debug'));

export const SCENES = {
  boot: 'Boot',
  preload: 'Preload',
  title: 'Title',
  overworld: 'Overworld',
  debug: 'Debug',
  evolution: 'Evolution',
  typeChart: 'TypeChart',
  battle: 'Battle',
  bag: 'Bag',
  shop: 'Shop',
  pc: 'Pc',
  safari: 'Safari',
} as const;
