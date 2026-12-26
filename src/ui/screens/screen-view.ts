/**
 * Base des écrans pleins du menu (Codex, résumé, profil, carte, options).
 * Ce sont des éléments d'interface, pas des scènes : ils s'ouvrent au-dessus de n'importe quel écran
 * (carte, combat, PC, labo) et prennent les boutons jusqu'à leur fermeture. Les messages et les
 * menus restent devant (profondeur 900 et plus).
 */
import Phaser from 'phaser';
import { PALETTE, VIEW_WIDTH } from '../../config';
import { sfx } from '../../systems/audio/player';
import type { Controls } from '../../systems/input';
import { drawFrame, drawHeader, drawPattern } from '../frame';
import { addText, type TextOptions, type PixelText } from '../text';
import type { UiStack, Widget } from '../widget';

export const SCREEN_DEPTH = 890;
export const HEADER_H = 15;

/** Sol sous le sprite d'un Pokémon : tache d'herbe en trois tons, centrée en `x`. */
export function drawGround(g: Phaser.GameObjects.Graphics, x: number, y: number, width: number): void {
  const half = Math.round(width / 2);
  for (let j = -6; j <= 6; j++) {
    const w = Math.round(half * Math.sqrt(1 - (j / 7) ** 2));
    g.fillStyle(j > 3 ? PALETTE.hpHigh : PALETTE.hpHighLight, 1).fillRect(x - w, y + j, w * 2, 1);
    if (j > -5 && j < 3) g.fillStyle(PALETTE.ground, 1).fillRect(x - w + 5, y + j, w * 2 - 10, 1);
  }
}

export abstract class ScreenView implements Widget {
  private readonly root: Phaser.GameObjects.Container;
  /** Contenu redessiné à chaque changement. */
  protected readonly page: Phaser.GameObjects.Container;
  private resolve: (() => void) | null = null;

  constructor(
    protected readonly scene: Phaser.Scene,
    private readonly ui: UiStack,
  ) {
    const bg = scene.add.graphics();
    drawPattern(bg);
    this.page = scene.add.container(0, 0);
    this.root = scene.add.container(0, 0, [bg, this.page]).setDepth(SCREEN_DEPTH);
  }

  /** Affiche l'écran et attend sa fermeture. */
  open(): Promise<void> {
    this.render();
    this.ui.push(this);
    return new Promise((resolve) => {
      this.resolve = resolve;
    });
  }

  abstract handleInput(controls: Controls): void;

  protected abstract render(): void;

  protected close(): void {
    sfx('cancel');
    this.ui.remove(this);
    this.stopTweens();
    this.root.destroy();
    const resolve = this.resolve;
    this.resolve = null;
    resolve?.();
  }

  // --- Dessin -----------------------------------------------------------------------------------

  /** Les clignotements sans fin s'arrêtent avec les objets qu'ils animent. */
  private stopTweens(): void {
    for (const child of this.page.list) this.scene.tweens.killTweensOf(child);
  }

  protected clear(): void {
    this.stopTweens();
    this.page.removeAll(true);
  }

  protected add<T extends Phaser.GameObjects.GameObject>(object: T): T {
    this.page.add(object);
    return object;
  }

  protected text(x: number, y: number, value: string, options: TextOptions = {}): PixelText {
    return this.add(addText(this.scene, x, y, value, options));
  }

  /** Texte aligné à droite. */
  protected textRight(x: number, y: number, value: string, options: TextOptions = {}): PixelText {
    return this.text(x, y, value, options).setOrigin(1, 0);
  }

  protected graphics(): Phaser.GameObjects.Graphics {
    return this.add(this.scene.add.graphics());
  }

  protected frame(x: number, y: number, w: number, h: number): Phaser.GameObjects.Graphics {
    const g = this.graphics();
    drawFrame(g, x, y, w, h);
    return g;
  }

  /** Bandeau du haut : titre à gauche, aide ou compteur à droite. */
  protected header(title: string, right = ''): void {
    drawHeader(this.graphics(), HEADER_H);
    this.text(6, 1, title, { color: PALETTE.textLight });
    if (right) this.textRight(VIEW_WIDTH - 5, 2, right, { font: 'small', color: PALETTE.textLight });
  }
}
