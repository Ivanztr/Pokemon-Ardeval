/**
 * Sprites des Pokémon : trois planches générées par `npm run build:data`
 * (scripts/lib/creatures), chargées par l'écran de chargement, puis découpées à la demande
 * en une texture par créature et par vue :
 * - `creature-<n°>` (face) et `creature-<n°>-back` (dos, sprite du joueur en combat) ;
 * - `awakened-<forme>[-cracked][-back]` pour les formes Éveillées (fissures : Éveil Forcé).
 */
import Phaser from 'phaser';
import { ZOOM } from '../config';
import { AWAKENINGS } from '../data';

/** Taille d'une case des planches (px). */
export const CREATURE_SPRITE_SIZE = 64;
const SHEET_COLUMNS = 16;

export const CREATURE_SHEETS = {
  front: { key: 'sheet-creatures-front', url: 'sprites/creatures-front.png' },
  back: { key: 'sheet-creatures-back', url: 'sprites/creatures-back.png' },
  awakened: { key: 'sheet-awakened', url: 'sprites/awakened.png' },
} as const;

/** À appeler dans `preload()` de l'écran de chargement. */
export function loadCreatureSheets(scene: Phaser.Scene): void {
  for (const sheet of Object.values(CREATURE_SHEETS)) scene.load.image(sheet.key, sheet.url);
}

/**
 * Échelle proche de `size32` fois 32 px, au quart le plus voisin : chaque pixel du dessin couvre alors un
 * nombre entier de pixels d'écran (l'écran virtuel est agrandi 4 fois), et l'image reste nette.
 */
export function spriteScale(size32: number): number {
  return Math.max(1, Math.round(((size32 * 32) / CREATURE_SPRITE_SIZE) * ZOOM)) / ZOOM;
}

export function creatureTextureKey(species: number, back = false): string {
  return `creature-${species}${back ? '-back' : ''}`;
}

export function awakenedTextureKey(awakeningId: string, cracked: boolean, back = false): string {
  return `awakened-${awakeningId}${cracked ? '-cracked' : ''}${back ? '-back' : ''}`;
}

/** Copie une case d'une planche dans une texture à part. */
function cut(scene: Phaser.Scene, key: string, sheetKey: string, index: number): string {
  if (scene.textures.exists(key)) return key;
  const size = CREATURE_SPRITE_SIZE;
  const tex = scene.textures.createCanvas(key, size, size);
  if (!tex) throw new Error(`Texture ${key} impossible à créer`);
  if (scene.textures.exists(sheetKey)) {
    const src = scene.textures.get(sheetKey).getSourceImage() as CanvasImageSource;
    const sx = (index % SHEET_COLUMNS) * size;
    const sy = Math.floor(index / SHEET_COLUMNS) * size;
    tex.getContext().drawImage(src, sx, sy, size, size, 0, 0, size, size);
  }
  tex.refresh();
  return key;
}

/** Texture d'une créature (créée au besoin) ; `back` : vue de dos. */
export function ensureCreatureTexture(scene: Phaser.Scene, species: number, back = false): string {
  const sheet = back ? CREATURE_SHEETS.back : CREATURE_SHEETS.front;
  return cut(scene, creatureTextureKey(species, back), sheet.key, species - 1);
}

/** Texture d'une forme Éveillée ; `cracked` : Éveil Forcé. */
export function ensureAwakenedTexture(scene: Phaser.Scene, awakeningId: string, cracked: boolean, back = false): string {
  const index = AWAKENINGS.findIndex((a) => a.id === awakeningId);
  if (index < 0) throw new Error(`Forme Éveillée inconnue : ${awakeningId}`);
  const cell = index * 4 + (back ? 1 : 0) + (cracked ? 2 : 0);
  return cut(scene, awakenedTextureKey(awakeningId, cracked, back), CREATURE_SHEETS.awakened.key, cell);
}
