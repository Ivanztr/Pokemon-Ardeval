/**
 * Menus du combat : actions (2 × 2 boutons colorés) et attaques (2 × 2 cartes à la couleur de leur
 * type, avec PP, type et bouton ÉVEIL).
 */
import Phaser from 'phaser';
import { PALETTE, VIEW_HEIGHT, VIEW_WIDTH } from '../../config';
import { TERMS, getMove, getType } from '../../data';
import type { MoveOption } from '../../core/battle/engine';
import { sfx } from '../../systems/audio/player';
import type { Controls } from '../../systems/input';
import { drawFrame, roundedBox } from '../frame';
import { CATEGORY_LABELS } from '../labels';
import { addSprite, type SpriteName } from '../sprites';
import { addText, type PixelText } from '../text';
import { addTypeTag, hexColor } from '../type-tag';
import type { UiStack, Widget } from '../widget';

const BOX_H = 44;
export const BATTLE_BOX_Y = VIEW_HEIGHT - BOX_H;

type G = Phaser.GameObjects.Graphics;

/** Déplacement dans une grille 2 × 2 (index 0 à 3). */
function gridMove(index: number, controls: Controls, count: number): number {
  let next = index;
  if (controls.justPressed('left') && index % 2 === 1) next = index - 1;
  else if (controls.justPressed('right') && index % 2 === 0) next = index + 1;
  else if (controls.justPressed('up') && index >= 2) next = index - 2;
  else if (controls.justPressed('down') && index < 2) next = index + 2;
  return next < count ? next : index;
}

/** Contour doré autour du bouton choisi. */
function drawSelection(g: G, x: number, y: number, w: number, h: number): void {
  roundedBox(g, PALETTE.frameOuter, x - 1, y - 1, w + 2, h + 2, 1);
  roundedBox(g, PALETTE.gold, x, y, w, h, 1);
}

// ---------------------------------------------------------------------------------------

export interface Action {
  label: string;
  icon: SpriteName;
  /** Couleur du bouton, et son ombre. */
  tone: readonly [number, number];
}

export const ACTION_TONES = {
  red: [0xde4c46, 0xaa2c42],
  orange: [0xec7a30, 0xb0441e],
  green: [0x439150, 0x2a6a46],
  blue: [0x3482ca, 0x24529c],
} as const;

export const BATTLE_ACTIONS: readonly Action[] = [
  { label: 'ATTAQUE', icon: 'fight', tone: ACTION_TONES.red },
  { label: 'SAC', icon: 'bag', tone: ACTION_TONES.orange },
  { label: 'ÉQUIPE', icon: 'team', tone: ACTION_TONES.green },
  { label: 'FUITE', icon: 'run', tone: ACTION_TONES.blue },
];

export const QUESTION_WIDTH = 114;
const BOX_SPLIT = 130;
const BUTTON = { x: BOX_SPLIT + 4, y: 4, w: 50, h: 17, gapX: 2, gapY: 2 } as const;

/** Menu principal : « Que doit faire X ? » à gauche, 4 actions à droite. */
export class ActionGrid implements Widget {
  private readonly container: Phaser.GameObjects.Container;
  private readonly buttons: G;
  private readonly question: PixelText;
  private index = 0;
  private resolve: ((index: number) => void) | null = null;

  constructor(
    scene: Phaser.Scene,
    private readonly ui: UiStack,
    /** Les 4 actions (la Réserve Safari a les siennes). */
    private readonly actions: readonly Action[] = BATTLE_ACTIONS,
  ) {
    const g = scene.add.graphics();
    drawFrame(g, 0, 0, BOX_SPLIT, BOX_H);
    drawFrame(g, BOX_SPLIT, 0, VIEW_WIDTH - BOX_SPLIT, BOX_H);
    this.question = addText(scene, 8, 5, '', { wrapWidth: QUESTION_WIDTH, lineSpacing: 1 });
    this.buttons = scene.add.graphics();
    const faces = actions.flatMap((action, i) => {
      const [x, y] = this.corner(i);
      return [
        addSprite(scene, x + 3, y + 4, action.icon),
        addText(scene, x + 14, y + 4, action.label, { font: 'small', color: PALETTE.textLight, shadow: true }),
      ];
    });
    this.container = scene.add.container(0, BATTLE_BOX_Y, [g, this.question, this.buttons, ...faces]);
    this.container.setDepth(950).setVisible(false);
  }

  choose(question: string): Promise<number> {
    this.question.setText(question);
    this.draw();
    this.container.setVisible(true);
    this.ui.push(this);
    return new Promise((resolve) => {
      this.resolve = resolve;
    });
  }

  handleInput(controls: Controls): void {
    const next = gridMove(this.index, controls, 4);
    if (next !== this.index) {
      this.index = next;
      sfx('cursor');
      this.draw();
      return;
    }
    if (controls.justPressed('a')) {
      sfx('confirm');
      this.ui.remove(this);
      this.container.setVisible(false);
      const resolve = this.resolve;
      this.resolve = null;
      resolve?.(this.index);
    }
  }

