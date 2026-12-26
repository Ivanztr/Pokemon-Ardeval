/**
 * Petits effets au sol de la carte : poussière des pas, traces dans la neige et le sable, herbes qui
 * s'écartent, éclaboussures du marais, sillage du surf, nuage d'un atterrissage.
 * Ils sont dessinés dans le monde (coordonnées en pixels de carte), sous ou devant les personnages.
 */
import type Phaser from 'phaser';
import { TILE_SIZE } from '../../config';
import { BIOMES } from '../../data';
import type { Dir, Point } from '../../core/world/geometry';
import { DELTA } from '../../core/world/geometry';
import { behaviorAt, tileDefAt, type WorldMapData } from '../../core/world/map-model';
import { graphicsPaint } from '../../ui/ambience/layer';
import type { Paint } from '../../ui/ambience/particles';
import { noise, ring } from '../../ui/battle/fx/shapes';

/** Sous les personnages (10 et plus) ; devant eux, mais sous les cimes (150). */
const DEPTH = { low: 3, high: 149 } as const;
/** Au-delà, les plus anciens effets disparaissent. */
const LIMIT = 90;
const FOAM = [0xd0f4f4, 0x8cdaec] as const;
const FAST_MS = 140;

interface Effect {
  layer: 'low' | 'high';
  age: number;
  life: number;
  draw(p: Paint, t: number): void;
}

interface Tones {
  grass: number[];
  dust: number[];
  print: number;
  soft: boolean;
}

const hex = (color: string) => Number.parseInt(color.slice(1), 16);

export interface StepInfo {
  from: Point;
  to: Point;
  dir: Dir;
  ms: number;
  jump: boolean;
  /** Personnage (faux : rocher poussé). */
  walker: boolean;
  surfing: boolean;
  /** Pied posé : 0 gauche, 1 droit. */
  foot: 0 | 1;
}

export class GroundFx {
  private readonly graphics: Record<Effect['layer'], Phaser.GameObjects.Graphics>;
  private effects: Effect[] = [];
  private map: WorldMapData | null = null;
  private tones: Tones = { grass: [], dust: [], print: 0, soft: false };
  private serial = 0;
  private floatFor = 0;

  constructor(scene: Phaser.Scene, register: <T extends Phaser.GameObjects.GameObject>(object: T) => T) {
    this.graphics = {
      low: register(scene.add.graphics().setDepth(DEPTH.low)),
      high: register(scene.add.graphics().setDepth(DEPTH.high)),
    };
  }

  enter(map: WorldMapData): void {
    this.effects = [];
    this.map = map;
    const biome = BIOMES.find((b) => b.id === map.biome) ?? BIOMES[0]!;
    this.tones = { grass: biome.grass.map(hex), dust: biome.dust.map(hex), print: hex(biome.print), soft: biome.soft };
  }

  private add(layer: Effect['layer'], life: number, draw: Effect['draw']): void {
    this.effects.push({ layer, life, age: 0, draw });
    if (this.effects.length > LIMIT) this.effects.shift();
  }

  update(delta: number): void {
    const { low, high } = this.graphics;
    low.clear();
    high.clear();
    if (this.effects.length === 0) return;
    const paint = { low: graphicsPaint(low), high: graphicsPaint(high) };
    for (const e of this.effects) {
      e.age += delta;
      if (e.age < e.life) e.draw(paint[e.layer], e.age / e.life);
    }
    this.effects = this.effects.filter((e) => e.age < e.life);
  }

  // --- Pas ----------------------------------------------------------------------------------------

