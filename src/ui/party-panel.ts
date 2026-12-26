/**
 * Choix d'une créature de l'équipe : changement et objets en combat, cible d'un objet dans le sac.
 * Chaque ligne montre le sprite, le nom, le niveau et les PV (avec le statut), ou une mention
 * à la place des PV (« APTE » pour une DT, « POSSIBLE » pour une pierre…). Un losange signale un objet tenu.
 *
 * Sans `choose()`, le panneau ne fait qu'afficher l'équipe (après un soin, par exemple).
 */
import Phaser from 'phaser';
import { PALETTE, VIEW_WIDTH } from '../config';
import { displayName, isFainted, maxHp, type CreatureInstance } from '../core/creature/instance';
import { sfx } from '../systems/audio/player';
import type { Controls } from '../systems/input';
import { ensureCreatureTexture, spriteScale } from '../systems/creature-sprites';
import { drawHpBar } from './bars';
import { drawFrame, drawHighlight } from './frame';
import { addSprite } from './sprites';
import { addText } from './text';
import { addStatusTag } from './type-tag';
import type { UiStack, Widget } from './widget';

const ROW_H = 16;
const TOP = 14;

export interface PartyPanelOptions {
  /** Mention affichée à la place des PV (null : PV affichés). */
  note?: (creature: CreatureInstance) => string | null;
  /** Une mention est-elle positive (verte) ? */
  positive?: (creature: CreatureInstance) => boolean;
}

export class PartyPanel implements Widget {
  private readonly container: Phaser.GameObjects.Container;
  private readonly cursor: Phaser.GameObjects.Graphics;
  private index = 0;
  private resolve: ((index: number | null) => void) | null = null;

  constructor(
    scene: Phaser.Scene,
    private readonly ui: UiStack,
    private readonly party: readonly CreatureInstance[],
    title: string,
    private readonly cancelable: boolean,
    initial = 0,
    options: PartyPanelOptions = {},
  ) {
    const height = TOP + party.length * ROW_H + 4;
    const g = scene.add.graphics();
    drawFrame(g, 0, 0, VIEW_WIDTH, height);
    const children: Phaser.GameObjects.GameObject[] = [g, addText(scene, 8, 3, title, { color: PALETTE.textMuted })];
    this.cursor = scene.add.graphics();
    children.push(this.cursor);
    party.forEach((creature, i) => {
      const y = TOP + i * ROW_H;
      if (i > 0) g.fillStyle(PALETTE.panelShade, 1).fillRect(6, y - 1, VIEW_WIDTH - 12, 1);
      const sprite = scene.add.image(17, y + ROW_H / 2, ensureCreatureTexture(scene, creature.species)).setScale(spriteScale(0.45));
      const fainted = isFainted(creature);
      if (fainted) sprite.setAlpha(0.4);
      children.push(sprite);
      children.push(addText(scene, 30, y + 2, displayName(creature), { color: fainted ? PALETTE.textMuted : PALETTE.text }));
      if (creature.heldItem) children.push(addSprite(scene, 97, y + 4, 'gem'));
      children.push(addText(scene, 108, y + 3, `N.${creature.level}`, { font: 'small' }));
      const note = options.note?.(creature) ?? null;
      if (note !== null) {
        const good = options.positive?.(creature) ?? true;
        children.push(
          addText(scene, VIEW_WIDTH - 8, y + 3, note, { font: 'small', color: good ? PALETTE.good : PALETTE.textMuted }).setOrigin(1, 0),
        );
        return;
      }
      const bars = scene.add.graphics();
      drawHpBar(bars, 136, y + (fainted || creature.status ? 1 : 5), 62, creature.hp, maxHp(creature));
      children.push(bars);
      children.push(addText(scene, VIEW_WIDTH - 8, y + 3, `${creature.hp}/${maxHp(creature)}`, { font: 'small' }).setOrigin(1, 0));
      if (fainted || creature.status) {
        children.push(addStatusTag(scene, 136, y + 6, fainted ? 'fainted' : creature.status!));
      }
    });
    this.container = scene.add.container(0, 0, children).setDepth(960);
    this.index = Math.max(0, Math.min(initial, party.length - 1));
    this.render();
  }

  choose(): Promise<number | null> {
    this.ui.push(this);
    this.render();
    return new Promise((resolve) => {
      this.resolve = resolve;
    });
  }

  handleInput(controls: Controls): void {
    const count = this.party.length;
    if (count === 0) {
      if (controls.justPressed('b') || controls.justPressed('a')) this.finish(null);
      return;
    }
    if (controls.justPressed('up')) {
      this.index = (this.index - 1 + count) % count;
      sfx('cursor');
      this.render();
    } else if (controls.justPressed('down')) {
      this.index = (this.index + 1) % count;
      sfx('cursor');
      this.render();
    } else if (controls.justPressed('a')) {
      sfx('confirm');
      this.finish(this.index);
    } else if (controls.justPressed('b') && this.cancelable) {
      sfx('cancel');
      this.finish(null);
    }
  }

  setVisible(visible: boolean): void {
    this.container.setVisible(visible);
  }

  destroy(): void {
    this.ui.remove(this);
    this.container.destroy();
  }

  private finish(value: number | null): void {
    this.ui.remove(this);
    const resolve = this.resolve;
    this.resolve = null;
    this.render();
    resolve?.(value);
  }

  /** Le cadre du curseur n'apparaît que pendant le choix. */
  private render(): void {
    this.cursor.clear();
    if (!this.resolve && this.ui.top() !== this) return;
    drawHighlight(this.cursor, 3, TOP + this.index * ROW_H, VIEW_WIDTH - 6, ROW_H - 1);
  }
}
