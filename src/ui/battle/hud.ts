/**
 * Fenêtres d'état du combat : nom (losange si la créature est Éveillée), niveau, statut,
 * barre de PV animée et, pour le joueur, PV en chiffres et barre d'XP.
 * La part de PV perdue reste visible un instant avant de fondre ; une barre basse clignote.
 */
import Phaser from 'phaser';
import { PALETTE } from '../../config';
import type { BattlerView } from '../../core/battle/events';
import type { MajorStatus } from '../../data/schema';
import { sfx } from '../../systems/audio/player';
import { HP_LOW, XP_TONE, drawBar, drawHpBar } from '../bars';
import { drawFrame, roundedBox } from '../frame';
import { addSprite } from '../sprites';
import { addText, type PixelText } from '../text';
import { addStatusTag } from '../type-tag';

export interface HudLayout {
  x: number;
  y: number;
  width: number;
  /** Fenêtre du joueur : PV en chiffres et barre d'XP. */
  detailed: boolean;
}

const HP_BAR_WIDTH = 68;
const HP_BAR_HEIGHT = 6;
const HP_BAR_Y = 16;
const HP_LABEL_WIDTH = 13;
/** Durée de l'animation pour une barre entière. */
const FULL_BAR_MS = 700;
/** La part perdue attend, puis fond. */
const LOST_DELAY_MS = 260;
const LOST_FADE_MS = 380;
const FLASH_MS = 320;

export class SideHud {
  private readonly container: Phaser.GameObjects.Container;
  private readonly name: PixelText;
  /** Losange de l'Éveil : couleur prisme, rouge pour un Éveil Forcé. */
  private readonly mark: Phaser.GameObjects.Image;
  private readonly level: PixelText;
  private badge: Phaser.GameObjects.Container | null = null;
  private readonly bars: Phaser.GameObjects.Graphics;
  private readonly hpText: PixelText | null;
  private hp = 0;
  private maxHp = 1;
  private exp = 0;
  /** PV jusqu'où la barre montre la perte récente. */
  private trail = 0;
  private trailTween: Phaser.Tweens.Tween | null = null;
  private flash = false;
  readonly height: number;

  constructor(
    private readonly scene: Phaser.Scene,
    private readonly layout: HudLayout,
  ) {
    this.height = layout.detailed ? 39 : 28;
    const w = layout.width;
    const frame = scene.add.graphics();
    // Ombre de la fenêtre sur le décor.
    frame.fillStyle(PALETTE.dark, 0.25).fillRect(3, this.height, w - 4, 1).fillRect(w, 3, 1, this.height - 3);
    drawFrame(frame, 0, 0, w, this.height);
    // Étiquette « PV » accrochée à la barre.
    const barX = w - HP_BAR_WIDTH - 6;
    roundedBox(frame, PALETTE.frameOuter, barX - HP_LABEL_WIDTH + 1, HP_BAR_Y - 1, HP_LABEL_WIDTH, HP_BAR_HEIGHT + 2, 1);
    const hpLabel = addText(scene, barX - HP_LABEL_WIDTH + 3, HP_BAR_Y - 2, 'PV', { font: 'small', color: PALETTE.gold });
    this.name = addText(scene, 7, 3, '');
    this.mark = addSprite(scene, 7, 5, 'gem');
    this.level = addText(scene, w - 6, 4, '', { font: 'small' }).setOrigin(1, 0);
    this.bars = scene.add.graphics();
    this.hpText = layout.detailed ? addText(scene, w - 6, 23, '').setOrigin(1, 0) : null;
    const children: Phaser.GameObjects.GameObject[] = [frame, hpLabel, this.name, this.mark, this.level, this.bars];
    if (this.hpText) children.push(this.hpText);
    this.container = scene.add.container(layout.x, layout.y, children).setDepth(500).setVisible(false);
    scene.events.on(Phaser.Scenes.Events.UPDATE, this.onUpdate, this);
    scene.events.once(Phaser.Scenes.Events.SHUTDOWN, () => scene.events.off(Phaser.Scenes.Events.UPDATE, this.onUpdate, this));
  }

  setVisible(visible: boolean): void {
    this.container.setVisible(visible);
  }

