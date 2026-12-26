/**
 * Base commune des écrans : caméra agrandie (écran virtuel de 240 × 160), contrôles
 * et pile d'interface. Chaque image, seul l'élément du dessus de la pile lit les boutons.
 */
import Phaser from 'phaser';
import { PALETTE, VIEW_HEIGHT, VIEW_WIDTH, ZOOM } from '../config';
import { Controls } from '../systems/input';
import { UiStack } from '../ui/widget';

export abstract class BaseScene extends Phaser.Scene {
  controls!: Controls;
  ui!: UiStack;

  /** À appeler au début de `create()`. */
  protected setupView(background: number = PALETTE.background): void {
    const camera = this.cameras.main;
    camera.setZoom(ZOOM);
    camera.centerOn(VIEW_WIDTH / 2, VIEW_HEIGHT / 2);
    camera.setBackgroundColor(background);
    this.controls = new Controls(this);
    this.ui = new UiStack();
  }

  override update(time: number, delta: number): void {
    if (!this.controls) return;
    this.controls.update(time);
    this.ui.top()?.handleInput(this.controls);
    this.tick(time, delta);
  }

  /** Mise à jour propre à l'écran (temps de jeu, animations…). */
  protected tick(_time: number, _delta: number): void {}
}
