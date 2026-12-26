/**
 * Écran du sac : onglets des poches en haut (←→), liste des objets (↑↓), description en bas.
 * A choisit un objet, B ferme. L'écran reste affiché pendant le menu de l'objet ;
 * `refresh()` relit le sac après un usage.
 *
 * Modes : « field » (toutes les poches), « battle » (soins, objets de combat et Sphères),
 * « sell » (toutes les poches, prix de revente ; ce qui ne se revend pas est grisé).
 */
import Phaser from 'phaser';
import { PALETTE, VIEW_WIDTH } from '../../config';
import type { BagPocket, ItemData } from '../../data/schema';
import { getMachine } from '../../data';
import type { Bag } from '../../core/inventory/bag';
import { usableInBattle } from '../../core/inventory/field-use';
import { BAG_POCKETS, pocketEntries, showsCount, type BagEntry } from '../../core/inventory/pockets';
import { canSell, sellPrice } from '../../core/inventory/shop';
import { formatMoney } from '../../core/money';
import { sfx } from '../../systems/audio/player';
import type { Controls } from '../../systems/input';
import { drawFrame, drawPattern, roundedBox } from '../frame';
import { moveSummary } from '../labels';
import { addPointer, type Pointer } from '../sprites';
import { addText, type PixelText } from '../text';
import type { UiStack, Widget } from '../widget';

export type BagMode = 'field' | 'battle' | 'sell';

export interface BagChoice {
  item: ItemData;
  pocket: BagPocket;
}

export interface BagViewOptions {
  bag: Bag;
  mode: BagMode;
  pocket?: BagPocket;
  /** Ligne d'état en bas de la liste (argent dans la boutique…). */
  status?: () => string;
}

/** Noms courts des onglets. */
const TAB_LABELS: Record<BagPocket, string> = {
  items: 'Objets',
  balls: 'Sphères',
  machines: 'DT/DE',
  gems: 'Gemmes',
  key: 'Rares',
};

const TAB_H = 16;
const LIST_Y = TAB_H;
const LIST_H = 98;
/** Largeur de la description (trois lignes au plus, tests/ui.test.ts). */
export const BAG_TEXT_WIDTH = VIEW_WIDTH - 16;
const DESC_Y = LIST_Y + LIST_H;
const DESC_H = 160 - DESC_Y;
const ROW_H = 12;
const PAD = 4;
const DEPTH = 800;

export class BagView implements Widget {
  private readonly container: Phaser.GameObjects.Container;
  private readonly tabs: Phaser.GameObjects.Graphics;
  private readonly tabTexts: PixelText[] = [];
  private readonly names: PixelText[] = [];
  private readonly rights: PixelText[] = [];
  private readonly highlight: Phaser.GameObjects.Graphics;
  private readonly cursor: Pointer;
  private readonly upArrow: Pointer;
  private readonly downArrow: Pointer;
  private readonly empty: PixelText;
  private readonly statusText: PixelText;
  private readonly description: PixelText;
  private readonly pockets: readonly BagPocket[];
  private readonly rows: number;
  private pocketIndex = 0;
  /** Position du curseur dans chaque poche. */
  private readonly cursorOf = new Map<BagPocket, number>();
  private scroll = 0;
  private entries: BagEntry[] = [];
  private resolve: ((choice: BagChoice | null) => void) | null = null;

  constructor(
    scene: Phaser.Scene,
    private readonly ui: UiStack,
    private readonly options: BagViewOptions,
  ) {
    this.pockets = options.mode === 'battle' ? ['items', 'balls'] : BAG_POCKETS;
    this.pocketIndex = Math.max(0, this.pockets.indexOf(options.pocket ?? 'items'));
    this.rows = Math.floor((LIST_H - PAD * 2 - (options.status ? ROW_H : 0)) / ROW_H);

    const bg = scene.add.graphics();
    const back = scene.add.graphics();
    drawPattern(back);
    drawFrame(bg, 0, LIST_Y, VIEW_WIDTH, LIST_H);
    drawFrame(bg, 0, DESC_Y, VIEW_WIDTH, DESC_H);
    this.tabs = scene.add.graphics();
    this.highlight = scene.add.graphics();
    roundedBox(this.highlight, PALETTE.highlight, 3, 0, VIEW_WIDTH - 6, ROW_H, 1);
    const children: Phaser.GameObjects.GameObject[] = [back, this.tabs, bg, this.highlight];
    const tabW = VIEW_WIDTH / this.pockets.length;
    this.pockets.forEach((pocket, i) => {
      const t = addText(scene, tabW * i + tabW / 2, 3, TAB_LABELS[pocket]).setOrigin(0.5, 0);
      this.tabTexts.push(t);
      children.push(t);
    });
    for (let r = 0; r < this.rows; r++) {
      const y = LIST_Y + PAD + r * ROW_H;
      const name = addText(scene, 16, y, '');
      const right = addText(scene, VIEW_WIDTH - 12, y, '').setOrigin(1, 0);
      this.names.push(name);
      this.rights.push(right);
      children.push(name, right);
    }
    this.cursor = addPointer(scene, 5, 0);
    this.upArrow = addPointer(scene, VIEW_WIDTH / 2 - 3, LIST_Y, 'up');
    this.downArrow = addPointer(scene, VIEW_WIDTH / 2 - 3, LIST_Y + LIST_H - 5, 'down');
    this.empty = addText(scene, VIEW_WIDTH / 2, LIST_Y + 40, 'Cette poche est vide.', { color: PALETTE.textMuted }).setOrigin(0.5, 0);
    this.statusText = addText(scene, VIEW_WIDTH - 12, LIST_Y + LIST_H - PAD - ROW_H, '', { color: PALETTE.textMuted }).setOrigin(1, 0);
    this.description = addText(scene, 8, DESC_Y + 5, '', { wrapWidth: BAG_TEXT_WIDTH, lineSpacing: 1 });
    children.push(this.cursor, this.upArrow, this.downArrow, this.empty, this.statusText, this.description);
    this.container = scene.add.container(0, 0, children).setDepth(DEPTH);
    this.refresh();
  }