  /** Au départ d'un pas : poussière et traces sur la case quittée. */
  leave(step: StepInfo): void {
    const { from, dir } = step;
    if (step.surfing) {
      this.wake(from, dir);
      return;
    }
    const ground = this.kindAt(from);
    if (ground === 'swamp') return;
    if (!step.walker) {
      this.dust(from, dir, 5);
      return;
    }
    if (step.jump) {
      this.dust(from, dir, 2);
      return;
    }
    const soft = ground === 'sand' || (ground === 'ground' && this.tones.soft);
    if (soft) this.print(from, dir, step.foot);
    // Courir ou pédaler soulève la poussière ; dans l'herbe haute, ce sont les brins qui volent.
    if (step.ms <= FAST_MS && !ground.startsWith('floor') && ground !== 'tallGrass' && ground !== 'carpet' && ground !== 'ice') this.dust(from, dir, 3);
  }

  /** À mi-pas : ce que soulève la case d'arrivée. */
  arrive(step: StepInfo): void {
    if (step.surfing) return;
    const kind = this.kindAt(step.to);
    if (kind === 'tallGrass') this.rustle(step.to, step.dir);
    else if (kind === 'swamp') this.splash(step.to);
  }

  /** Atterrissage d'un saut. */
  land(at: Point): void {
    const { x, y } = feet(at);
    const seed = this.serial++;
    const [dark, light] = this.tones.dust;
    this.add('high', 380, (p, t) => {
      for (let i = 0; i < 8; i++) {
        const side = i % 2 ? 1 : -1;
        const r = (4 + noise(i, seed) * 9) * (1 - (1 - t) ** 2);
        puff(p, x + side * r, y - 1 - noise(i, seed + 1) * 3 - t * 2, 1 + (i % 3), i % 3 ? light! : dark!, 1 - t);
      }
    });
  }

  isWater(at: Point): boolean {
    return this.map !== null && behaviorAt(this.map, at.x, at.y) === 'water';
  }

  private kindAt(at: Point): string {
    return (this.map && tileDefAt(this.map, at.x, at.y)?.kind) ?? '';
  }

  private dust(at: Point, dir: Dir, n: number): void {
    const { x, y } = feet(at);
    const seed = this.serial++;
    const { dx, dy } = DELTA[dir];
    const [dark, light] = this.tones.dust;
    this.add('low', 420, (p, t) => {
      for (let i = 0; i < n + 1; i++) {
        const spread = (noise(i, seed) - 0.5) * 8;
        const back = t * (4 + noise(i, seed + 1) * 4);
        puff(p, x - dx * back + (dx ? 0 : spread), y - dy * back + (dy ? 0 : spread * 0.4) - t * 3, 1 + Math.round(t * 2), i % 3 === 2 ? dark! : light!, 0.95 * (1 - t * t));
      }
    });
  }

  private print(at: Point, dir: Dir, foot: 0 | 1): void {
    const { x, y } = feet(at);
    const across = DELTA[dir].dx !== 0;
    const side = foot ? 2 : -3;
    this.add('low', 4200, (p, t) => {
      const a = 0.9 * Math.min(1, (1 - t) * 2);
      if (across) p.rect(x - 1, y + (foot ? 1 : -2), 3, 2, this.tones.print, a);
      else p.rect(x + side, y - 2, 2, 3, this.tones.print, a);
    });
  }

  /** L'herbe s'ouvre au passage : brins couchés de chaque côté, bouts arrachés. */
  private rustle(at: Point, dir: Dir): void {
    const x = at.x * TILE_SIZE + 8;
    const base = at.y * TILE_SIZE + 15;
    const seed = this.serial++;
    const g = this.tones.grass;
    const push = DELTA[dir].dx;
    this.add('high', 420, (p, t) => {
      const lean = Math.sin(Math.PI * Math.min(1, t * 1.3)) * 4;
      for (let i = 0; i < 8; i++) {
        const side = i < 4 ? -1 : 1;
        const foot = side * (2 + (i % 4) * 1.6);
        const h = 5 + (i % 3);
        for (let j = 0; j < h; j++) p.rect(x + foot + side * lean * (j / h) + push * t * 2 * (j / h), base - j, 1, 1, g[Math.min(3, 1 + Math.floor((j / h) * 3))]!, Math.min(1, (1 - t) * 3));
      }
      for (let i = 0; i < 5; i++) {
        const a = -Math.PI * (0.2 + noise(i, seed) * 0.6);
        const r = 7 + noise(i, seed + 1) * 9;
        p.rect(x + Math.cos(a) * r * t * 1.3, base - 5 + Math.sin(a) * r * t * 1.6 + t * t * 14, i % 2 ? 2 : 1, 1, g[2 + (i % 2)]!, 1 - t * t);
      }
    });
  }

