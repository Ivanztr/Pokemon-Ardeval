/**
 * Boîte de dialogue en bas de l'écran, avec texte qui défile.
 * A ou B affiche tout le texte d'un coup, puis passe au message suivant.
 * Quand quelqu'un parle, son nom s'affiche sur une étiquette au-dessus de la boîte, et les
 * personnages principaux ont leur portrait à gauche.
 */
import Phaser from 'phaser';
import { PALETTE, VIEW_HEIGHT, VIEW_WIDTH } from '../config';
import { sfx } from '../systems/audio/player';
import type { Controls } from '../systems/input';
import { PORTRAIT_FRAME, addPortrait } from '../systems/portraits';
import { drawDialogFrame, drawFrame } from './frame';
import { addPointer, type Pointer } from './sprites';
import { addText, type PixelText } from './text';
import type { UiStack, Widget } from './widget';

export const MESSAGE_BOX_HEIGHT = 44;
/** Un son de voix toutes les N lettres. */
const VOICE_EVERY = 3;
const NAME_H = 15;
/** Largeur du texte : trois lignes tiennent dans la boîte (tests/ui.test.ts). */
export const MESSAGE_TEXT_WIDTH = 220;

export interface Speaker {
  name: string;
  /** Portrait (src/data/portraits.json) ; null pour un personnage secondaire. */
  portrait: string | null;
}

export interface ShowOptions {
  /** false : la promesse se résout dès que le texte est affiché (pour enchaîner sur un menu). */
  waitForInput?: boolean;
  /** Qui parle (étiquette de nom et portrait). */
  speaker?: Speaker;
}

export class MessageBox implements Widget {
  private readonly container: Phaser.GameObjects.Container;
  private readonly text: PixelText;
  private readonly arrow: Pointer;
  private full = '';
  private shown = 0;
  private elapsed = 0;
  private typing = false;
  private waitForInput = true;
  private resolve: (() => void) | null = null;
  private readonly y: number;
  /** Étiquette et portrait affichés, et pour qui (évite de les redessiner à chaque réplique). */
  private plate: Phaser.GameObjects.Container | null = null;
  private plateKey = '';

  constructor(
    private readonly scene: Phaser.Scene,
    private readonly ui: UiStack,
    /** Millisecondes par caractère (0 : instantané). */
    private readonly msPerChar: () => number,
  ) {
    this.y = VIEW_HEIGHT - MESSAGE_BOX_HEIGHT;
    const g = scene.add.graphics();
    drawDialogFrame(g, 1, 0, VIEW_WIDTH - 2, MESSAGE_BOX_HEIGHT - 1);
    this.text = addText(scene, 9, 4, '', { wrapWidth: MESSAGE_TEXT_WIDTH, lineSpacing: 1 });
    this.arrow = addPointer(scene, VIEW_WIDTH - 15, MESSAGE_BOX_HEIGHT - 10, 'next');
    this.container = scene.add.container(0, this.y, [g, this.text, this.arrow]);
    this.container.setDepth(900);
    this.container.setVisible(false);
    scene.events.on(Phaser.Scenes.Events.UPDATE, this.onUpdate, this);
    scene.events.once(Phaser.Scenes.Events.SHUTDOWN, () => scene.events.off(Phaser.Scenes.Events.UPDATE, this.onUpdate, this));
  }

  show(message: string, options: ShowOptions = {}): Promise<void> {
    // Coupure des lignes calculée d'avance : un mot ne saute pas de ligne pendant qu'il s'écrit.
    this.full = this.text.wrap(message).join('\n');
    this.shown = this.msPerChar() <= 0 ? this.full.length : 0;
    this.elapsed = 0;
    this.typing = this.shown < this.full.length;
    this.waitForInput = options.waitForInput ?? true;
    this.text.setText(this.full.slice(0, this.shown));
    this.arrow.setVisible(false);
    this.showSpeaker(options.speaker);
    this.container.setVisible(true);
    this.ui.push(this);
    return new Promise((resolve) => {
      this.resolve = resolve;
      if (!this.typing) this.finishTyping();
    });
  }

  hide(): void {
    this.container.setVisible(false);
    this.ui.remove(this);
  }

  private showSpeaker(speaker: Speaker | undefined): void {
    const key = speaker?.name ? `${speaker.name}/${speaker.portrait ?? ''}` : '';
    if (key === this.plateKey) return;
    this.plateKey = key;
    this.plate?.destroy();
    this.plate = null;
    if (!speaker?.name) return;
    const portrait = speaker.portrait ? addPortrait(this.scene, speaker.portrait, 1, -PORTRAIT_FRAME + 1) : null;
    const x = portrait ? PORTRAIT_FRAME : 1;
    const label = addText(this.scene, x + 7, -NAME_H + 3, speaker.name, { color: PALETTE.header });
    const g = this.scene.add.graphics();
    drawFrame(g, x, -NAME_H + 1, label.width + 13, NAME_H);
    this.plate = this.scene.add.container(0, 0, portrait ? [g, label, portrait] : [g, label]);
    this.container.add(this.plate);
  }

  get visible(): boolean {
    return this.container.visible;
  }

  handleInput(controls: Controls): void {
    if (!controls.justPressed('a') && !controls.justPressed('b')) return;
    if (this.typing) {
      this.shown = this.full.length;
      this.text.setText(this.full);
      this.finishTyping();
      return;
    }
    if (!this.waitForInput) return;
    sfx('cursor');
    this.complete();
  }

  private onUpdate(_time: number, delta: number): void {
    if (!this.typing) return;
    this.elapsed += delta;
    const rate = Math.max(1, this.msPerChar());
    const target = Math.min(this.full.length, Math.floor(this.elapsed / rate));
    if (target !== this.shown) {
      if (Math.floor(target / VOICE_EVERY) !== Math.floor(this.shown / VOICE_EVERY)) sfx('text');
      this.shown = target;
      this.text.setText(this.full.slice(0, this.shown));
    }
    if (this.shown >= this.full.length) this.finishTyping();
  }

  private finishTyping(): void {
    this.typing = false;
    if (this.waitForInput) {
      this.arrow.setVisible(true);
    } else {
      this.complete();
    }
  }

  private complete(): void {
    this.ui.remove(this);
    this.arrow.setVisible(false);
    const resolve = this.resolve;
    this.resolve = null;
    resolve?.();
  }
}
