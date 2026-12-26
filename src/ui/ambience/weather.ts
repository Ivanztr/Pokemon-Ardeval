/**
 * Météo visible : soleil (rais et poussière dorée), pluie (gouttes et éclaboussures), tempête de sable
 * (traits et nuages), grêle (grêlons qui rebondissent). Elle s'installe et s'en va peu à peu.
 */
import type Phaser from 'phaser';
import type { Weather } from '../../data/schema';
import { hail, rain, sand, sunMotes } from './kinds';
import { ParticleLayer } from './layer';
import type { Paint, ParticleKind, Region } from './particles';

const LOOK: Record<Weather, { kinds: readonly ParticleKind[]; veil: number; alpha: number }> = {
  sun: { kinds: [sunMotes], veil: 0xf8b242, alpha: 0.12 },
  rain: { kinds: [rain], veil: 0x1c2c66, alpha: 0.28 },
  sand: { kinds: [sand], veil: 0xe0bc78, alpha: 0.26 },
  hail: { kinds: [hail], veil: 0xccd8e0, alpha: 0.16 },
};
/** Durée d'installation (ms). */
const RAMP_MS = 700;

/** Rais de soleil obliques, qui respirent lentement. */
export function drawSunRays(paint: Paint, time: number, strength: number, height: number): void {
  for (const [i, [x, w]] of ([[196, 16], [226, 9], [254, 22], [292, 12]] as const).entries()) {
    const alpha = strength * (0.11 + Math.sin(time / (900 + i * 170) + i * 2) * 0.05);
    for (let y = 0; y < height; y += 2) {
      const fade = 1 - y / (height * 1.15);
      paint.rect(x - y * 0.75, y, w + y * 0.1, 2, 0xfcf2d0, alpha * fade);
    }
  }
}

interface Sky {
  weather: Weather;
  layer: ParticleLayer;
  veil: Phaser.GameObjects.Graphics;
  strength: number;
  leaving: boolean;
}

export class WeatherLayer {
  private skies: Sky[] = [];
  private time = 0;

  constructor(
    private readonly scene: Phaser.Scene,
    private readonly region: Region,
    private readonly depth: number,
  ) {}

  set(weather: Weather | null): void {
    for (const sky of this.skies) sky.leaving = sky.weather !== weather;
    if (!weather || this.skies.some((s) => s.weather === weather)) return;
    this.skies.push({
      weather,
      veil: this.scene.add.graphics().setDepth(this.depth),
      layer: new ParticleLayer(this.scene, LOOK[weather].kinds, this.region, this.depth + 1),
      strength: 0,
      leaving: false,
    });
  }

  update(delta: number): void {
    this.time += delta;
    for (const sky of this.skies) {
      const step = Math.min(delta, 100) / RAMP_MS;
      sky.strength = Math.max(0, Math.min(1, sky.strength + (sky.leaving ? -step : step)));
      sky.layer.setStrength(sky.strength);
      sky.layer.update(delta);
      const look = LOOK[sky.weather];
      const g = sky.veil.clear();
      g.fillStyle(look.veil, look.alpha * sky.strength).fillRect(0, 0, this.region.width, this.region.height);
      if (sky.weather === 'sun') {
        drawSunRays({ rect: (x, y, w, h, color, alpha = 1) => void g.fillStyle(color, alpha).fillRect(Math.round(x), y, Math.round(w), h) }, this.time, sky.strength, this.region.height);
      }
    }
    for (const sky of this.skies.filter((s) => s.leaving && s.strength <= 0)) {
      sky.layer.destroy();
      sky.veil.destroy();
    }
    this.skies = this.skies.filter((s) => !s.leaving || s.strength > 0);
  }
}
