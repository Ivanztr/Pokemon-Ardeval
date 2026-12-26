/**
 * Portraits des personnages principaux dans les dialogues et le profil
 * (planche public/sprites/portraits.png, décrite par src/data/portraits.json).
 */
import type Phaser from 'phaser';
import { PORTRAITS } from '../data';
import { drawFrame } from '../ui/frame';

export const PORTRAIT_SIZE = 48;
/** Portrait encadré (cadre de 2 px). */
export const PORTRAIT_FRAME = PORTRAIT_SIZE + 4;
const SHEET = 'portraits';

const byId = new Map(PORTRAITS.map((p) => [p.id, p]));
const byName = new Map(PORTRAITS.flatMap((p) => p.names.map((name) => [name, p.id] as const)));

/** À appeler dans `preload()` de l'écran de chargement. */
export function loadPortraits(scene: Phaser.Scene): void {
  scene.load.spritesheet(SHEET, 'sprites/portraits.png', { frameWidth: PORTRAIT_SIZE, frameHeight: PORTRAIT_SIZE });
}

/** Portrait appelé par un nom affiché (« Gaspard »), ou null pour un personnage secondaire. */
export function portraitForName(name: string): string | null {
  return byName.get(name) ?? null;
}

/** Portrait d'un dresseur : le sien, ou celui de sa fonction (« Ombre »). */
export function portraitOfTrainer(trainer: { name: string; title: string; portrait?: string }): string | null {
  return trainer.portrait ?? portraitForName(trainer.name) ?? portraitForName(trainer.title);
}

/** Portrait dans son cadre ; (x, y) : coin en haut à gauche. */
export function addPortrait(scene: Phaser.Scene, id: string, x: number, y: number): Phaser.GameObjects.Container {
  const portrait = byId.get(id);
  if (!portrait) throw new Error(`Portrait inconnu : ${id}`);
  const g = scene.add.graphics();
  drawFrame(g, 0, 0, PORTRAIT_FRAME, PORTRAIT_FRAME);
  const image = scene.add.image(2, 2, SHEET, portrait.frame).setOrigin(0, 0);
  return scene.add.container(x, y, [g, image]);
}
