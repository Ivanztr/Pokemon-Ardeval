/**
 * Palette commune du jeu (refonte graphique) : 64 couleurs en 12 gammes, de la plus sombre à la plus claire.
 * Les ombres tirent vers le bleu-violet, les lumières vers le jaune.
 *
 * Tout ce qui est dessiné par les scripts (décor, personnages, objets) prend ses couleurs ici. Les seules
 * autres couleurs du décor sont les ombres au sol, obtenues en assombrissant celles-ci, et les tons
 * intermédiaires des matières, mélanges de deux couleurs de la palette (scripts/lib/art/texture.ts).
 */
export const PAL = {
  /** Encre et neutres : contours, pierre claire, neige. */
  ink: ['#1a1628', '#2e2a46', '#4a4a6a', '#6e7292', '#9aa0b8', '#c2cad8', '#e4eaee', '#fcfcf4'],
  /** Herbe. */
  grass: ['#1c4440', '#2a6a46', '#439150', '#6ab658', '#9ad068', '#d2ea90'],
  /** Feuillage froid : forêts, marais, conifères. */
  leaf: ['#12303a', '#1c4c4a', '#2a6c5a', '#48906e', '#80b892'],
  /** Terre et bois. */
  earth: ['#3a2032', '#5e363a', '#885440', '#b07e52', '#d4a874', '#eed2a2'],
  /** Sable. */
  sand: ['#c0925a', '#e0bc78', '#f4dca2', '#fcf2d0'],
  /** Roche ocre : canyon, désert, volcan. */
  ochre: ['#4a2232', '#7a3638', '#aa5440', '#d07e54', '#eaae80'],
  /** Pierre froide. */
  stone: ['#2c3252', '#4c5676', '#707e9a', '#9caabe', '#ccd8e0'],
  /** Eau et glace. */
  water: ['#1c2c66', '#24529c', '#3482ca', '#4eb2e2', '#8cdaec', '#d0f4f4'],
  red: ['#6c1c3c', '#aa2c42', '#de4c46', '#f4846a'],
  /** Feu et or. */
  fire: ['#b0441e', '#ec7a30', '#f8b242', '#fce87c'],
  violet: ['#2e1e52', '#523484', '#7e52b6', '#ae84de', '#dec0f4'],
  /** Peaux (quatre tons), puis deux roses. */
  skin: ['#6e3c40', '#b0705a', '#dea27e', '#f8d2ae', '#ee86a6', '#fcc6ce'],
} as const satisfies Record<string, readonly string[]>;

export type RampName = keyof typeof PAL;

/** Toutes les couleurs, sans doublon (vérifié par tests/art.test.ts). */
export const PALETTE_COLORS: readonly string[] = Object.values(PAL).flat();