  get pocket(): BagPocket {
    return this.pockets[this.pocketIndex] ?? 'items';
  }

  /** Attend le choix d'un objet (null : sac fermé). */
  choose(): Promise<BagChoice | null> {
    this.refresh();
    this.ui.push(this);
    return new Promise((resolve) => {
      this.resolve = resolve;
    });
  }

  /** Relit le sac (quantités, objets épuisés) et redessine. */
  refresh(): void {
    const mode = this.options.mode;
    this.entries = pocketEntries(this.options.bag, this.pocket, mode === 'battle' ? usableInBattle : undefined);
    const index = Math.min(this.cursorOf.get(this.pocket) ?? 0, Math.max(0, this.entries.length - 1));
    this.cursorOf.set(this.pocket, index);
    this.ensureVisible();
    this.render();
  }

  setVisible(visible: boolean): void {
    this.container.setVisible(visible);
  }

  destroy(): void {
    this.ui.remove(this);
    this.container.destroy();
  }

  handleInput(controls: Controls): void {
    if (controls.justPressed('left')) this.switchPocket(-1);
    else if (controls.justPressed('right')) this.switchPocket(1);
    else if (controls.justPressed('up')) this.move(-1);
    else if (controls.justPressed('down')) this.move(1);
    else if (controls.justPressed('a')) {
      const entry = this.entries[this.index];
      if (entry) this.finish({ item: entry.item, pocket: this.pocket });
    } else if (controls.justPressed('b')) this.finish(null);
  }

  private get index(): number {
    return this.cursorOf.get(this.pocket) ?? 0;
  }

  private switchPocket(delta: number): void {
    if (this.pockets.length < 2) return;
    sfx('cursor');
    this.pocketIndex = (this.pocketIndex + delta + this.pockets.length) % this.pockets.length;
    this.scroll = 0;
    this.refresh();
  }

  private move(delta: number): void {
    const count = this.entries.length;
    if (count < 2) return;
    sfx('cursor');
    this.cursorOf.set(this.pocket, (this.index + delta + count) % count);
    this.ensureVisible();
    this.render();
  }

  private ensureVisible(): void {
    const index = this.index;
    if (index < this.scroll) this.scroll = index;
    if (index >= this.scroll + this.rows) this.scroll = index - this.rows + 1;
    this.scroll = Math.max(0, Math.min(this.scroll, Math.max(0, this.entries.length - this.rows)));
  }

  private render(): void {
    this.renderTabs();
    const counted = showsCount(this.pocket);
    const selling = this.options.mode === 'sell';
    this.names.forEach((label, r) => {
      const entry = this.entries[this.scroll + r];
      const right = this.rights[r];
      if (!entry) {
        label.setText('');
        right?.setText('');
        return;
      }
      const sellable = canSell(entry.item);
      const color = selling && !sellable ? PALETTE.textDisabled : PALETTE.text;
      label.setText(selling && counted ? `${entry.item.name}  ×${entry.count}` : entry.item.name).setColor(color);
      let text = '';
      if (selling) text = sellable ? formatMoney(sellPrice(entry.item)) : '—';
      else if (counted) text = `×${entry.count}`;
      right?.setText(text).setColor(color);
    });
    const hasEntries = this.entries.length > 0;
    const y = LIST_Y + PAD + (this.index - this.scroll) * ROW_H;
    this.cursor.setVisible(hasEntries).setY(y + 2);
    this.highlight.setVisible(hasEntries).setY(y);
    this.empty.setVisible(!hasEntries);
    this.upArrow.setVisible(this.scroll > 0);
    this.downArrow.setVisible(this.scroll + this.rows < this.entries.length);
    this.statusText.setText(this.options.status?.() ?? '');
    this.description.setText(this.describe(this.entries[this.index]?.item));
  }

  /** Onglets de classeur : celui qui est ouvert rejoint la liste. */
  private renderTabs(): void {
    const g = this.tabs.clear();
    const tabW = VIEW_WIDTH / this.pockets.length;
    this.tabTexts.forEach((t, i) => {
      const open = i === this.pocketIndex;
      const x = Math.round(tabW * i) + 1;
      const w = Math.round(tabW * (i + 1)) - x - 1;
      const top = open ? 0 : 2;
      roundedBox(g, PALETTE.frameOuter, x, top, w, TAB_H + 4, 2);
      roundedBox(g, open ? PALETTE.accent : PALETTE.header, x + 1, top + 1, w - 2, TAB_H + 2, 1);
      g.fillStyle(open ? PALETTE.hpLowLight : PALETTE.frameInner, 1).fillRect(x + 2, top + 1, w - 4, 1);
      t.setY(open ? 2 : 4).setColor(open ? PALETTE.textLight : PALETTE.panelDark);
    });
  }

  private describe(item: ItemData | undefined): string {
    if (!item) return '';
    if (item.category === 'machine') return `${moveSummary(getMachine(item.id).move)}\n${item.description}`;
    return item.description;
  }

  private finish(choice: BagChoice | null): void {
    sfx(choice ? 'confirm' : 'cancel');
    this.ui.remove(this);
    const resolve = this.resolve;
    this.resolve = null;
    resolve?.(choice);
  }
}
