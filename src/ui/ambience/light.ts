/**
 * Lumière d'un biome, posée par-dessus la carte :
 * - ombres de nuages qui dérivent, en plein air ;
 * - rayons obliques sous les arbres ;
 * - bords assombris (forêts, grottes, tours) pour que le regard aille au centre.
 * Tout est en gros pixels, avec un tramage aux bords, comme le reste du décor.
 */
import type Phaser from 'phaser';
import { VIEW_HEIGHT, VIEW_WIDTH } from '../../config';

export interface LightStyle {
  /** Force des ombres de nuages (0 à 1). */
  clouds?: number;
  /** Couleur et force des rayons. */
  rays?: readonly [color: string, alpha: number];
  /** Couleur et force des bords assombris. */
  edge?: readonly [color: string, alpha: number];
}

export const LIGHTS: Readonly<Record<string, LightStyle>> = {
  prairie: { clouds: 0.17 },
  hills: { clouds: 0.17 },
  beach: { clouds: 0.13 },
  sea: { clouds: 0.13 },
  lake: { clouds: 0.15, rays: ['#fcf2d0', 0.1] },
  flowers: { clouds: 0.13, rays: ['#fcf2d0', 0.1] },
  cliffs: { clouds: 0.18 },
  plateau: { clouds: 0.16 },
  clouds: { clouds: 0.1 },
  desert: { clouds: 0.1 },
  canyon: { clouds: 0.14 },
  tundra: { clouds: 0.14 },
  snow: { clouds: 0.1 },
  city: { clouds: 0.14 },
  forest: { rays: ['#d2ea90', 0.15], edge: ['#12303a', 0.5] },
  jungle: { rays: ['#fce87c', 0.13], edge: ['#12303a', 0.42] },
  conifer: { rays: ['#d0f4f4', 0.12], edge: ['#12303a', 0.4] },
  marsh: { edge: ['#12303a', 0.5] },
  volcano: { edge: ['#6c1c3c', 0.5] },
  ashcoast: { edge: ['#1a1628', 0.35] },
  storm: { edge: ['#1a1628', 0.5] },
  cave: { edge: ['#1a1628', 0.6] },
  ruins: { edge: ['#3a2032', 0.5] },
  crystal: { edge: ['#1a1628', 0.55] },
  forbidden: { edge: ['#1a1628', 0.6] },
  tower: { edge: ['#1a1628', 0.6] },
};

const BAYER = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5] as const;
const dither = (x: number, y: number): number => (BAYER[(y & 3) * 4 + (x & 3)]! + 0.5) / 16;
const CLOUD_SIZE = 256;
/** Dérive des nuages (px par ms). */
const DRIFT = { x: 0.007, y: 0.003 } as const;

/** Peint une texture pixel par pixel ; `alpha` rend une opacité de 0 à 1. */
function texture(scene: Phaser.Scene, key: string, w: number, h: number, color: string, alpha: (x: number, y: number) => number): string {
  if (scene.textures.exists(key)) return key;
  const tex = scene.textures.createCanvas(key, w, h);
  if (!tex) throw new Error(`Texture ${key} impossible à créer`);
  const ctx = tex.getContext();
  const image = ctx.createImageData(w, h);
  const rgb = Number.parseInt(color.slice(1), 16);
  for (let y = 0; y < h; y++) {
    for (let x = 0; x < w; x++) image.data.set([rgb >> 16, (rgb >> 8) & 255, rgb & 255, Math.round(alpha(x, y) * 255)], (y * w + x) * 4);
  }
  ctx.putImageData(image, 0, 0);
  tex.refresh();
  return key;
}

/** Nappes de nuages : une somme d'ondes qui se répète sans couture. */
function cloudAlpha(x: number, y: number): number {
  const a = (Math.PI * 2) / CLOUD_SIZE;
  const n =
    Math.sin(x * a + Math.sin(y * a * 2) * 1.3) +
    Math.sin(y * a * 2 + Math.sin(x * a) * 1.8 + 1) +
    Math.sin((x + y) * a * 3 + 2) * 0.35 +
    Math.sin((x * 5 - y * 4) * a) * 0.2;
  return n > 0.95 ? 1 : n > 0.7 ? ((n - 0.7) / 0.25 > dither(x, y) ? 1 : 0) : 0;
}

function edgeAlpha(x: number, y: number): number {
  const d = Math.hypot((x + 0.5 - VIEW_WIDTH / 2) / (VIEW_WIDTH / 2), (y + 0.5 - VIEW_HEIGHT / 2) / (VIEW_HEIGHT / 2));
  // Cinq paliers, tramés entre eux.
  const v = Math.max(0, Math.min(1, (d - 0.62) / 0.75)) * 5;
  return Math.min(5, Math.floor(v) + (v % 1 > dither(x, y) ? 1 : 0)) / 5;
}

function rayAlpha(x: number, y: number): number {
  const u = (x + y * 0.55) % 150;
  for (const [from, width, force] of [[14, 20, 1], [44, 7, 0.7], [92, 13, 0.85]] as const) {
    if (u >= from && u < from + width) return force * Math.max(0, 1 - y / (VIEW_HEIGHT * 0.95)) > dither(x, y) * 0.8 ? force : 0;
  }
  return 0;
}

export class Daylight {
  private readonly clouds: Phaser.GameObjects.TileSprite | null;
  private readonly rays: Phaser.GameObjects.Image | null;
  private readonly edge: Phaser.GameObjects.Image | null;
  private readonly style: LightStyle;
  private x = 0;
  private y = 0;

  constructor(scene: Phaser.Scene, biome: string, depth: number) {
    const style = LIGHTS[biome] ?? {};
    this.style = style;
    this.clouds = style.clouds
      ? scene.add.tileSprite(0, 0, VIEW_WIDTH, VIEW_HEIGHT, texture(scene, 'light-clouds', CLOUD_SIZE, CLOUD_SIZE, '#1c2c66', cloudAlpha)).setOrigin(0).setDepth(depth)
      : null;
    this.rays = style.rays
      ? scene.add.image(0, 0, texture(scene, `light-rays-${style.rays[0]}`, VIEW_WIDTH, VIEW_HEIGHT, style.rays[0], rayAlpha)).setOrigin(0).setDepth(depth)
      : null;
    this.edge = style.edge
      ? scene.add.image(0, 0, texture(scene, `light-edge-${style.edge[0]}`, VIEW_WIDTH, VIEW_HEIGHT, style.edge[0], edgeAlpha)).setOrigin(0).setDepth(depth + 1)
      : null;
  }

  /** `moved` : déplacement de la caméra depuis la dernière image (les nuages restent accrochés au sol). */
  update(delta: number, time: number, moved: { x: number; y: number }, strength: number): void {
    this.x += moved.x - DRIFT.x * delta;
    this.y += moved.y - DRIFT.y * delta;
    this.clouds?.setTilePosition(Math.round(this.x), Math.round(this.y)).setAlpha((this.style.clouds ?? 0) * strength);
    this.rays?.setAlpha((this.style.rays?.[1] ?? 0) * (0.8 + Math.sin(time / 1900) * 0.2) * strength);
    this.edge?.setAlpha((this.style.edge?.[1] ?? 0) * strength);
  }

  destroy(): void {
    this.clouds?.destroy();
    this.rays?.destroy();
    this.edge?.destroy();
  }
}
