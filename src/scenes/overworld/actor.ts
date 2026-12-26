/**
 * Personnage ou objet posé sur la grille (joueur, PNJ, dresseur, rocher, Sphère…).
 * Position en cases ; le sprite glisse d'une case à l'autre pendant un pas.
 */
import Phaser from 'phaser';
import { TILE_SIZE } from '../../config';
import { DELTA, type Dir, type Point } from '../../core/world/geometry';
import { LOOK_FRAME, propFrame, type Step } from '../../systems/looks';
import { PROPS_TEXTURE, lookImage } from '../../systems/world-sprites';
import type { WorldView } from './world-view';

/** Les images font 24 × 24 (32 × 32 pour un Pokémon), pieds en bas : la tête dépasse sur la case du dessus. */
const LIFT = 6;
/** Ombres : au-dessus du sol et des effets au sol, sous tous les personnages. */
const SHADOW_DEPTH = 4;
/** Apparences sans ombre : posées sur l'eau, ou qui ont déjà la leur dans leur dessin. */
const FLOATING = new Set(['player_surf']);
/** Nageurs : l'image descend de `SINK` pixels et s'arrête à la taille ; le reste est sous l'eau. */
const SINK = 2;
const WAIST = 18;
/** Ils montent et descendent d'un pixel avec les vagues. */
const BOB_MS = 620;

export class Actor {
  readonly sprite: Phaser.GameObjects.Sprite;
  /** Ombre : elle reste au sol pendant les sauts. */
  private readonly shadow: Phaser.GameObjects.Image;
  x: number;
  y: number;
  facing: Dir;
  moving = false;
  /** Case visée pendant un pas (null à l'arrêt). */
  destination: Point | null = null;
  private look: string;
  private animated = false;
  /** Prochain pied à avancer. */
  private foot: 1 | 2 = 1;
  /** Pas en cours, et de quoi l'écourter (carte quittée, personnage retiré). */
  private halt: (() => void) | null = null;
  /** Décalage vertical en cours (saut d'un rebord). */
  private hop = 0;
  /** Mouvement de l'eau autour d'un nageur : 0 haut, 1 bas. */
  private wave = 0;

  constructor(
    private readonly scene: Phaser.Scene,
    private readonly view: WorldView,
    look: string,
    x: number,
    y: number,
    facing: Dir = 'down',
  ) {
    this.x = x;
    this.y = y;
    this.facing = facing;
    this.look = look;
    this.shadow = view.add(scene.add.image(0, 0, PROPS_TEXTURE, propFrame('shadow') ?? 0).setDepth(SHADOW_DEPTH));
    this.sprite = view.add(scene.add.sprite(0, 0, '__DEFAULT'));
    this.applyLook(look);
    this.syncPixel();
  }

  get position(): Point {
    return { x: this.x, y: this.y };
  }

  setLook(look: string): void {
    if (look === this.look) return;
    this.look = look;
    this.applyLook(look);
    // Une monture qui apparaît sur l'eau change la pose.
    if (!this.moving) this.syncPixel();
  }

  private applyLook(look: string): void {
    const image = lookImage(this.scene, look, this.facing);
    this.animated = image.animated;
    this.sprite.setTexture(image.key, image.frame);
    // Toutes les tailles d'image ont les pieds à la même hauteur.
    this.sprite.setOrigin(0.5, 1 - LOOK_FRAME / 2 / this.sprite.height);
    this.showShadow();
  }

  private showShadow(): void {
    const cast = (this.animated || this.look.startsWith('creature:')) && !FLOATING.has(this.look);
    this.shadow.setVisible(cast && this.sprite.visible).setAlpha(this.sprite.alpha);
  }

  face(dir: Dir): void {
    this.facing = dir;
    this.frame(0);
  }

  private frame(step: Step): void {
    if (this.animated) this.sprite.setFrame(lookImage(this.scene, this.look, this.facing, step).frame ?? 0);
  }

  /** Personnage dans l'eau sans monture (dresseurs nageurs) ? */
  private swims(x: number, y: number): boolean {
    return this.animated && !FLOATING.has(this.look) && this.view.ground.isWater({ x: Math.round(x), y: Math.round(y) });
  }

