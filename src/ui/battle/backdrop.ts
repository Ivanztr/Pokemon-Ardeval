/**
 * Décor des combats : l'image peinte pour le biome (scripts/lib/art/battle), posée plan par plan.
 * À l'ouverture, les plans glissent les uns devant les autres ; ensuite les nuages dérivent, l'air
 * s'anime (feuilles, braises, lucioles…) et la foudre tombe au loin sur le Pic Orageux.
 */
import Phaser from 'phaser';
import { VIEW_HEIGHT, VIEW_WIDTH } from '../../config';
import { BIOMES } from '../../data';
import { AMBIENCES, ambienceOf } from '../ambience/kinds';
import { ParticleLayer } from '../ambience/layer';
import { drawDialogFrame } from '../frame';
import { BACKDROP, planeRect, platformRect, type BackdropPlane, type PlatformSide } from './backdrop-layout';
import { ensureFxFrames } from './fx/paint';
import { FX_TEXTURE } from './fx/catalogue';
import { animate } from './timing';

const DEFAULT_BIOME = 'prairie';
/** Première ligne du sol dans les décors (HORIZON de scripts/lib/art/battle/recipes.ts). */
export const HORIZON_Y = 51;
/** Hauteur visible du décor : la boîte de messages commence dessous. */
export const FIELD_HEIGHT = BACKDROP.height;

const DEPTH: Record<BackdropPlane | 'bolt' | 'foe' | 'player' | 'air', number> = {
  sky: 0,
  clouds: 1,
  bolt: 2,
  far: 3,
  ground: 4,
  water: 4,
  foe: 5,
  player: 6,
  air: 120,
};
/** Glissement d'ouverture de chaque plan (px) : il ne dépasse pas la marge peinte. */
const SLIDE = { clouds: 4, far: 10, ground: 28, water: 28 } as const;
const PLATFORM_SLIDE = 150;
const ENTER_MS = 760;
/** Vitesse des nuages (px par seconde). */
const CLOUD_SPEED = 2.6;

export const backdropKey = (biome: string): string => `battle:${biome}`;

export function loadBackdrops(scene: Phaser.Scene): void {
  for (const biome of BIOMES) scene.load.image(backdropKey(biome.id), `sprites/battle/${biome.id}.png`);
}

export interface BackdropOptions {
  /** Combat en surf : l'eau remplace le sol. */
  water?: boolean;
  /** Socles à poser (les deux par défaut). */
  sides?: readonly PlatformSide[];
}

/** Image du décor d'un biome, découpée au premier usage. */
export function ensureBackdrop(scene: Phaser.Scene, biome: string): string {
  const key = backdropKey(BIOMES.some((b) => b.id === biome) ? biome : DEFAULT_BIOME);
  const texture = scene.textures.get(key);
  if (!texture.has('sky')) {
    for (const plane of BACKDROP.planes) {
      const r = planeRect(plane);
      texture.add(plane, 0, r.x, r.y, r.w, r.h);
    }
    for (const side of ['player', 'foe'] as const) {
      for (const water of [false, true]) {
        const r = platformRect(side, water);
        texture.add(platformFrame(side, water), 0, r.x, r.y, r.w, r.h);
      }
    }
  }
  return key;
}

const platformFrame = (side: PlatformSide, water: boolean): string => `${side}${water ? '-water' : ''}`;

export class Backdrop {
  private readonly planes: Partial<Record<keyof typeof SLIDE, Phaser.GameObjects.Image[]>> = {};
  private readonly platforms: Partial<Record<PlatformSide, Phaser.GameObjects.Image>> = {};
  private readonly air: ParticleLayer | null;
  private readonly storm: { flash: Phaser.GameObjects.Rectangle; bolts: Phaser.GameObjects.Image[]; next: number } | null;
  private drift = 0;
  /** Part du glissement d'ouverture qui reste à faire (1 → 0). */
  private rest = 0;

