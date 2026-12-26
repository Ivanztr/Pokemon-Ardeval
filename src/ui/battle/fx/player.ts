/** Joue les effets de combat : une fonction du temps, redessinée à chaque image puis effacée. */
import type Phaser from 'phaser';
import { VIEW_WIDTH } from '../../../config';
import { BACKDROP } from '../backdrop-layout';
import { animate } from '../timing';
import { FxStage, type FxPaint } from './paint';
import type { FxScene, FxScript } from './styles';

export class FxPlayer {
  private readonly scene: Phaser.Scene;

  constructor(scene: Phaser.Scene) {
    this.scene = scene;
  }

  /** Dessin libre pendant `ms` millisecondes. Chaque effet a sa feuille : deux peuvent se croiser. */
  async draw(ms: number, paint: (p: FxPaint, t: number) => void): Promise<void> {
    const stage = new FxStage(this.scene, VIEW_WIDTH, BACKDROP.height);
    await animate(this.scene, ms, (t) => {
      stage.clear();
      paint(stage, t);
    });
    stage.destroy();
  }

  /** Effet d'attaque ; `onHit` est appelé à l'instant du contact. `speed` : 2 = deux fois plus vite. */
  play(script: FxScript, where: FxScene, onHit?: () => void, speed = 1): Promise<void> {
    let struck = false;
    return this.draw(script.ms / speed, (p, t) => {
      script.draw(p, t, where);
      if (struck || t < script.hit) return;
      struck = true;
      onHit?.();
    });
  }
}
