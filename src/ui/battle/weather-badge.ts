/** Rappel de la météo en cours : petite étiquette sous la fenêtre de l'adversaire. */
import type Phaser from 'phaser';
import { PALETTE } from '../../config';
import { WEATHER_NAMES } from '../../core/battle/weather';
import type { Weather } from '../../data/schema';
import { roundedBox } from '../frame';
import { addSprite } from '../sprites';
import { addText } from '../text';

export class WeatherBadge {
  private box: Phaser.GameObjects.Container | null = null;

  constructor(
    private readonly scene: Phaser.Scene,
    private readonly x: number,
    private readonly y: number,
  ) {}

  set(weather: Weather | null): void {
    this.box?.destroy();
    this.box = null;
    if (!weather) return;
    const label = addText(this.scene, 14, 2, WEATHER_NAMES[weather], { font: 'small', color: PALETTE.textLight });
    const g = this.scene.add.graphics();
    const w = label.width + 18;
    roundedBox(g, PALETTE.frameOuter, 0, 0, w, 13, 2);
    roundedBox(g, PALETTE.header, 1, 1, w - 2, 11, 1);
    this.box = this.scene.add.container(this.x, this.y, [g, addSprite(this.scene, 3, 2, weather), label]).setDepth(499);
  }
}
