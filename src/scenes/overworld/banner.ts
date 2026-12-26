/**
 * Panneau du nom de lieu, affiché en haut à gauche quand on entre dans une nouvelle zone : une vue du
 * paysage (tirée du décor de combat du biome), le nom du lieu et celui du biome.
 */
import type Phaser from 'phaser';
import { PALETTE } from '../../config';
import { getBiome } from '../../data';
import { ensureBackdrop } from '../../ui/battle/backdrop';
import { drawFrame } from '../../ui/frame';
import { addText } from '../../ui/text';

const SHOW_MS = 2200;
/** Morceau du décor montré : le lointain et le début du sol. */
const VIEW = { x: 96, y: 22, w: 46, h: 24 } as const;
const HEIGHT = 32;
const MARGIN = 4;

export class PlaceBanner {
  private container: Phaser.GameObjects.Container | null = null;
  private timer: Phaser.Time.TimerEvent | null = null;

  constructor(private readonly scene: Phaser.Scene) {}

  show(name: string, biome: string): void {
    this.hide();
    const { scene } = this;
    const left = VIEW.w + 11;
    const title = addText(scene, left, 5, name);
    const label = addText(scene, left, 19, getBiome(biome).name, { font: 'small', color: PALETTE.textMuted });
    const width = Math.max(title.width, label.width) + left + 8;
    const g = scene.add.graphics();
    g.fillStyle(PALETTE.dark, 0.3).fillRect(3, HEIGHT, width - 4, 1).fillRect(width, 3, 1, HEIGHT - 3);
    drawFrame(g, 0, 0, width, HEIGHT);
    g.fillStyle(PALETTE.frameOuter, 1).fillRect(3, 3, VIEW.w + 2, VIEW.h + 2);
    // Trait d'or sous le nom.
    g.fillStyle(PALETTE.gold, 1).fillRect(left, 17, width - left - 7, 1);
    const key = ensureBackdrop(scene, biome);
    const planes = (['sky', 'clouds', 'far', 'ground'] as const).map((plane) =>
      scene.add
        .image(4 - VIEW.x, 4 - VIEW.y, key, plane)
        .setOrigin(0, 0)
        .setCrop(VIEW.x, VIEW.y, VIEW.w, VIEW.h),
    );
    this.container = scene.add.container(-width - 6, MARGIN, [g, ...planes, title, label]).setDepth(600);
    scene.tweens.add({ targets: this.container, x: MARGIN, duration: 320, ease: 'Cubic.easeOut' });
    this.timer = scene.time.delayedCall(SHOW_MS, () => {
      const c = this.container;
      if (!c) return;
      scene.tweens.add({ targets: c, y: -HEIGHT - 4, duration: 260, ease: 'Quad.easeIn', onComplete: () => c.destroy() });
      this.container = null;
    });
  }

  hide(): void {
    this.timer?.remove();
    this.timer = null;
    this.container?.destroy();
    this.container = null;
  }
}
