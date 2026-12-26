/** Calque Phaser qui affiche une ou plusieurs familles de particules, sur des pixels entiers. */
import type Phaser from 'phaser';
import { ParticleField, type Paint, type ParticleKind, type Region } from './particles';

export function graphicsPaint(g: Phaser.GameObjects.Graphics): Paint {
  return {
    rect(x, y, w, h, color, alpha = 1) {
      if (alpha <= 0 || w <= 0 || h <= 0) return;
      g.fillStyle(color, alpha).fillRect(Math.round(x), Math.round(y), Math.round(w), Math.round(h));
    },
  };
}

/** Rectangle de l'écran virtuel. */
export interface Area {
  x: number;
  y: number;
  width: number;
  height: number;
}

export class ParticleLayer {
  readonly graphics: Phaser.GameObjects.Graphics;
  /** Hors de ce rectangle, rien n'est dessiné (null : tout l'écran). */
  clip: Area | null = null;
  private readonly fields: ParticleField[];
  private readonly paint: Paint;

  constructor(scene: Phaser.Scene, kinds: readonly ParticleKind[], region: Region, depth: number) {
    this.graphics = scene.add.graphics().setDepth(depth);
    const paint = graphicsPaint(this.graphics);
    this.paint = {
      rect: (x, y, w, h, color, alpha) => {
        const c = this.clip;
        if (c && (x < c.x || y < c.y || x + w > c.x + c.width || y + h > c.y + c.height)) return;
        paint.rect(x, y, w, h, color, alpha);
      },
    };
    this.fields = kinds.map((kind) => new ParticleField(kind, region));
  }

  setStrength(value: number): void {
    for (const f of this.fields) f.strength = value;
  }

  shift(dx: number, dy: number): void {
    for (const f of this.fields) f.shift(dx, dy);
  }

  update(delta: number): void {
    this.graphics.clear();
    for (const f of this.fields) {
      f.update(delta);
      f.draw(this.paint);
    }
  }

  setVisible(visible: boolean): void {
    this.graphics.setVisible(visible);
  }

  destroy(): void {
    this.graphics.destroy();
  }
}