  constructor(
    private readonly scene: Phaser.Scene,
    biome: string,
    options: BackdropOptions = {},
  ) {
    const key = ensureBackdrop(scene, biome);
    const water = options.water ?? false;
    const put = (plane: BackdropPlane) => scene.add.image(-BACKDROP.margin, 0, key, plane).setOrigin(0, 0).setDepth(DEPTH[plane]);
    put('sky');
    // Deux copies bout à bout : la dérive des nuages ne laisse jamais de trou.
    this.planes.clouds = [put('clouds'), put('clouds')];
    this.planes.far = [put('far')];
    this.planes.ground = [put(water ? 'water' : 'ground')];
    for (const side of options.sides ?? (['foe', 'player'] as const)) {
      const { x, y } = BACKDROP.platforms[side];
      this.platforms[side] = scene.add.image(x, y, key, platformFrame(side, water)).setDepth(DEPTH[side]);
    }
    const ambience = ambienceOf(biome);
    this.air = ambience ? new ParticleLayer(scene, [AMBIENCES[ambience]], { width: VIEW_WIDTH, height: FIELD_HEIGHT, horizon: HORIZON_Y }, DEPTH.air) : null;
    this.storm = biome === 'storm' ? this.makeStorm() : null;
    // Boîte de messages vide : le bas de l'écran n'est jamais nu entre deux messages.
    drawDialogFrame(scene.add.graphics().setDepth(DEPTH.air), 1, FIELD_HEIGHT, VIEW_WIDTH - 2, VIEW_HEIGHT - FIELD_HEIGHT - 1);
    this.place();
  }

  /** Décalage du socle d'un camp, à ajouter à la créature qui arrive avec lui. */
  shift(side: PlatformSide): number {
    return Math.round((side === 'foe' ? -1 : 1) * PLATFORM_SLIDE * this.rest);
  }

  /** Glissement d'ouverture : les socles entrent chacun de leur côté. */
  enter(onMove?: () => void): Promise<void> {
    return animate(this.scene, ENTER_MS, (t) => {
      this.rest = (1 - t) ** 2;
      this.place();
      onMove?.();
    });
  }

  private place(): void {
    const { margin, width, platforms } = BACKDROP;
    for (const plane of ['far', 'ground'] as const) for (const image of this.planes[plane] ?? []) image.setX(Math.round(-margin + SLIDE[plane] * this.rest));
    const clouds = ((this.drift + SLIDE.clouds * this.rest) % width + width) % width;
    this.planes.clouds?.forEach((image, i) => image.setX(Math.round(-margin - clouds + i * width)));
    for (const side of ['foe', 'player'] as const) this.platforms[side]?.setX(platforms[side].x + this.shift(side));
  }

  update(delta: number): void {
    this.drift += (Math.min(delta, 100) / 1000) * CLOUD_SPEED;
    this.place();
    this.air?.update(delta);
    this.updateStorm(delta);
  }

  // --- Pic Orageux --------------------------------------------------------------------------------

  private makeStorm(): NonNullable<Backdrop['storm']> {
    ensureFxFrames(this.scene);
    const bolts = [0, 1].map((i) => this.scene.add.image(0, 12 + i * 24, FX_TEXTURE, 'bolt:0').setDepth(DEPTH.bolt).setVisible(false));
    const flash = this.scene.add.rectangle(VIEW_WIDTH / 2, HORIZON_Y / 2, VIEW_WIDTH, HORIZON_Y + 1, 0xd0f4f4, 0).setDepth(DEPTH.bolt);
    return { flash, bolts, next: 1800 };
  }

  private updateStorm(delta: number): void {
    const s = this.storm;
    if (!s) return;
    s.next -= delta;
    if (s.next <= -260) {
      s.next = Phaser.Math.Between(2400, 6000);
      s.flash.setAlpha(0);
      s.bolts.forEach((b) => b.setVisible(false));
      return;
    }
    if (s.next > 0) return;
    // Un quart de seconde : éclair, noir, second éclair plus faible.
    const age = -s.next;
    const lit = age < 90 || (age > 150 && age < 220);
    if (lit && !s.bolts[0]!.visible) {
      const x = Phaser.Math.Between(20, VIEW_WIDTH - 20);
      s.bolts.forEach((b) => b.setX(x).setFrame(`bolt:${Phaser.Math.Between(0, 2)}`));
    }
    s.bolts.forEach((b) => b.setVisible(lit));
    s.flash.setAlpha(1).setFillStyle(0xd0f4f4, lit ? (age < 90 ? 0.5 : 0.28) : 0);
  }
}
