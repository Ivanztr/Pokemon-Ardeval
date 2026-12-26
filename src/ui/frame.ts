/**
 * Cadres de l'interface : fenêtres aux coins arrondis (trait sombre, bordure bleue avec un reflet, papier
 * clair ombré en bas), bandeaux et fond à motif des écrans pleins. Tout tombe sur des pixels entiers.
 */
import Phaser from 'phaser';
import { PALETTE, VIEW_HEIGHT, VIEW_WIDTH } from '../config';

type G = Phaser.GameObjects.Graphics;

const box = (g: G, color: number, x: number, y: number, w: number, h: number, alpha = 1) => {
  if (w > 0 && h > 0) g.fillStyle(color, alpha).fillRect(x, y, w, h);
};

/** Rectangle aux coins coupés de `cut` pixels, en escalier. */
export function roundedBox(g: G, color: number, x: number, y: number, w: number, h: number, cut = 1): void {
  for (let i = 0; i < cut; i++) {
    const inset = cut - i;
    box(g, color, x + inset, y + i, w - inset * 2, 1);
    box(g, color, x + inset, y + h - 1 - i, w - inset * 2, 1);
  }
  box(g, color, x, y + cut, w, h - cut * 2);
}

/** Fenêtre : 2 pixels de bordure, comme ses contenus le supposent. */
export function drawFrame(g: G, x: number, y: number, w: number, h: number): void {
  roundedBox(g, PALETTE.frameOuter, x, y, w, h, 2);
  roundedBox(g, PALETTE.frameInner, x + 1, y + 1, w - 2, h - 2, 1);
  box(g, PALETTE.frameLight, x + 2, y + 1, w - 4, 1);
  box(g, PALETTE.frameLight, x + 1, y + 2, 1, h - 5);
  roundedBox(g, PALETTE.panel, x + 2, y + 2, w - 4, h - 4, 1);
  box(g, PALETTE.panelShade, x + 3, y + h - 3, w - 6, 1);
}

/** Boîte de dialogue : cadre plus riche, avec un prisme à chaque coin. */
export function drawDialogFrame(g: G, x: number, y: number, w: number, h: number): void {
  roundedBox(g, PALETTE.frameOuter, x, y, w, h, 2);
  roundedBox(g, PALETTE.frameInner, x + 1, y + 1, w - 2, h - 2, 1);
  box(g, PALETTE.frameLight, x + 3, y + 1, w - 6, 1);
  box(g, PALETTE.background, x + 3, y + h - 2, w - 6, 1);
  roundedBox(g, PALETTE.background, x + 2, y + 2, w - 4, h - 4, 1);
  roundedBox(g, PALETTE.panel, x + 3, y + 3, w - 6, h - 6, 1);
  box(g, PALETTE.panelShade, x + 4, y + h - 4, w - 8, 1);
  for (const [cx, cy] of [[x + 3, y + 3], [x + w - 4, y + 3], [x + 3, y + h - 4], [x + w - 4, y + h - 4]] as const) {
    box(g, PALETTE.frameOuter, cx - 1, cy - 2, 3, 5);
    box(g, PALETTE.frameOuter, cx - 2, cy - 1, 5, 3);
    box(g, PALETTE.gold, cx - 1, cy - 1, 3, 3);
    box(g, PALETTE.hpMidLight, cx - 1, cy - 1, 2, 1);
  }
}

/** Case choisie dans une liste. */
export function drawHighlight(g: G, x: number, y: number, w: number, h: number): void {
  roundedBox(g, PALETTE.accent, x, y, w, h, 1);
  roundedBox(g, PALETTE.highlight, x + 1, y + 1, w - 2, h - 2, 0);
}

/** Bandeau sombre du haut des écrans, souligné d'or. */
export function drawHeader(g: G, height: number): void {
  box(g, PALETTE.header, 0, 0, VIEW_WIDTH, height - 2);
  box(g, PALETTE.headerLine, 0, height - 2, VIEW_WIDTH, 1);
  box(g, PALETTE.frameOuter, 0, height - 1, VIEW_WIDTH, 1);
}

/** Fond des écrans pleins : semis de petits losanges. */
export function drawPattern(g: G, color: number = PALETTE.background, alt: number = PALETTE.backgroundAlt): void {
  box(g, color, 0, 0, VIEW_WIDTH, VIEW_HEIGHT);
  for (let y = 0; y < VIEW_HEIGHT; y += 8) {
    for (let x = (y / 8) % 2 === 0 ? 3 : 11; x < VIEW_WIDTH; x += 16) {
      box(g, alt, x, y + 3, 3, 1);
      box(g, alt, x + 1, y + 2, 1, 3);
    }
  }
}

export function addFrame(scene: Phaser.Scene, x: number, y: number, w: number, h: number): G {
  const g = scene.add.graphics();
  drawFrame(g, x, y, w, h);
  return g;
}
