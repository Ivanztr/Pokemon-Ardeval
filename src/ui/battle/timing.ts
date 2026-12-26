/**
 * Horloge des animations de combat, de capture et d'évolution.
 * Vitesse (options) : `setAnimationRate` règle l'horloge des effets de l'écran ; tout ce module la suit.
 */
import type Phaser from 'phaser';
import { CANVAS_HEIGHT, VIEW_HEIGHT } from '../../config';

/** À appeler à l'ouverture d'un écran de combat, de capture ou d'évolution. */
export function setAnimationRate(scene: Phaser.Scene, rate: number): void {
  scene.tweens.timeScale = rate;
}

export function tween(scene: Phaser.Scene, config: Phaser.Types.Tweens.TweenBuilderConfig): Promise<void> {
  return new Promise((resolve) => {
    scene.tweens.add({ ...config, onComplete: () => resolve() });
  });
}

export function wait(scene: Phaser.Scene, ms: number): Promise<void> {
  return new Promise((resolve) => scene.time.delayedCall(ms / scene.tweens.timeScale, () => resolve()));
}

/** Appelle `draw` à chaque image, de 0 à 1 (toujours une fois à 0 et une fois à 1). */
export function animate(scene: Phaser.Scene, ms: number, draw: (t: number) => void): Promise<void> {
  return new Promise((resolve) => {
    draw(0);
    scene.tweens.addCounter({
      from: 0,
      to: 1,
      duration: ms,
      onUpdate: (t) => draw(t.getValue() ?? 1),
      onComplete: () => {
        draw(1);
        resolve();
      },
    });
  });
}

/** Défilement de repos d'un écran de combat : l'écran virtuel est centré par la caméra. */
const REST_SCROLL = (VIEW_HEIGHT - CANVAS_HEIGHT) / 2;

/** Tremblement de l'écran, d'un nombre entier de pixels. */
export function shakeScreen(scene: Phaser.Scene, strength: number, ms = 260): Promise<void> {
  const cam = scene.cameras.main;
  return animate(scene, ms, (t) => {
    const k = t < 1 ? Math.round(strength * (1 - t)) : 0;
    cam.scrollY = REST_SCROLL + (Math.floor(t * 9) % 2 ? k : -k);
  });
}
