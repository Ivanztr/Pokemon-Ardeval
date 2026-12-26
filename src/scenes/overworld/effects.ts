/**
 * Effets de biome dessinés par-dessus la carte (caméra d'interface) :
 * - météo de la carte : pluie (marais), tempête de sable (désert), neige et grêle (sommets), brouillard
 *   (Tour des Âmes), blizzard (Mont Zénith), obscurité (grottes, dissipée par Lueur), chaleur, aurores ;
 * - ambiance du biome : feuilles, pétales, lucioles, braises, éclats de prisme… (src/ui/ambience).
 * Les particules sont accrochées au monde : elles défilent avec la carte quand on marche.
 */
import Phaser from 'phaser';
import { VIEW_HEIGHT, VIEW_WIDTH } from '../../config';
import type { MapEffect } from '../../core/world/map-model';
import { ensureBlizzardTexture, ensureDarkTexture } from '../../systems/world-sprites';
import { AMBIENCES, ambienceOf, blizzard, fogBanks, hail, rain, sand } from '../../ui/ambience/kinds';
import { Daylight } from '../../ui/ambience/light';
import { ParticleLayer } from '../../ui/ambience/layer';
import type { ParticleKind } from '../../ui/ambience/particles';

const DEPTH = 500;
/** Rayon de l'obscurité agrandi par Lueur. */
const FLASH_SCALE = 2.8;
/** Durée d'installation et de départ d'un temps (ms). */
const RAMP_MS = 450;
const REGION = { width: VIEW_WIDTH, height: VIEW_HEIGHT, horizon: 0 } as const;

const FALLING: Partial<Record<MapEffect, ParticleKind>> = { rain, sand, snow: AMBIENCES.snow, hail, blizzard, fog: fogBanks };
const VEILS: Partial<Record<MapEffect, readonly [color: number, alpha: number]>> = {
  sand: [0xe0bc78, 0.24],
  fog: [0xe4eaee, 0.26],
  heat: [0xec7a30, 0.12],
  rain: [0x1c2c66, 0.24],
};
const AURORA = [0x6ab658, 0x4eb2e2, 0xae84de] as const;

export interface BiomeAir {
  biome: string;
  indoor: boolean;
  /** Taille de la carte (px) : dans une petite salle, rien ne flotte dans le noir qui l'entoure. */
  width: number;
  height: number;
}

/** Temps d'une carte : il s'installe, puis s'efface quand on en change. */
class Sky {
  private readonly particles: ParticleLayer | null;
  private readonly veil: Phaser.GameObjects.Graphics;
  private readonly dark: Phaser.GameObjects.Image | null;
  private readonly storm: Phaser.GameObjects.Image | null;
  private readonly light: Daylight | null;
  strength: number;
  leaving = false;

  constructor(
    scene: Phaser.Scene,
    private readonly effects: readonly MapEffect[],
    private readonly air: BiomeAir | null,
    instant: boolean,
  ) {
    this.strength = instant ? 1 : 0;
    const kinds = effects.flatMap((e) => FALLING[e] ?? []);
    // Sous la pluie ou dans la tempête, l'ambiance du biome se tait.
    const ambience = air && kinds.length === 0 ? ambienceOf(air.biome, air.indoor) : null;
    if (ambience) kinds.push(AMBIENCES[ambience]);
    // Nuages, rayons et pénombre : la lumière du biome, tant que le temps est calme.
    this.light = air && !air.indoor && kinds.every((k) => Object.values(AMBIENCES).includes(k as never)) && !effects.includes('dark') ? new Daylight(scene, air.biome, DEPTH - 2) : null;
    this.veil = scene.add.graphics().setDepth(DEPTH);
    this.particles = kinds.length > 0 ? new ParticleLayer(scene, kinds, REGION, DEPTH + 1) : null;
    const hole = (key: string, depth: number) => scene.add.image(VIEW_WIDTH / 2, VIEW_HEIGHT / 2, key).setDepth(depth);
    this.storm = effects.includes('blizzard') ? hole(ensureBlizzardTexture(scene), DEPTH) : null;
    this.dark = effects.includes('dark') ? hole(ensureDarkTexture(scene), DEPTH + 2) : null;
  }

  setLit(lit: boolean): void {
    this.dark?.setScale(lit ? FLASH_SCALE : 1);
  }

