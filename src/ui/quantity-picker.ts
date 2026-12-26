/**
 * Choix d'une quantité (achat, vente, objet jeté) : ↑↓ ±1 avec bouclage, ←→ ±10.
 * Avec un prix unitaire, le total s'affiche à droite.
 */
import Phaser from 'phaser';
import { formatMoney } from '../core/money';
import { sfx } from '../systems/audio/player';
import type { Controls } from '../systems/input';
import { drawFrame } from './frame';
import { addPointer } from './sprites';
import { addText, type PixelText } from './text';
import type { UiStack, Widget } from './widget';

export interface QuantityPickerOptions {
  max: number;
  unitPrice?: number;
  /** Écriture du total (argent par défaut). */
  format?: (total: number) => string;
  x?: number;
  y?: number;
}

/** Largeur avec un total à droite ; sans prix, le cadre se réduit au compteur. */
export const PICKER_WIDTH = 116;
export const PICKER_NARROW_WIDTH = 56;
const HEIGHT = 22;

export class QuantityPicker implements Widget {
  private readonly container: Phaser.GameObjects.Container;
  private readonly count: PixelText;
  private readonly total: PixelText;
  private value = 1;
  private resolve: ((value: number | null) => void) | null = null;

  constructor(
    scene: Phaser.Scene,
    private readonly ui: UiStack,
    private readonly options: QuantityPickerOptions,
  ) {
    const width = options.unitPrice !== undefined ? PICKER_WIDTH : PICKER_NARROW_WIDTH;
    const g = scene.add.graphics();
    drawFrame(g, 0, 0, width, HEIGHT);
    this.count = addText(scene, 10, 5, '');
    this.total = addText(scene, width - 8, 5, '').setOrigin(1, 0);
    const arrows = [addPointer(scene, 40, 4, 'up'), addPointer(scene, 40, 12, 'down')];
    this.container = scene.add.container(options.x ?? 124, options.y ?? 90, [g, this.count, this.total, ...arrows]).setDepth(965);
    this.render();
  }

  pick(): Promise<number | null> {
    this.ui.push(this);
    return new Promise((resolve) => {
      this.resolve = resolve;
    });
  }

  handleInput(controls: Controls): void {
    const max = Math.max(1, this.options.max);
    if (controls.justPressed('up')) this.value = this.value >= max ? 1 : this.value + 1;
    else if (controls.justPressed('down')) this.value = this.value <= 1 ? max : this.value - 1;
    else if (controls.justPressed('right')) this.value = Math.min(max, this.value + 10);
    else if (controls.justPressed('left')) this.value = Math.max(1, this.value - 10);
    else if (controls.justPressed('a')) return this.finish(this.value);
    else if (controls.justPressed('b')) return this.finish(null);
    else return;
    this.render();
  }

  private render(): void {
    this.count.setText(`×${String(this.value).padStart(2, '0')}`);
    this.total.setText(this.options.unitPrice !== undefined ? (this.options.format ?? formatMoney)(this.options.unitPrice * this.value) : '');
  }

  private finish(value: number | null): void {
    sfx(value === null ? 'cancel' : 'confirm');
    this.ui.remove(this);
    this.container.destroy();
    const resolve = this.resolve;
    this.resolve = null;
    resolve?.(value);
  }
}
