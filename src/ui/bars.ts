/** Barres de PV (vert → jaune → rouge), d'XP et d'Amitié : bouts arrondis, deux tons. */
import Phaser from 'phaser';
import { PALETTE } from '../config';
import { roundedBox } from './frame';

type G = Phaser.GameObjects.Graphics;
/** Couleur de base et reflet. */
export type BarTone = readonly [base: number, light: number];

export const XP_TONE: BarTone = [PALETTE.xp, PALETTE.xpLight];
export const FRIENDSHIP_TONE: BarTone = [PALETTE.friendship, PALETTE.friendshipLight];
export const STAT_TONE: BarTone = [PALETTE.frameInner, PALETTE.frameLight];

/** Sous ce rapport, la barre est rouge et clignote en combat. */
export const HP_LOW = 0.2;

export function hpTone(ratio: number): BarTone {
  if (ratio > 0.5) return [PALETTE.hpHigh, PALETTE.hpHighLight];
  if (ratio > HP_LOW) return [PALETTE.hpMid, PALETTE.hpMidLight];
  return [PALETTE.hpLow, PALETTE.hpLowLight];
}

/** Pixels remplis d'une barre de `width` pixels de large, trait compris (au moins 1 si elle n'est pas vide). */
export function filledPixels(width: number, ratio: number): number {
  const r = Math.max(0, Math.min(1, ratio));
  return r > 0 ? Math.max(1, Math.round((width - 2) * r)) : 0;
}

/** Barre : trait sombre, fond, remplissage. `lost` : part qui vient d'être perdue, montrée en clair. */
export function drawBar(g: G, x: number, y: number, width: number, height: number, ratio: number, tone: BarTone, lost = 0): void {
  roundedBox(g, PALETTE.frameOuter, x, y, width, height, 1);
  g.fillStyle(PALETTE.barBack, 1).fillRect(x + 1, y + 1, width - 2, height - 2);
  const filled = filledPixels(width, ratio);
  const before = filledPixels(width, lost);
  if (before > filled) g.fillStyle(PALETTE.hpLost, 1).fillRect(x + 1 + filled, y + 1, before - filled, height - 2);
  if (filled === 0) return;
  g.fillStyle(tone[0], 1).fillRect(x + 1, y + 1, filled, height - 2);
  if (height > 3) g.fillStyle(tone[1], 1).fillRect(x + 1, y + 1, filled, 1);
}

export interface HpBarOptions {
  height?: number;
  /** PV affichés juste avant (la différence reste visible un instant). */
  lostFrom?: number;
  /** Phase claire du clignotement d'une barre basse. */
  flash?: boolean;
}

export function drawHpBar(g: G, x: number, y: number, width: number, hp: number, max: number, options: HpBarOptions = {}): void {
  const ratio = max > 0 ? hp / max : 0;
  const [base, light] = hpTone(ratio);
  const tone: BarTone = options.flash && ratio <= HP_LOW ? [light, PALETTE.hpLost] : [base, light];
  drawBar(g, x, y, width, options.height ?? 5, ratio, tone, max > 0 ? (options.lostFrom ?? 0) / max : 0);
}
