/**
 * Écran d'évolution, lancé par-dessus l'écran courant.
 * La créature clignote entre son ancienne et sa nouvelle forme de plus en plus vite.
 * Si l'évolution vient d'un niveau, B l'interrompt : elle sera reproposée au niveau suivant.
 * Ensuite, la nouvelle espèce apprend les attaques de son niveau (avec choix d'oubli si besoin).
 */
import Phaser from 'phaser';
import { PALETTE, SCENES, VIEW_WIDTH } from '../config';
import { getCreature } from '../data';
import { evolve } from '../core/creature/evolution';
import { displayName, type CreatureInstance } from '../core/creature/instance';
import { registerCaught } from '../state/game-state';
import { currentSession } from '../state/session';
import type { Controls } from '../systems/input';
import { cryOf, currentMusic, playMusic, sfx, stopMusic } from '../systems/audio/player';
import { ensureCreatureTexture, spriteScale } from '../systems/creature-sprites';
import { UiKit } from '../ui/kit';
import { playProgressEvents } from '../ui/progress';
import { addText, type PixelText } from '../ui/text';
import type { Widget } from '../ui/widget';
import { BaseScene } from './base-scene';

export interface EvolutionData {
  uid: number;
  to: number;
  /** Faux pour une évolution par objet. */
  cancellable: boolean;
  onDone: (accepted: boolean) => void;
}

const ANIMATION_MS = 4200;
const FIRST_INTERVAL_MS = 420;
const LAST_INTERVAL_MS = 45;

export class EvolutionScene extends BaseScene implements Widget {
  private payload!: EvolutionData;
  private kit!: UiKit;
  private oldSprite!: Phaser.GameObjects.Image;
  private newSprite!: Phaser.GameObjects.Image;
  private nameLabel!: PixelText;
  private hint!: PixelText;
  private animating = false;
  /** Vitesse des animations (options). */
  private rate = 1;
  private elapsed = 0;
  private sinceFlip = 0;
  private showingNew = false;
  private resolveAnimation: ((completed: boolean) => void) | null = null;

  constructor() {
    super(SCENES.evolution);
  }

  init(data: EvolutionData): void {
    this.payload = data;
    this.animating = false;
    this.elapsed = 0;
    this.sinceFlip = 0;
    this.showingNew = false;
    this.resolveAnimation = null;
  }

  create(): void {
    this.setupView(PALETTE.dark);
    const session = currentSession();
    this.rate = session.animationRate();
    const creature = session.state.party.find((c) => c.uid === this.payload.uid);
    if (!creature) {
      this.finish(false);
      return;
    }
    this.kit = new UiKit(this, () => session.textDelay());

    const rays = this.add.graphics();
    // Halo de lumière en pixels, du violet au blanc.
    for (const [r, color] of [[66, 0x2e1e52], [54, 0x523484], [43, 0x7e52b6], [33, 0xae84de], [24, 0xdec0f4]] as const) {
      for (let j = -r; j <= r; j++) {
        const w = Math.round(Math.sqrt(r * r - j * j));
        if (56 + j >= 0) rays.fillStyle(color, 1).fillRect(VIEW_WIDTH / 2 - w, 56 + j, w * 2, 1);
      }
    }
    this.oldSprite = this.add.image(VIEW_WIDTH / 2, 56, ensureCreatureTexture(this, creature.species)).setScale(spriteScale(2));
    this.newSprite = this.add.image(VIEW_WIDTH / 2, 56, ensureCreatureTexture(this, this.payload.to)).setScale(spriteScale(2)).setVisible(false);
    this.nameLabel = addText(this, VIEW_WIDTH / 2, 101, displayName(creature), { color: PALETTE.textLight }).setOrigin(0.5, 0);
    this.hint = addText(this, VIEW_WIDTH / 2, 4, 'B : interrompre l’évolution', { font: 'small', color: PALETTE.textLight })
      .setOrigin(0.5, 0)
      .setVisible(false);
    void this.sequence(creature);
  }

  protected override tick(_time: number, delta: number): void {
    if (!this.animating) return;
    this.elapsed += delta * this.rate;
    this.sinceFlip += delta;
    const t = Math.min(1, this.elapsed / ANIMATION_MS);
    const interval = FIRST_INTERVAL_MS + (LAST_INTERVAL_MS - FIRST_INTERVAL_MS) * t;
    if (this.sinceFlip >= interval) {
      this.sinceFlip = 0;
      this.showingNew = !this.showingNew;
      this.oldSprite.setVisible(!this.showingNew);
      this.newSprite.setVisible(this.showingNew);
    }
    if (this.elapsed >= ANIMATION_MS) this.endAnimation(true);
  }

  handleInput(controls: Controls): void {
    if (this.animating && this.payload.cancellable && controls.justPressed('b')) this.endAnimation(false);
  }

  private async sequence(creature: CreatureInstance): Promise<void> {
    const nameBefore = displayName(creature);
    await this.kit.say(`Hein ? ${nameBefore} se met à briller !`);
    const before = currentMusic();
    playMusic('evolution');
    const completed = await this.animate();
    if (before) playMusic(before);
    else stopMusic();
    if (!completed) {
      await this.kit.say(`${nameBefore} a cessé de briller. Pas d'évolution cette fois.`);
      this.finish(false);
      return;
    }
    const result = evolve(creature, this.payload.to);
    registerCaught(currentSession().state, this.payload.to);
    this.cameras.main.flash(350, 255, 255, 255);
    sfx('keyItem');
    cryOf(this.payload.to);
    this.nameLabel.setText(displayName(creature));
    await this.kit.say(`${nameBefore} a évolué en ${getCreature(this.payload.to).name.fr} !`);
    await playProgressEvents(this, this.kit, creature, result.events);
    this.finish(true);
  }

  private animate(): Promise<boolean> {
    this.animating = true;
    this.elapsed = 0;
    this.sinceFlip = 0;
    this.oldSprite.setTintFill(0xffffff);
    this.newSprite.setTintFill(0xffffff);
    this.hint.setVisible(this.payload.cancellable);
    this.ui.push(this);
    return new Promise((resolve) => {
      this.resolveAnimation = resolve;
    });
  }

  private endAnimation(completed: boolean): void {
    this.animating = false;
    this.ui.remove(this);
    this.hint.setVisible(false);
    this.oldSprite.clearTint().setVisible(!completed);
    this.newSprite.clearTint().setVisible(completed);
    const resolve = this.resolveAnimation;
    this.resolveAnimation = null;
    resolve?.(completed);
  }

  private finish(accepted: boolean): void {
    const onDone = this.payload.onDone;
    this.scene.stop();
    onDone(accepted);
  }
}