  /** Fait flotter un nageur à l'arrêt ; en marche, chaque image du pas s'en charge. */
  bob(time: number): void {
    const wave = Math.floor(time / BOB_MS + (this.x + this.y) * 0.37) % 2;
    if (wave === this.wave) return;
    this.wave = wave;
    if (!this.moving && this.swims(this.x, this.y)) this.put(this.x, this.y);
  }

  /** Pose le sprite, sur un pixel entier du jeu. */
  private put(x: number, y: number): void {
    const px = Math.round(x * TILE_SIZE) + TILE_SIZE / 2;
    const py = Math.round(y * TILE_SIZE) + TILE_SIZE / 2 - LIFT;
    if (this.swims(x, y)) {
      this.sprite.setPosition(px, py + SINK + this.wave).setCrop(0, 0, LOOK_FRAME, WAIST - this.wave);
      this.shadow.setPosition(px, py).setFrame(propFrame(this.wave ? 'ripple_wide' : 'ripple') ?? 0);
      return;
    }
    if (this.sprite.isCropped) this.sprite.setCrop();
    this.sprite.setPosition(px, py - Math.round(this.hop));
    this.shadow.setPosition(px, py).setFrame(propFrame(this.hop > 5 ? 'shadow_small' : 'shadow') ?? 0);
  }

  place(x: number, y: number): void {
    this.x = x;
    this.y = y;
    this.syncPixel();
  }

  private syncPixel(): void {
    this.put(this.x, this.y);
    this.sprite.setDepth(10 + this.y * 2 + (this.animated ? 1 : 0));
  }

  /** Avance jusqu'à `to` (case voisine, ou deux cases pour un saut) en `ms` millisecondes. */
  walk(to: Point, ms: number, jump = false): Promise<void> {
    const from = { x: this.x, y: this.y };
    this.moving = true;
    this.destination = { x: to.x, y: to.y };
    const foot = this.foot;
    this.foot = foot === 1 ? 2 : 1;
    const ground = this.view.ground;
    const step = { from, to, dir: this.facing, ms, jump, walker: this.animated, surfing: FLOATING.has(this.look) || this.swims(from.x, from.y), foot: foot === 1 ? 0 : 1 } as const;
    let arrived = false;
    if (this.sprite.visible) ground.leave(step);
    return new Promise((resolve) => {
      const progress = { t: 0 };
      const tween = this.scene.tweens.add({
        targets: progress,
        t: 1,
        duration: ms,
        onUpdate: () => {
          const t = progress.t;
          const px = from.x + (to.x - from.x) * t;
          const py = from.y + (to.y - from.y) * t;
          if (!arrived && t >= (jump ? 1 : 0.45) && this.sprite.visible) {
            arrived = true;
            ground.arrive(step);
          }
          this.hop = jump ? Math.sin(Math.PI * t) * 10 : 0;
          this.put(px, py);
          this.sprite.setDepth(10 + Math.max(from.y, to.y) * 2 + 1);
          this.frame(t > 0.1 && t < 0.65 ? foot : 0);
        },
        onComplete: () => {
          this.halt = null;
          this.x = to.x;
          this.y = to.y;
          this.hop = 0;
          this.moving = false;
          this.destination = null;
          this.frame(0);
          this.syncPixel();
          if (jump) ground.land(to);
          resolve();
        },
      });
      this.halt = () => {
        tween.remove();
        this.halt = null;
        resolve();
      };
    });
  }

  /** Un pas dans la direction donnée (sans vérification). */
  stepTowards(dir: Dir, ms: number): Promise<void> {
    this.face(dir);
    return this.walk({ x: this.x + DELTA[dir].dx, y: this.y + DELTA[dir].dy }, ms);
  }

  setVisible(visible: boolean): void {
    this.sprite.setVisible(visible);
    this.showShadow();
  }

  /** Efface le personnage (il vient de passer une porte) sans changer sa visibilité dans le jeu. */
  setGone(gone: boolean): void {
    this.sprite.setAlpha(gone ? 0 : 1);
    this.showShadow();
  }

  /** Décale les images : la carte voisine glisse hors de l'écran avec ses habitants. */
  shift(dx: number, dy: number): void {
    this.halt?.();
    this.sprite.setPosition(this.sprite.x + dx, this.sprite.y + dy);
    this.shadow.setPosition(this.shadow.x + dx, this.shadow.y + dy);
  }

  destroy(): void {
    this.halt?.();
    this.shadow.destroy();
    this.sprite.destroy();
  }
}
