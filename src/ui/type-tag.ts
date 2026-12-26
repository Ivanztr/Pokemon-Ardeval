/**
 * Étiquettes colorées aux coins arrondis : types (nom entier ou abréviation), statuts, « K.O. ».
 * Le texte est clair ou sombre selon la couleur du fond, pour rester lisible sur le jaune comme sur le violet.
 */
import Phaser from 'phaser';
import { PALETTE } from '../config';
import { STATUS_COLORS, STATUS_SHORT } from '../core/battle/status';
import { getType } from '../data';
import type { MajorStatus, TypeId } from '../data/schema';
import { roundedBox } from './frame';
import { addText, luminance } from './text';

export const TYPE_TAG_WIDTH = 42;
export const TYPE_TAG_HEIGHT = 10;
export const TYPE_CHIP_WIDTH = 19;
export const TYPE_CHIP_HEIGHT = 10;
export const STATUS_TAG_WIDTH = 18;
export const STATUS_TAG_HEIGHT = 8;

export const hexColor = (color: string): number => Number.parseInt(color.replace('#', ''), 16);

/** Couleur d'un texte posé sur ce fond. */
export const textOn = (background: number): number => (luminance(background) > 165 ? PALETTE.frameOuter : PALETTE.textLight);

/** Étiquette de 10 pixels de haut, ou de 8 pour un texte en capitales sans accent. */
export function addTag(scene: Phaser.Scene, x: number, y: number, w: number, h: number, text: string, color: number): Phaser.GameObjects.Container {
  const g = scene.add.graphics();
  roundedBox(g, color, 0, 0, w, h, 1);
  g.fillStyle(PALETTE.frameOuter, 0.25).fillRect(1, h - 1, w - 2, 1);
  const label = addText(scene, Math.floor(w / 2), h < 10 ? -1 : 0, text, { font: 'small', color: textOn(color) }).setOrigin(0.5, 0);
  return scene.add.container(x, y, [g, label]);
}

export function addTypeTag(scene: Phaser.Scene, x: number, y: number, type: TypeId): Phaser.GameObjects.Container {
  const data = getType(type);
  return addTag(scene, x, y, TYPE_TAG_WIDTH, TYPE_TAG_HEIGHT, data.name, hexColor(data.color));
}

/** Petite pastille de type avec l'abréviation (« Feu », « Pla »…), pour les listes serrées. */
export function addTypeChip(scene: Phaser.Scene, x: number, y: number, type: TypeId): Phaser.GameObjects.Container {
  const data = getType(type);
  return addTag(scene, x, y, TYPE_CHIP_WIDTH, TYPE_CHIP_HEIGHT, data.short, hexColor(data.color));
}

/** Statut (« PAR », « BRU »…) ou K.O. */
export function addStatusTag(scene: Phaser.Scene, x: number, y: number, status: MajorStatus | 'fainted'): Phaser.GameObjects.Container {
  const [text, color] = status === 'fainted' ? ['K.O.', PALETTE.dark] : [STATUS_SHORT[status], STATUS_COLORS[status]];
  return addTag(scene, x, y, STATUS_TAG_WIDTH, STATUS_TAG_HEIGHT, text, color);
}
