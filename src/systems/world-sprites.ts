/**
 * Textures de la carte : planches des personnages et des objets (looks.ts), créatures posées sur la
 * carte (leur sprite réduit de moitié), bulles d'émotion et voiles (obscurité, blizzard).
 */
import Phaser from 'phaser';
import type { Dir } from '../core/world/geometry';
import { CREATURE_SPRITE_SIZE, ensureCreatureTexture } from './creature-sprites';
import { LOOK_FRAME, creatureOf, personFrame, propFrame, type Step } from './looks';

export const PEOPLE_TEXTURE = 'people';
export const PROPS_TEXTURE = 'props';

/** Texture et image d'une apparence. `animated` : elle marche et se tourne. */
export interface LookImage {
  key: string;
  frame: number | undefined;
  animated: boolean;
}

/** Charge les planches (écran de chargement). */
export function loadWorldSprites(scene: Phaser.Scene): void {
  const size = { frameWidth: LOOK_FRAME, frameHeight: LOOK_FRAME };
  scene.load.spritesheet(PEOPLE_TEXTURE, 'sprites/people.png', size);
  scene.load.spritesheet(PROPS_TEXTURE, 'sprites/props.png', size);
}

/** Image d'une apparence ; une apparence inconnue prend celle d'un habitant. */
export function lookImage(scene: Phaser.Scene, look: string, dir: Dir, step: Step = 0): LookImage {
  const creature = creatureOf(look);
  if (creature !== null) return { key: ensureMapCreature(scene, creature), frame: undefined, animated: false };
  const prop = propFrame(look);
  if (prop !== null) return { key: PROPS_TEXTURE, frame: prop, animated: false };
  return { key: PEOPLE_TEXTURE, frame: personFrame(look, dir, step) ?? personFrame('man', dir, step) ?? 0, animated: true };
}

/** Taille d'une créature sur la carte : la moitié de son sprite. */
const MAP_CREATURE = CREATURE_SPRITE_SIZE / 2;

/**
 * Sprite d'une créature réduit de moitié : chaque pixel prend la couleur la plus fréquente de son carré
 * de 2 × 2 (à égalité, la plus sombre, pour garder le contour).
 */
function ensureMapCreature(scene: Phaser.Scene, species: number): string {
  const key = `map-creature-${species}`;
  if (scene.textures.exists(key)) return key;
  const frame = scene.textures.getFrame(ensureCreatureTexture(scene, species));
  const n = CREATURE_SPRITE_SIZE;
  const full = document.createElement('canvas');
  full.width = full.height = n;
  const from = full.getContext('2d', { willReadFrequently: true });
  const tex = scene.textures.createCanvas(key, MAP_CREATURE, MAP_CREATURE);
  if (!from || !tex) throw new Error(`Texture ${key} impossible à créer`);
  from.imageSmoothingEnabled = false;
  from.drawImage(frame.source.image as CanvasImageSource, frame.cutX, frame.cutY, frame.cutWidth, frame.cutHeight, 0, 0, n, n);
  const src = new Uint32Array(from.getImageData(0, 0, n, n).data.buffer);
  const ctx = tex.getContext();
  const out = ctx.createImageData(MAP_CREATURE, MAP_CREATURE);
  const dst = new Uint32Array(out.data.buffer);
  const light = (c: number) => (c & 0xff) + ((c >> 8) & 0xff) + ((c >> 16) & 0xff);
  for (let y = 0; y < MAP_CREATURE; y++) {
    for (let x = 0; x < MAP_CREATURE; x++) {
      const block = [0, 1, n, n + 1].map((d) => src[y * 2 * n + x * 2 + d]!);
      const solid = block.filter((c) => c >>> 24 > 127);
      if (solid.length < 2) continue;
      const count = (c: number) => solid.filter((o) => o === c).length;
      dst[y * MAP_CREATURE + x] = [...solid].sort((a, b) => count(b) - count(a) || light(a) - light(b))[0]!;
    }
  }
  ctx.putImageData(out, 0, 0);
  tex.refresh();
  return key;
}

const EMOTES = { '!': 'emote-exclaim', '?': 'emote-question', '…': 'emote-dots' } as const;

/** Bulle « ! », « ? » ou « … » au-dessus d'un personnage. */
export function addEmote(scene: Phaser.Scene, sprite: { x: number; y: number }, kind: keyof typeof EMOTES): Phaser.GameObjects.Image {
  return scene.add.image(sprite.x, sprite.y - 16, PROPS_TEXTURE, propFrame(EMOTES[kind]) ?? 0).setDepth(200);
}

/** Voile de l'obscurité : noir avec un trou circulaire au centre (Lueur l'élargit). */
export const ensureDarkTexture = (scene: Phaser.Scene): string => ensureHoleTexture(scene, 'world-dark', '8, 8, 16', 0.94, 14, 34);

/** Voile blanc du Mont Zénith : on n'y voit bien qu'à quelques pas. */
export const ensureBlizzardTexture = (scene: Phaser.Scene): string => ensureHoleTexture(scene, 'world-blizzard', '222, 230, 244', 0.93, 34, 92);

/** Grand voile percé d'un trou aux bords fondus, assez grand pour couvrir l'écran où que soit le joueur. */
function ensureHoleTexture(scene: Phaser.Scene, key: string, rgb: string, opacity: number, inner: number, outer: number): string {
  if (scene.textures.exists(key)) return key;
  const w = 480;
  const h = 320;
  const tex = scene.textures.createCanvas(key, w, h);
  if (!tex) throw new Error(`Voile ${key} impossible à créer`);
  const ctx = tex.getContext();
  const gradient = ctx.createRadialGradient(w / 2, h / 2, inner, w / 2, h / 2, outer);
  gradient.addColorStop(0, `rgba(${rgb}, 0)`);
  gradient.addColorStop(1, `rgba(${rgb}, ${opacity})`);
  ctx.fillStyle = gradient;
  ctx.fillRect(0, 0, w, h);
  tex.refresh();
  return key;
}
