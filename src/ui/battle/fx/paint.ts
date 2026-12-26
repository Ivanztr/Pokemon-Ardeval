/**
 * Pinceau des effets de combat. Un effet est une fonction du temps : à chaque image, on efface tout et
 * l'on redessine l'instant `t` (0 à 1). Rien ne reste à l'écran après, même si l'effet est interrompu.
 */
import Phaser from 'phaser';
import type { Paint } from '../../ambience/particles';
import { graphicsPaint } from '../../ambience/layer';
import { FX_NAMES, FX_SPRITES, FX_TEXTURE, fxCell, type FxName } from './catalogue';

export interface SpriteOptions {
  /** Couleur d'un dessin en gris. */
  tint?: number;
  alpha?: number;
  flipX?: boolean;
  flipY?: boolean;
  /** Quarts de tour. */
  turn?: number;
  /** Agrandissement entier. */
  scale?: 1 | 2;
}

export interface FxPaint extends Paint {
  /** Dessin de la planche, centré en (x, y). */
  sprite(name: FxName, frame: number, x: number, y: number, options?: SpriteOptions): void;
  /** Voile derrière les créatures. */
  back(color: number, alpha: number): void;
  /** Voile devant elles. */
  front(color: number, alpha: number): void;
}

export function loadFxSheet(scene: Phaser.Scene): void {
  scene.load.image(FX_TEXTURE, 'sprites/battle-fx.png');
}

/** Découpe la planche au premier usage. */
export function ensureFxFrames(scene: Phaser.Scene): void {
  const texture = scene.textures.get(FX_TEXTURE);
  if (texture.has(`${FX_NAMES[0]}:0`)) return;
  for (const name of FX_NAMES) {
    for (let f = 0; f < FX_SPRITES[name].frames; f++) {
      const c = fxCell(name, f);
      texture.add(`${name}:${f}`, 0, c.x, c.y, c.w, c.h);
    }
  }
}

/** Profondeurs : voile et traits de fond, créatures (300 et 301), effets, puis fenêtres (500). */
const DEPTH = { back: 290, rects: 420, sprites: 421, front: 480 } as const;

export class FxStage implements FxPaint {
  private readonly graphics: Phaser.GameObjects.Graphics;
  private readonly backdrop: Phaser.GameObjects.Graphics;
  private readonly flash: Phaser.GameObjects.Graphics;
  private readonly pool: Phaser.GameObjects.Image[] = [];
  private used = 0;
  readonly rect: Paint['rect'];

  constructor(
    private readonly scene: Phaser.Scene,
    private readonly width: number,
    private readonly height: number,
  ) {
    ensureFxFrames(scene);
    this.backdrop = scene.add.graphics().setDepth(DEPTH.back);
    this.graphics = scene.add.graphics().setDepth(DEPTH.rects);
    this.flash = scene.add.graphics().setDepth(DEPTH.front);
    this.rect = graphicsPaint(this.graphics).rect;
  }

  clear(): void {
    this.graphics.clear();
    this.backdrop.clear();
    this.flash.clear();
    for (let i = 0; i < this.used; i++) this.pool[i]!.setVisible(false);
    this.used = 0;
  }

  sprite(name: FxName, frame: number, x: number, y: number, o: SpriteOptions = {}): void {
    const alpha = o.alpha ?? 1;
    if (alpha <= 0) return;
    let image = this.pool[this.used];
    if (!image) {
      image = this.scene.add.image(0, 0, FX_TEXTURE).setDepth(DEPTH.sprites);
      this.pool.push(image);
    }
    this.used += 1;
    const frames = FX_SPRITES[name].frames;
    image.setFrame(`${name}:${((Math.floor(frame) % frames) + frames) % frames}`);
    // Un dessin de taille impaire est centré sur le milieu d'un pixel : la grille reste nette.
    const odd = (n: number) => (n % 2 ? 0.5 : 0);
    const turned = ((o.turn ?? 0) & 1) === 1;
    const { w, h } = FX_SPRITES[name];
    const scale = o.scale ?? 1;
    image
      .setPosition(Math.round(x) + (scale === 1 ? odd(turned ? h : w) : 0), Math.round(y) + (scale === 1 ? odd(turned ? w : h) : 0))
      .setAlpha(alpha)
      .setFlip(o.flipX ?? false, o.flipY ?? false)
      .setRotation(((o.turn ?? 0) % 4) * (Math.PI / 2))
      .setScale(scale)
      .setVisible(true);
    if (o.tint === undefined) image.clearTint();
    else image.setTint(o.tint);
  }

  back(color: number, alpha: number): void {
    if (alpha > 0) this.backdrop.fillStyle(color, alpha).fillRect(0, 0, this.width, this.height);
  }

  front(color: number, alpha: number): void {
    if (alpha > 0) this.flash.fillStyle(color, alpha).fillRect(0, 0, this.width, this.height);
  }

  destroy(): void {
    this.graphics.destroy();
    this.backdrop.destroy();
    this.flash.destroy();
    for (const image of this.pool) image.destroy();
  }
}
