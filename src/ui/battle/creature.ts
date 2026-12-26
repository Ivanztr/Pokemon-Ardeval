/**
 * Une créature sur le terrain : son image, son ombre sur le socle, et ses mouvements
 * (arrivée, élan, coup reçu, retrait, K.O.).
 */
import type Phaser from 'phaser';
import { CREATURE_SPRITE_SIZE } from '../../systems/creature-sprites';
import { sfx } from '../../systems/audio/player';
import { FxPlayer } from './fx/player';
import { dustOut, type Spot } from './fx/shapes';
import { drawBurst } from './fx/reactions';
import { animate, tween, wait } from './timing';

export interface CreatureSpot {
  x: number;
  y: number;
  /** Au quart près : chaque pixel du dessin couvre un nombre entier de pixels d'écran. */
  scale: number;
  /** Ligne du sol sous la créature. */
  ground: number;
}

/** Emplacements des deux camps, au milieu des socles du décor. */
export const CREATURE_SPOTS = {
  foe: { x: 180, y: 34, scale: 1, ground: 65 },
  // De dos, les Pokémon sont dessinés jusqu'à la taille : le bas de l'image touche la boîte de dialogue.
  player: { x: 62, y: 85, scale: 1, ground: 114 },
} as const satisfies Record<'foe' | 'player', CreatureSpot>;

const SHADOW = 0x1a1628;
const DEPTH = { shadow: 299, foe: 300, player: 301 } as const;
const HALF = CREATURE_SPRITE_SIZE / 2;

export class FieldCreature {
  readonly sprite: Phaser.GameObjects.Image;
  private readonly shadow: Phaser.GameObjects.Graphics;
  readonly fx: FxPlayer;

  constructor(
    private readonly scene: Phaser.Scene,
    readonly side: 'foe' | 'player',
    texture: string,
    readonly spot: CreatureSpot = CREATURE_SPOTS[side],
  ) {
    this.shadow = scene.add.graphics().setDepth(DEPTH.shadow);
    this.sprite = scene.add.image(spot.x, spot.y, texture).setScale(spot.scale).setVisible(false).setDepth(DEPTH[side]);
    this.fx = new FxPlayer(scene);
  }

  /** Centre de la créature, pour les effets. */
  get center(): Spot {
    return { x: this.spot.x, y: this.spot.y + (this.side === 'player' ? 6 : 8) };
  }

  get feet(): Spot {
    return { x: this.spot.x, y: this.spot.ground };
  }

  /** L'ombre suit la créature, à plat sur le socle. À appeler à chaque image. */
  update(): void {
    const g = this.shadow.clear();
    const s = this.sprite;
    if (!s.visible) return;
    const size = Math.min(1, s.scaleX / this.spot.scale) * Math.max(0, 1 - Math.max(0, s.y - this.spot.y) / 30);
    const rx = Math.round(22 * this.spot.scale * size);
    const ry = Math.round(3 * this.spot.scale * size);
    if (rx < 2) return;
    g.fillStyle(SHADOW, 0.32);
    for (let j = -ry; j <= ry; j++) {
      const w = Math.round(rx * Math.sqrt(1 - (j / (ry + 0.6)) ** 2));
      g.fillRect(Math.round(s.x) - w, this.spot.ground + j, w * 2, 1);
    }
  }

  /** Remet la créature à sa place, entière et sans teinte. */
  reset(): void {
    this.sprite.setCrop();
    this.sprite.setPosition(this.spot.x, this.spot.y).setScale(this.spot.scale).setAlpha(1).clearTint();
  }

  /** Grandit depuis le sol en silhouette blanche, puis prend ses couleurs (sortie de Sphère, évasion). */
  async materialize(): Promise<void> {
    const s = this.sprite;
    this.reset();
    s.setVisible(true).setTintFill(0xfcfcf4);
    const { y, scale, ground } = this.spot;
    void this.fx.draw(420, (p, t) => drawBurst(p, t, this.center, 0xfce87c, 38));
    await animate(this.scene, 240, (t) => {
      const k = scale * Math.max(0.08, 1 - (1 - t) ** 3);
      s.setScale(k).setY(ground - 1 - (ground - 1 - y) * (k / scale));
    });
    this.reset();
    await this.settle();
  }

