/** Fenêtre d'information qui attend A ou B (gains de stats, résumés…). */
import Phaser from 'phaser';
import { PALETTE } from '../config';
import { sfx } from '../systems/audio/player';
import type { Controls } from '../systems/input';
import { drawFrame } from './frame';
import { LINE_HEIGHT, addText } from './text';
import type { UiStack, Widget } from './widget';

export interface InfoLine {
  /** Texte à gauche. */
  left: string;
  /** Texte aligné à droite (facultatif). */
  right?: string;
  color?: number;
}

export interface InfoPanelOptions {
  x: number;
  y: number;
  width: number;
  title?: string;
  lines: InfoLine[];
}

export class InfoPanel implements Widget {
  private readonly container: Phaser.GameObjects.Container;
  private resolve: (() => void) | null = null;

  constructor(
    scene: Phaser.Scene,
    private readonly ui: UiStack,
    options: InfoPanelOptions,
  ) {
    const top = options.title ? 18 : 5;
    const height = top + options.lines.length * LINE_HEIGHT + 4;
    const g = scene.add.graphics();
    drawFrame(g, 0, 0, options.width, height);
    const children: Phaser.GameObjects.GameObject[] = [g];
    if (options.title) {
      g.fillStyle(PALETTE.panelDark, 1).fillRect(5, 15, options.width - 10, 1);
      children.push(addText(scene, 7, 3, options.title, { color: PALETTE.textMuted }));
    }
    options.lines.forEach((line, i) => {
      const y = top + i * LINE_HEIGHT;
      children.push(addText(scene, 7, y, line.left, { color: line.color }));
      if (line.right !== undefined) {
        const right = addText(scene, options.width - 7, y, line.right, { color: line.color });
        right.setOrigin(1, 0);
        children.push(right);
      }
    });
    this.container = scene.add.container(options.x, options.y, children);
    this.container.setDepth(940);
  }

  /** Affiche la fenêtre et attend A ou B, puis la détruit. */
  wait(): Promise<void> {
    this.ui.push(this);
    return new Promise((resolve) => {
      this.resolve = resolve;
    });
  }

  handleInput(controls: Controls): void {
    if (!controls.justPressed('a') && !controls.justPressed('b')) return;
    sfx('cursor');
    this.ui.remove(this);
    this.container.destroy();
    const resolve = this.resolve;
    this.resolve = null;
    resolve?.();
  }
}
