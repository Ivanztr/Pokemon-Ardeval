/**
 * Les neuf badges, dessinés comme des éclats taillés (les huit premiers sont les fragments d'un même prisme).
 * Couleurs de la palette commune : granit, sève, marée, volt, dune, brasier, glacier, céleste, zénith.
 */
import type Phaser from 'phaser';
import { PALETTE } from '../config';

/** Reflet, base et ombre de chaque badge. */
export const BADGE_TONES: ReadonlyArray<readonly [number, number, number]> = [
  [0xd4a874, 0xb07e52, 0x885440],
  [0x9ad068, 0x6ab658, 0x2a6a46],
  [0x4eb2e2, 0x3482ca, 0x24529c],
  [0xfce87c, 0xf8b242, 0xec7a30],
  [0xf4dca2, 0xe0bc78, 0xc0925a],
  [0xf4846a, 0xde4c46, 0xaa2c42],
  [0xd0f4f4, 0x8cdaec, 0x4eb2e2],
  [0xdec0f4, 0xae84de, 0x7e52b6],
  [0xfcfcf4, 0xfcf2d0, 0xf8b242],
];

const HALF = 8;
const TOP = 9;
const BOTTOM = 13;

/** Demi-largeur de l'éclat à la ligne `j` (0 : pointe du haut). */
function halfWidth(j: number): number {
  return j < TOP ? Math.round(((j + 0.5) * HALF) / TOP) : Math.round(((TOP + BOTTOM - j - 0.5) * HALF) / BOTTOM);
}

/** Éclat centré en `x`, pointe du haut en `y`. Un badge manquant ne laisse qu'une empreinte. */
export function drawBadge(g: Phaser.GameObjects.Graphics, x: number, y: number, badge: number, owned: boolean): void {
  const px = (color: number, left: number, top: number, w: number, h = 1) => w > 0 && g.fillStyle(color, 1).fillRect(left, top, w, h);
  const [light, base, dark] = owned ? BADGE_TONES[badge - 1]! : [PALETTE.panelShade, PALETTE.panelShade, PALETTE.panelShade];
  for (let j = 0; j < TOP + BOTTOM; j++) {
    const w = halfWidth(j);
    px(owned ? PALETTE.frameOuter : PALETTE.panelDark, x - w - 1, y + j, w * 2 + 2);
  }
  px(owned ? PALETTE.frameOuter : PALETTE.panelDark, x - 1, y - 1, 2, 1);
  px(owned ? PALETTE.frameOuter : PALETTE.panelDark, x - 1, y + TOP + BOTTOM, 2, 1);
  for (let j = 0; j < TOP + BOTTOM; j++) {
    const w = halfWidth(j);
    const upper = j < TOP;
    px(upper ? light : base, x - w, y + j, w);
    px(upper ? base : dark, x, y + j, w);
    // Table centrale : une facette plus claire au cœur de la pierre.
    if (owned && j >= TOP - 4 && j < TOP + 4) {
      const inner = Math.min(w - 3, 4 - Math.abs(j - TOP + 0.5) * 0.6);
      px(light, x - Math.round(inner), y + j, Math.round(inner) * 2);
    }
  }
  if (owned) px(PALETTE.panel, x - 3, y + 5, 2, 2);
}