  private splash(at: Point): void {
    const { x, y } = feet(at);
    const seed = this.serial++;
    this.add('low', 620, (p, t) => ring(p, x, y, 3 + t * 8, 1 + t * 3, FOAM[1], 1 - t));
    this.add('high', 340, (p, t) => {
      for (let i = 0; i < 6; i++) {
        const side = i % 2 ? 1 : -1;
        p.rect(x + side * (2 + noise(i, seed) * 7 * t), y - Math.sin(t * Math.PI) * (4 + noise(i, seed + 1) * 5), 1, 1 + (i % 2), FOAM[i % 2]!, 1 - t);
      }
    });
  }

  private wake(at: Point, dir: Dir): void {
    const { x, y } = feet(at);
    const { dx, dy } = DELTA[dir];
    this.add('low', 760, (p, t) => {
      for (let i = 0; i < 5; i++) {
        const out = 3 + i + t * 6;
        const back = -4 - i * 2.4;
        for (const side of [-1, 1]) p.rect(x + dx * back + (dx ? 0 : side * out), y - 2 + dy * back + (dy ? 0 : side * out * 0.6), dx ? 2 : 1, 1, FOAM[i % 2]!, (1 - t) * 0.9);
      }
    });
  }

  /** Surf à l'arrêt : des ronds s'élargissent autour de la monture. */
  float(delta: number, at: Point): void {
    this.floatFor -= delta;
    if (this.floatFor > 0) return;
    this.floatFor = 1100;
    const { x, y } = feet(at);
    this.add('low', 1500, (p, t) => ring(p, x, y - 1, 9 + t * 9, 3 + t * 4, FOAM[1], 0.8 * (1 - t)));
  }

  /** Porte qui s'ouvre sur l'intérieur éclairé ; renvoie de quoi la refermer. */
  openDoor(scene: Phaser.Scene, register: <T extends Phaser.GameObjects.GameObject>(object: T) => T, at: Point, ms: number): { done: Promise<void>; close: () => void } {
    const g = register(scene.add.graphics().setDepth(2));
    const x = at.x * TILE_SIZE + 8;
    const y = at.y * TILE_SIZE;
    const done = new Promise<void>((resolve) => {
      scene.tweens.addCounter({
        from: 0,
        to: 5,
        duration: ms,
        onUpdate: (tween) => {
          const w = Math.round(tween.getValue() ?? 5);
          g.clear();
          g.fillStyle(0x1a1628, 1).fillRect(x - w, y + 3, w * 2, 13);
          // Lumière de la pièce sur le seuil.
          g.fillStyle(0x5e363a, 1).fillRect(x - w, y + 9, w * 2, 7);
          g.fillStyle(0xc0925a, 1).fillRect(x - w, y + 13, w * 2, 3);
          g.fillStyle(0xf4dca2, 1).fillRect(x - w, y + 15, w * 2, 1);
        },
        onComplete: () => resolve(),
      });
    });
    return { done, close: () => g.destroy() };
  }
}

/** Pieds d'un personnage debout sur une case. */
const feet = (at: Point): Point => ({ x: at.x * TILE_SIZE + 8, y: at.y * TILE_SIZE + 13 });

/** Petit nuage rond de rayon `r`. */
function puff(p: Paint, x: number, y: number, r: number, color: number, alpha: number): void {
  if (r <= 1) return p.rect(x, y, 2, 1, color, alpha);
  p.rect(x - r, y - r + 1, r * 2, r * 2 - 2, color, alpha);
  p.rect(x - r + 1, y - r, r * 2 - 2, r * 2, color, alpha);
}
