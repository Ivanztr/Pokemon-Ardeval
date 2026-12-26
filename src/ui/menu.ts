/**
 * Menu vertical avec curseur. Haut/Bas pour se déplacer (avec bouclage), A pour choisir,
 * B pour annuler. Les longues listes défilent et affichent des flèches en haut et en bas.
 * Une colonne de droite facultative (`right`) aligne prix, quantités ou PP ; `icon` pose un petit dessin.
 * La largeur demandée est un minimum : le menu s'élargit si un libellé ne tient pas, sans sortir de l'écran.
 */
import Phaser from 'phaser';
import { PALETTE, VIEW_HEIGHT, VIEW_WIDTH } from '../config';
import { sfx } from '../systems/audio/player';
import type { Controls } from '../systems/input';
import { textWidth } from './font/metrics';
import { drawFrame, roundedBox } from './frame';
import { addPointer, addSprite, type Pointer, type SpriteName } from './sprites';
import { addText, type PixelText } from './text';
import type { UiStack, Widget } from './widget';

export interface MenuItem {
  label: string;
  disabled?: boolean;
  /** Texte aligné à droite (prix, PP…). */
  right?: string;
  /** Dessin de 9 × 9 pixels devant le libellé. */
  icon?: SpriteName;
}

export interface MenuOptions {
  x: number;
  y: number;
  width: number;
  items: ReadonlyArray<MenuItem | string>;
  /** Lignes visibles (toutes par défaut). */
  rows?: number;
  /** B ferme le menu et renvoie null (vrai par défaut). */
  cancelable?: boolean;
  /** Entrée ferme aussi le menu (menu Start). */
  closeOnStart?: boolean;
  initial?: number;
  title?: string;
  onHighlight?: (index: number) => void;
  depth?: number;
}

export const MENU_ROW_HEIGHT = 12;
const PAD_Y = 4;
const TITLE_HEIGHT = 13;
const LABEL_X = 13;
const ICON_SPACE = 13;
const RIGHT_PAD = 8;
/** Écart minimal entre le libellé et la colonne de droite. */
const COLUMN_GAP = 8;

/** Largeur nécessaire pour tout afficher, titre compris. */
export function menuWidth(items: ReadonlyArray<MenuItem>, title = ''): number {
  const labelX = LABEL_X + (items.some((i) => i.icon) ? ICON_SPACE : 0);
  const widest = items.map((i) => labelX + textWidth('normal', i.label) + (i.right ? COLUMN_GAP + textWidth('normal', i.right) : 0) + RIGHT_PAD);
  return Math.max(14 + textWidth('normal', title), ...widest);
}

/** Nombre de lignes qui tiennent dans l'écran. */
export const menuRowsMax = (title: boolean): number => Math.floor((VIEW_HEIGHT - PAD_Y * 2 - (title ? TITLE_HEIGHT : 0)) / MENU_ROW_HEIGHT);

export class Menu implements Widget {
  private readonly container: Phaser.GameObjects.Container;
  private readonly labels: PixelText[] = [];
  private readonly rights: PixelText[] = [];
  private readonly icons: Phaser.GameObjects.Image[] = [];
  private readonly highlight: Phaser.GameObjects.Graphics;
  private readonly cursor: Pointer;
  private readonly upArrow: Pointer;
  private readonly downArrow: Pointer;
  private items: MenuItem[];
  private index: number;
  private scroll = 0;
  private readonly rows: number;
  private resolve: ((value: number | null) => void) | null = null;
  readonly height: number;

  constructor(
    private readonly scene: Phaser.Scene,
    private readonly ui: UiStack,
    private readonly options: MenuOptions,
  ) {
    this.items = options.items.map((i) => (typeof i === 'string' ? { label: i } : { ...i }));
    this.rows = Math.max(1, Math.min(options.rows ?? this.items.length, menuRowsMax(options.title !== undefined), Math.max(1, this.items.length)));
    const width = Math.min(VIEW_WIDTH, Math.max(options.width, menuWidth(this.items, options.title)));
    const titleSpace = options.title ? TITLE_HEIGHT : 0;
    this.height = PAD_Y * 2 + titleSpace + this.rows * MENU_ROW_HEIGHT;
    const g = scene.add.graphics();
    drawFrame(g, 0, 0, width, this.height);
    this.highlight = scene.add.graphics();
    roundedBox(this.highlight, PALETTE.highlight, 3, 0, width - 6, MENU_ROW_HEIGHT, 1);
    const children: Phaser.GameObjects.GameObject[] = [g, this.highlight];
    if (options.title) {
      g.fillStyle(PALETTE.panelDark, 1).fillRect(5, PAD_Y + TITLE_HEIGHT - 2, width - 10, 1);
      children.push(addText(scene, 7, PAD_Y - 1, options.title, { color: PALETTE.textMuted }));
    }
    const labelX = LABEL_X + (this.items.some((i) => i.icon) ? ICON_SPACE : 0);
    for (let r = 0; r < this.rows; r++) {
      const y = this.rowY(r);
      const label = addText(scene, labelX, y, '');
      const right = addText(scene, width - RIGHT_PAD, y, '').setOrigin(1, 0);
      const icon = addSprite(scene, LABEL_X, y + 1, 'codex');
      this.icons.push(icon);
      children.push(icon);
      this.labels.push(label);
      this.rights.push(right);
      children.push(label, right);
    }
    this.cursor = addPointer(scene, 4, 0);
    const middle = Math.floor(width / 2) - 3;
    this.upArrow = addPointer(scene, middle, options.title ? PAD_Y + titleSpace - 4 : 0, 'up');
    this.downArrow = addPointer(scene, middle, this.height - 5, 'down');
    children.push(this.cursor, this.upArrow, this.downArrow);
    // Un menu trop long remonte, un menu trop large recule : rien ne sort de l'écran.
    const x = Math.max(0, Math.min(options.x, VIEW_WIDTH - width));
    this.container = scene.add.container(x, Math.max(0, Math.min(options.y, VIEW_HEIGHT - this.height)), children);
    this.container.setDepth(options.depth ?? 950);
    this.index = Math.max(0, Math.min(options.initial ?? 0, this.items.length - 1));
    this.ensureVisible();
    this.render();
  }