  private corner(i: number): [number, number] {
    return [BUTTON.x + (i % 2) * (BUTTON.w + BUTTON.gapX), BUTTON.y + Math.floor(i / 2) * (BUTTON.h + BUTTON.gapY)];
  }

  private draw(): void {
    const g = this.buttons.clear();
    this.actions.forEach(({ tone: [base, dark] }, i) => {
      const [x, y] = this.corner(i);
      const { w, h } = BUTTON;
      if (i === this.index) drawSelection(g, x, y, w, h);
      else roundedBox(g, PALETTE.frameOuter, x, y, w, h, 1);
      roundedBox(g, dark, x + 1, y + 1, w - 2, h - 2, 1);
      roundedBox(g, base, x + 1, y + 1, w - 2, h - 4, 1);
      g.fillStyle(PALETTE.panel, i === this.index ? 0.45 : 0.25).fillRect(x + 2, y + 1, w - 4, 1);
    });
  }
}

// ---------------------------------------------------------------------------------------

export type MoveChoice = { kind: 'move'; index: number } | { kind: 'awaken' } | null;

const MOVES_W = 188;
const CARD = { x: 4, y: 4, w: 89, h: 17, gapX: 2, gapY: 2 } as const;
/** Place du nom d'une attaque sur sa carte (tests/ui.test.ts). */
export const MOVE_LABEL_WIDTH = CARD.w - 8;
const DETAIL_X = MOVES_W + 4;
/** Largeur utile du panneau de droite. */
export const DETAIL_WIDTH = VIEW_WIDTH - DETAIL_X - 4;
/** Sous le nom de l'Éveil, quand le curseur est sur le bouton. */
export const AWAKEN_HINTS = { idle: 'Touche Maj', armed: 'Activé' } as const;
const AWAKEN = { x: DETAIL_X, y: 31, w: DETAIL_WIDTH, h: 10 } as const;

/** Menu des attaques : 4 attaques, PP et type de l'attaque visée, bouton ÉVEIL en bas à droite. */
export class MoveGrid implements Widget {
  private readonly container: Phaser.GameObjects.Container;
  private readonly cards: G;
  private readonly labels: PixelText[];
  private readonly pp: PixelText;
  private readonly category: PixelText;
  private tag: Phaser.GameObjects.Container | null = null;
  private readonly button: Phaser.GameObjects.Container;
  private readonly buttonFrame: G;
  private readonly buttonText: PixelText;
  private readonly check: Phaser.GameObjects.Image;
  private options: MoveOption[] = [];
  private index = 0;
  /** Curseur sur le bouton ÉVEIL. */
  private onButton = false;
  private buttonVisible = false;
  private armed = false;
  private resolve: ((choice: MoveChoice) => void) | null = null;

  constructor(
    private readonly scene: Phaser.Scene,
    private readonly ui: UiStack,
  ) {
    const g = scene.add.graphics();
    drawFrame(g, 0, 0, MOVES_W, BOX_H);
    drawFrame(g, MOVES_W, 0, VIEW_WIDTH - MOVES_W, BOX_H);
    this.cards = scene.add.graphics();
    this.labels = [0, 1, 2, 3].map((i) => {
      const [x, y] = this.corner(i);
      return addText(scene, x + 6, y + 3, '', { font: 'small' });
    });
    this.pp = addText(scene, DETAIL_X + 1, 2, '', { font: 'small' });
    this.category = addText(scene, DETAIL_X + 1, 21, '', { font: 'small', color: PALETTE.textMuted });
    this.container = scene.add.container(0, BATTLE_BOX_Y, [g, this.cards, ...this.labels, this.pp, this.category]);
    this.container.setDepth(950).setVisible(false);

    // Bouton ÉVEIL : 3e ligne du panneau de droite (il ne cache pas la fenêtre du joueur).
    this.buttonFrame = scene.add.graphics();
    const gem = addSprite(scene, 2, 1, 'gem');
    this.buttonText = addText(scene, 11, 0, TERMS.awakening.button, { font: 'small' });
    this.check = addSprite(scene, AWAKEN.w - 9, 1, 'check');
    this.button = scene.add.container(AWAKEN.x, BATTLE_BOX_Y + AWAKEN.y, [this.buttonFrame, gem, this.buttonText, this.check]);
    this.button.setDepth(950).setVisible(false);
  }

  /**
   * `awaken` : null si le bouton ÉVEIL est caché, sinon son état (activé ou non).
   */
  choose(options: MoveOption[], awaken: boolean | null, focusButton = false): Promise<MoveChoice> {
    this.options = options;
    this.buttonVisible = awaken !== null;
    this.armed = awaken === true;
    this.onButton = this.buttonVisible && focusButton;
    this.index = Math.min(this.index, Math.max(0, options.length - 1));
    this.button.setVisible(this.buttonVisible);
    this.render();
    this.container.setVisible(true);
    this.ui.push(this);
    return new Promise((resolve) => {
      this.resolve = resolve;
    });
  }