  /** De la silhouette aux couleurs, en trois temps. */
  async settle(from = 0xfcfcf4): Promise<void> {
    this.sprite.setTintFill(from);
    await wait(this.scene, 90);
    this.sprite.clearTint();
  }

  /** Petit bond qui accompagne le cri. */
  hop(): Promise<void> {
    const { y } = this.spot;
    return animate(this.scene, 300, (t) => this.sprite.setY(Math.round(y - Math.abs(Math.sin(t * Math.PI * 2)) * 4)));
  }

  /** Élan vers l'adversaire (attaque physique) : recul, bond, retour. */
  async lunge(): Promise<void> {
    const { x, y } = this.spot;
    const dir = this.side === 'player' ? 1 : -1;
    await animate(this.scene, 90, (t) => this.sprite.setPosition(Math.round(x - dir * 5 * t), y));
    await animate(this.scene, 90, (t) => this.sprite.setPosition(Math.round(x + dir * (-5 + 21 * t)), Math.round(y - dir * 6 * t)));
    void animate(this.scene, 160, (t) => this.sprite.setPosition(Math.round(x + dir * 16 * (1 - t)), Math.round(y - dir * 6 * (1 - t))));
  }

  /** La créature se concentre (attaque à distance) : elle vibre sur place. */
  async brace(ms: number): Promise<void> {
    const { x } = this.spot;
    await animate(this.scene, ms, (t) => this.sprite.setX(t < 1 ? x + (Math.floor(t * 14) % 2) : x));
  }

  /** Coup reçu : éclair blanc, recul, clignotement. */
  async struck(): Promise<void> {
    const s = this.sprite;
    const { x } = this.spot;
    const back = this.side === 'player' ? -1 : 1;
    sfx('hit');
    s.setTintFill(0xfcfcf4);
    await animate(this.scene, 70, (t) => s.setX(Math.round(x + back * 5 * t)));
    s.clearTint();
    await animate(this.scene, 280, (t) => {
      s.setX(Math.round(x + back * 5 * (1 - t)));
      s.setAlpha(t < 1 && Math.floor(t * 6) % 2 === 0 ? 0.15 : 1);
    });
  }

  /** Rappel : la créature devient lumière, se tasse et file hors du terrain. */
  async withdraw(): Promise<void> {
    const s = this.sprite;
    if (!s.visible) return;
    s.setTintFill(0xfcfcf4);
    const { x, y, scale } = this.spot;
    const out = this.side === 'player' ? { x: -10, y: 78 } : { x: 250, y: 30 };
    await animate(this.scene, 200, (t) => s.setScale(Math.max(0.1, scale * (1 - t * 0.9))));
    s.setVisible(false);
    await this.fx.draw(180, (p, t) => {
      for (let i = 0; i < 6; i++) {
        const u = Math.max(0, t - i * 0.05);
        p.sprite('orb', i, x + (out.x - x) * u, y + (out.y - y) * u, { tint: i < 2 ? 0xfcfcf4 : 0x8cdaec, alpha: 1 - i * 0.16 });
      }
    });
    this.reset();
  }

  /** K.O. : la créature clignote, puis s'enfonce derrière le bord de son socle. */
  async faint(): Promise<void> {
    const s = this.sprite;
    const { y, scale } = this.spot;
    await animate(this.scene, 260, (t) => s.setAlpha(t < 1 && Math.floor(t * 6) % 2 ? 0.25 : 1));
    sfx('faint');
    void this.fx.draw(520, (p, t) => dustOut(p, t, this.feet, 0xe4eaee, 8, 34));
    await animate(this.scene, 400, (t) => {
      const sunk = Math.round(t * t * CREATURE_SPRITE_SIZE);
      s.setY(y + sunk * scale);
      s.setCrop(0, 0, CREATURE_SPRITE_SIZE, Math.max(0, CREATURE_SPRITE_SIZE - sunk));
    });
    s.setVisible(false);
    this.reset();
  }

  /** Fuite d'une créature sauvage : elle s'éloigne en bondissant. */
  flee(): Promise<void> {
    const { x, y } = this.spot;
    return tween(this.scene, { targets: this.sprite, x: x + 110, y: y - HALF / 3, duration: 380, ease: 'Quad.easeIn' });
  }
}