  /** Ouvre le menu et attend un choix (index) ou une annulation (null). */
  choose(): Promise<number | null> {
    this.container.setVisible(true);
    this.ui.push(this);
    this.options.onHighlight?.(this.index);
    return new Promise((resolve) => {
      this.resolve = resolve;
    });
  }

  setItems(items: ReadonlyArray<MenuItem | string>): void {
    this.items = items.map((i) => (typeof i === 'string' ? { label: i } : { ...i }));
    this.index = Math.min(this.index, Math.max(0, this.items.length - 1));
    this.ensureVisible();
    this.render();
  }

  get selected(): number {
    return this.index;
  }

  setVisible(visible: boolean): void {
    this.container.setVisible(visible);
  }

  destroy(): void {
    this.ui.remove(this);
    this.container.destroy();
  }

  handleInput(controls: Controls): void {
    const count = this.items.length;
    if (count === 0) {
      if (controls.justPressed('b')) this.finish(null);
      return;
    }
    if (controls.justPressed('up')) this.move(-1);
    else if (controls.justPressed('down')) this.move(1);
    else if (controls.justPressed('left') && count > this.rows) this.move(-this.rows, false);
    else if (controls.justPressed('right') && count > this.rows) this.move(this.rows, false);
    else if (controls.justPressed('a')) {
      if (this.items[this.index]?.disabled) {
        sfx('denied');
        return;
      }
      sfx('confirm');
      this.finish(this.index);
    } else if ((controls.justPressed('b') && this.options.cancelable !== false) || (controls.justPressed('start') && this.options.closeOnStart)) {
      sfx('cancel');
      this.finish(null);
    }
  }

  private move(delta: number, wrap = true): void {
    const count = this.items.length;
    let next = this.index + delta;
    if (wrap) next = (next + count) % count;
    else next = Math.max(0, Math.min(count - 1, next));
    if (next === this.index) return;
    this.index = next;
    sfx('cursor');
    this.ensureVisible();
    this.render();
    this.options.onHighlight?.(this.index);
  }

  private ensureVisible(): void {
    if (this.index < this.scroll) this.scroll = this.index;
    if (this.index >= this.scroll + this.rows) this.scroll = this.index - this.rows + 1;
    this.scroll = Math.max(0, Math.min(this.scroll, Math.max(0, this.items.length - this.rows)));
  }

  /** Haut de la ligne `r`. */
  private rowY(r: number): number {
    return PAD_Y + (this.options.title ? TITLE_HEIGHT : 0) + r * MENU_ROW_HEIGHT;
  }

  private render(): void {
    this.labels.forEach((label, r) => {
      const item = this.items[this.scroll + r];
      const color = item?.disabled ? PALETTE.textDisabled : PALETTE.text;
      label.setText(item?.label ?? '');
      label.setColor(color);
      this.rights[r]?.setText(item?.right ?? '').setColor(color);
      const icon = this.icons[r]?.setVisible(item?.icon !== undefined);
      if (item?.icon) icon?.setFrame(item.icon).setAlpha(item.disabled ? 0.4 : 1);
    });
    const y = this.rowY(this.index - this.scroll);
    this.cursor.setY(y + 2).setVisible(this.items.length > 0);
    this.highlight.setY(y).setVisible(this.items.length > 0);
    this.upArrow.setVisible(this.scroll > 0);
    this.downArrow.setVisible(this.scroll + this.rows < this.items.length);
  }

  private finish(value: number | null): void {
    this.ui.remove(this);
    const resolve = this.resolve;
    this.resolve = null;
    resolve?.(value);
  }
}
