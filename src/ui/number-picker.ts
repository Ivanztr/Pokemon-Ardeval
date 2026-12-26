/**
 * Choix d'un nombre : Gauche/Droite = ± pas, Haut/Bas = ± 10 pas, A valide, B annule.
 */
import Phaser from 'phaser';
import { PALETTE } from '../config';
import { sfx } from '../systems/audio/player';
import type { Controls } from '../systems/input';
import { drawFrame } from './frame';
import { addSprite } from './sprites';
import { addText, type PixelText } from './text';
import type { UiStack, Widget } from './widget';

export interface NumberPickerOptions {
  label: string;
  min: number;
  max: number;
  initial: number;
  step?: number;
  x?: number;
  y?: number;
  width?: number;
}

export class NumberPicker implements Widget {
  private readonly container: Phaser.GameObjects.Container;
  private readonly valueText: PixelText;
  private value: number;
  private readonly step: number;
  private resolve: ((value: number | null) => void) | null = null;

  constructor(
    scene: Phaser.Scene,
    private readonly ui: UiStack,
    private readonly options: NumberPickerOptions,
  ) {
    const width = options.width ?? 120;
    this.step = options.step ?? 1;
    this.value = this.clamp(options.initial);
    const g = scene.add.graphics();
    drawFrame(g, 0, 0, width, 44);
    const label = addText(scene, 8, 5, options.label);
    this.valueText = addText(scene, width / 2, 18, '', { color: PALETTE.accentDark });
    this.valueText.setOrigin(0.5, 0);
    const hint = addText(scene, 8, 32, `←→ ±${this.step}  ↑↓ ±${this.step * 10}`, { font: 'small', color: PALETTE.textMuted });
    this.container = scene.add.container(options.x ?? 60, options.y ?? 50, [
      g,
      label,
      this.valueText,
      hint,
      addSprite(scene, width / 2 - 26, 21, 'left'),
      addSprite(scene, width / 2 + 21, 21, 'right'),
    ]);
    this.container.setDepth(960);
    this.render();
  }

  pick(): Promise<number | null> {
    this.ui.push(this);
    return new Promise((resolve) => {
      this.resolve = resolve;
    });
  }

  handleInput(controls: Controls): void {
    if (controls.justPressed('right')) this.change(this.step);
    else if (controls.justPressed('left')) this.change(-this.step);
    else if (controls.justPressed('up')) this.change(this.step * 10);
    else if (controls.justPressed('down')) this.change(-this.step * 10);
    else if (controls.justPressed('a')) this.finish(this.value);
    else if (controls.justPressed('b')) this.finish(null);
  }

  private change(delta: number): void {
    this.value = this.clamp(this.value + delta);
    this.render();
  }

  private clamp(v: number): number {
    return Math.max(this.options.min, Math.min(this.options.max, v));
  }

  private render(): void {
    this.valueText.setText(`${this.value}`);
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