  /** Affiche tout de suite l'état de la créature. */
  setView(view: BattlerView): void {
    this.name.setText(view.name);
    this.mark.setVisible(view.awakening !== null);
    this.mark.setX(this.name.x + this.name.width + 1);
    this.mark.setFrame(view.forced ? 'gemRed' : 'gem');
    this.level.setText(`N.${view.level}`);
    this.hp = view.hp;
    this.maxHp = Math.max(1, view.maxHp);
    this.exp = view.expFraction;
    this.dropTrail();
    this.setStatus(view.status, view.hp <= 0);
    this.redraw();
    this.container.setVisible(true);
  }

  setStatus(status: MajorStatus | null, fainted = false): void {
    this.badge?.destroy();
    this.badge = null;
    if (!status && !fainted) return;
    this.badge = addStatusTag(this.scene, 5, 15, fainted ? 'fainted' : status!);
    this.container.add(this.badge);
  }

  /** Fait glisser la barre de PV jusqu'à la nouvelle valeur. */
  animateHp(to: number, max: number): Promise<void> {
    const from = this.hp;
    this.maxHp = Math.max(1, max);
    const target = Math.max(0, Math.min(to, this.maxHp));
    if (from === target) {
      this.redraw();
      return Promise.resolve();
    }
    this.dropTrail();
    if (target < from) this.trail = from;
    const duration = Math.max(220, (Math.abs(target - from) / this.maxHp) * FULL_BAR_MS);
    return new Promise((resolve) => {
      this.scene.tweens.addCounter({
        from,
        to: target,
        duration,
        onUpdate: (tween) => {
          this.hp = Math.round(tween.getValue() ?? target);
          this.redraw();
        },
        onComplete: () => {
          this.hp = target;
          this.redraw();
          this.fadeTrail(target);
          resolve();
        },
      });
    });
  }

  /** La part perdue fond d'elle-même, sans faire attendre le combat. */
  private fadeTrail(target: number): void {
    if (this.trail <= target) return;
    this.trailTween = this.scene.tweens.addCounter({
      from: this.trail,
      to: target,
      delay: LOST_DELAY_MS,
      duration: LOST_FADE_MS,
      onUpdate: (tween) => {
        this.trail = tween.getValue() ?? target;
        this.redraw();
      },
      onComplete: () => this.dropTrail(),
    });
  }

  private dropTrail(): void {
    this.trailTween?.remove();
    this.trailTween = null;
    this.trail = 0;
  }

  /** Remplit la barre d'XP jusqu'à `to` (0 à 1). `levels` : niveaux gagnés (la barre repart de 0). */
  animateExp(to: number, levels: number): Promise<void> {
    if (!this.layout.detailed) return Promise.resolve();
    const steps: Array<[number, number]> = [];
    let from = this.exp;
    for (let i = 0; i < levels; i += 1) {
      steps.push([from, 1]);
      from = 0;
    }
    steps.push([from, to]);
    return steps.reduce<Promise<void>>(
      (chain, [a, b]) =>
        chain.then(
          () =>
            new Promise((resolve) => {
              if (a === b) {
                this.exp = b;
                this.redraw();
                resolve();
                return;
              }
              sfx('exp');
              this.scene.tweens.addCounter({
                from: a,
                to: b,
                duration: Math.max(150, Math.abs(b - a) * 800),
                onUpdate: (tween) => {
                  this.exp = tween.getValue() ?? b;
                  this.redraw();
                },
                onComplete: () => {
                  this.exp = b >= 1 ? 0 : b;
                  this.redraw();
                  resolve();
                },
              });
            }),
        ),
      Promise.resolve(),
    );
  }

  /** Clignotement de la barre basse. */
  private onUpdate(time: number): void {
    const flash = this.hp > 0 && this.hp / this.maxHp <= HP_LOW && Math.floor(time / FLASH_MS) % 2 === 1;
    if (flash === this.flash || !this.container.visible) return;
    this.flash = flash;
    this.redraw();
  }

  private redraw(): void {
    const w = this.layout.width;
    this.bars.clear();
    drawHpBar(this.bars, w - HP_BAR_WIDTH - 6, HP_BAR_Y, HP_BAR_WIDTH, this.hp, this.maxHp, {
      height: HP_BAR_HEIGHT,
      lostFrom: this.trail,
      flash: this.flash,
    });
    if (this.hpText) {
      this.hpText.setText(`${this.hp} / ${this.maxHp}`);
      drawBar(this.bars, 5, 33, w - 10, 3, this.exp, XP_TONE);
    }
  }
}