  handleInput(controls: Controls): void {
    if (controls.justPressed('select') && this.buttonVisible) {
      this.finish({ kind: 'awaken' });
      return;
    }
    if (controls.justPressed('b')) {
      this.finish(null);
      return;
    }
    if (controls.justPressed('a')) {
      this.finish(this.onButton ? { kind: 'awaken' } : { kind: 'move', index: this.index });
      return;
    }
    if (this.onButton) {
      if (controls.justPressed('left')) {
        this.onButton = false;
        this.render();
      }
      return;
    }
    // Droite depuis la colonne de droite (ou sans voisine à droite) : bouton ÉVEIL.
    const rightmost = this.index % 2 === 1 || this.index + 1 >= this.options.length;
    if (controls.justPressed('right') && rightmost && this.buttonVisible) {
      this.onButton = true;
      this.render();
      return;
    }
    const next = gridMove(this.index, controls, this.options.length);
    if (next !== this.index) {
      this.index = next;
      sfx('cursor');
      this.render();
    }
  }

  private finish(choice: MoveChoice): void {
    sfx(choice ? 'confirm' : 'cancel');
    this.ui.remove(this);
    this.container.setVisible(false);
    this.button.setVisible(false);
    const resolve = this.resolve;
    this.resolve = null;
    resolve?.(choice);
  }

  private corner(i: number): [number, number] {
    return [CARD.x + (i % 2) * (CARD.w + CARD.gapX), CARD.y + Math.floor(i / 2) * (CARD.h + CARD.gapY)];
  }

  private render(): void {
    this.renderCards();
    this.renderButton();
    this.tag?.destroy();
    this.tag = null;
    this.category.setText('');
    if (this.onButton) {
      // « Éveil » et « Prisme » l'un sous l'autre, à la place des PP et du type.
      this.pp.setText(TERMS.awakening.name.replace(' ', '\n')).setColor(PALETTE.text);
      this.category.setText(this.armed ? AWAKEN_HINTS.armed : AWAKEN_HINTS.idle);
      return;
    }
    const option = this.options[this.index];
    if (!option) {
      this.pp.setText('');
      return;
    }
    const move = getMove(option.moveId);
    this.pp.setText(option.disabled ? 'BLOQUÉE' : `PP ${option.pp}/${option.maxPp}`);
    this.pp.setColor(option.pp === 0 || option.disabled ? PALETTE.accentDark : PALETTE.text);
    this.tag = addTypeTag(this.scene, DETAIL_X, 12, move.type);
    this.container.add(this.tag);
    this.category.setText(CATEGORY_LABELS[move.category]);
  }

  /** Carte d'une attaque : bande à la couleur de son type, papier clair. */
  private renderCards(): void {
    const g = this.cards.clear();
    this.labels.forEach((label, i) => {
      const [x, y] = this.corner(i);
      const { w, h } = CARD;
      const option = this.options[i];
      if (!option) {
        roundedBox(g, PALETTE.panelDark, x, y, w, h, 1);
        roundedBox(g, PALETTE.panelShade, x + 1, y + 1, w - 2, h - 2, 0);
        label.setText('—').setColor(PALETTE.textDisabled);
        return;
      }
      const move = getMove(option.moveId);
      const color = hexColor(getType(move.type).color);
      const chosen = i === this.index && !this.onButton;
      if (chosen) drawSelection(g, x, y, w, h);
      else roundedBox(g, PALETTE.frameOuter, x, y, w, h, 1);
      g.fillStyle(chosen ? PALETTE.highlight : PALETTE.panel, 1).fillRect(x + 1, y + 1, w - 2, h - 2);
      g.fillStyle(color, option.usable ? 1 : 0.4).fillRect(x + 1, y + 1, 3, h - 2).fillRect(x + 1, y + h - 3, w - 2, 2);
      label.setText(move.name).setColor(option.usable ? PALETTE.text : PALETTE.textDisabled);
    });
  }

  private renderButton(): void {
    const g = this.buttonFrame.clear();
    const { w, h } = AWAKEN;
    if (this.onButton) drawSelection(g, 0, 0, w, h);
    else roundedBox(g, PALETTE.frameOuter, 0, 0, w, h, 1);
    roundedBox(g, this.armed ? PALETTE.accent : PALETTE.panelShade, 1, 1, w - 2, h - 2, 1);
    this.buttonText.setColor(this.armed ? PALETTE.textLight : PALETTE.text);
    this.check.setVisible(this.armed);
  }
}

/** Choix d'une créature de l'équipe : voir ui/party-panel.ts (partagé avec le sac). */
export { PartyPanel } from '../party-panel';