  update(delta: number, time: number, player: { x: number; y: number }, moved: { x: number; y: number }, camera: { x: number; y: number }): void {
    this.strength = Phaser.Math.Clamp(this.strength + ((this.leaving ? -1 : 1) * Math.min(delta, 100)) / RAMP_MS, 0, 1);
    const g = this.veil.clear();
    for (const effect of this.effects) {
      const veil = VEILS[effect];
      if (!veil) continue;
      const pulse = effect === 'heat' ? 0.6 + Math.sin(time / 400) * 0.4 : 1;
      g.fillStyle(veil[0], veil[1] * pulse * this.strength).fillRect(0, 0, VIEW_WIDTH, VIEW_HEIGHT);
    }
    if (this.effects.includes('aurora')) this.drawAurora(g, time);
    if (this.particles && this.air?.indoor && !this.leaving) this.particles.clip = { x: -camera.x, y: -camera.y, width: this.air.width, height: this.air.height };
    this.light?.update(delta, time, moved, this.strength);
    this.particles?.setStrength(this.strength);
    this.particles?.shift(moved.x, moved.y);
    this.particles?.update(delta);
    this.dark?.setPosition(player.x, player.y).setAlpha(this.strength);
    // Des bourrasques : la vue s'ouvre et se referme un peu.
    this.storm?.setPosition(player.x, player.y).setScale(1 + Math.sin(time / 1300) * 0.08).setAlpha(this.strength);
  }

  /** Rideaux de lumière qui ondulent en haut de l'écran, par colonnes de 3 pixels. */
  private drawAurora(g: Phaser.GameObjects.Graphics, time: number): void {
    AURORA.forEach((color, i) => {
      for (let x = 0; x < VIEW_WIDTH; x += 3) {
        const wave = Math.sin(x / 34 + time / (1500 + i * 400) + i * 2);
        const top = Math.round(4 + i * 9 + wave * 7);
        const fold = 0.6 + Math.sin(x / 11 + time / 700 + i) * 0.4;
        const height = Math.round(16 + fold * 12);
        const alpha = (0.1 + fold * 0.12) * this.strength;
        g.fillStyle(color, alpha).fillRect(x, top, 3, height);
        g.fillStyle(color, alpha * 0.9).fillRect(x, top + height - 6, 3, 6);
      }
    });
  }

  destroy(): void {
    this.particles?.destroy();
    this.veil.destroy();
    this.light?.destroy();
    this.dark?.destroy();
    this.storm?.destroy();
  }
}

export class BiomeEffects {
  private skies: Sky[] = [];
  private effects: readonly MapEffect[] = [];
  private time = 0;
  private lit = false;
  private camera: { x: number; y: number } | null = null;

  constructor(private readonly scene: Phaser.Scene) {}

  /** `air` : ambiance du biome (null : air immobile). `instant` : pas d'installation progressive. */
  setup(effects: readonly MapEffect[], lit: boolean, air: BiomeAir | null = null, instant = false): void {
    for (const sky of this.skies) sky.leaving = true;
    if (instant) this.clear();
    this.effects = [...effects];
    this.skies.push(new Sky(this.scene, this.effects, air, instant));
    this.setLit(lit);
  }

  /** Lueur : l'obscurité recule autour du joueur. */
  setLit(lit: boolean): void {
    this.lit = lit;
    this.skies[this.skies.length - 1]?.setLit(lit);
  }

  get isDark(): boolean {
    return this.effects.includes('dark') && !this.lit;
  }

  /** `player` : position du joueur sur l'écran virtuel ; `camera` : coin de l'écran dans le monde. */
  update(delta: number, player: { x: number; y: number }, camera: { x: number; y: number }): void {
    this.time += delta;
    const last = this.camera ?? camera;
    // Un grand saut est un changement de carte, pas une marche.
    const jumped = Math.abs(camera.x - last.x) > 40 || Math.abs(camera.y - last.y) > 40;
    const moved = jumped ? { x: 0, y: 0 } : { x: camera.x - last.x, y: camera.y - last.y };
    this.camera = { x: camera.x, y: camera.y };
    for (const sky of this.skies) sky.update(delta, this.time, player, moved, camera);
    for (const sky of this.skies) if (sky.leaving && sky.strength <= 0) sky.destroy();
    this.skies = this.skies.filter((s) => !s.leaving || s.strength > 0);
  }

  clear(): void {
    for (const sky of this.skies) sky.destroy();
    this.skies = [];
    this.effects = [];
  }
}
