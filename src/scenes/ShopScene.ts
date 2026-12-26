/**
 * Boutique (phase 5), lancée par-dessus l'écran courant : Acheter, Vendre, Au revoir.
 * Le stock dépend de la ville (data-src/shops.ts). Revente à moitié prix ; les objets clés,
 * Gemmes, fossiles et DE ne se revendent pas. Une DT ne s'achète qu'une fois (elle ne s'use pas).
 * Le même écran sert au comptoir d'échange de la Tour Aurore (shop-counters.ts).
 */
import { sfx } from '../systems/audio/player';
import Phaser from 'phaser';
import { PALETTE, SCENES, VIEW_WIDTH } from '../config';
import { getMachine } from '../data';
import type { ItemData } from '../data/schema';
import { countOf } from '../core/inventory/bag';
import { canSell, sellItem, sellPrice } from '../core/inventory/shop';
import { formatMoney } from '../core/money';
import { currentSession, type GameSession } from '../state/session';
import { BagView } from '../ui/bag/bag-view';
import { drawFrame, drawHeader, drawPattern } from '../ui/frame';
import { UiKit } from '../ui/kit';
import { moveSummary } from '../ui/labels';
import { Menu } from '../ui/menu';
import { QuantityPicker } from '../ui/quantity-picker';
import { addText, type PixelText } from '../ui/text';
import { BaseScene } from './base-scene';
import { cityCounter, type ShopCounter } from './shop-counters';

/** Boutique d'une ville, ou comptoir particulier (Tour Aurore). */
export type ShopSceneData = ({ shopId: string } | { counter: ShopCounter }) & { onDone: () => void };

const HEADER_H = 15;
export const LIST_W = 162;
const DESC_Y = 116;

export class ShopScene extends BaseScene {
  private payload!: ShopSceneData;
  private counter!: ShopCounter;
  private session!: GameSession;
  private kit!: UiKit;
  private moneyText!: PixelText;
  private ownedText!: PixelText;
  private description!: PixelText;
  private buyLayer!: Phaser.GameObjects.Container;

  constructor() {
    super(SCENES.shop);
  }

  init(data: ShopSceneData): void {
    this.payload = data;
  }

  create(): void {
    this.setupView(PALETTE.background);
    this.session = currentSession();
    this.kit = new UiKit(this, () => this.session.textDelay());
    this.counter = 'counter' in this.payload ? this.payload.counter : cityCounter(this.session.state, this.payload.shopId);

    const g = this.add.graphics();
    drawPattern(g);
    drawHeader(g, HEADER_H);
    drawFrame(g, LIST_W + 2, HEADER_H + 2, VIEW_WIDTH - LIST_W - 2, 30);
    addText(this, 6, 1, this.counter.title, { color: PALETTE.textLight });
    addText(this, LIST_W + 9, HEADER_H + 5, this.counter.balanceLabel, { font: 'small', color: PALETTE.textMuted });
    this.moneyText = addText(this, VIEW_WIDTH - 7, HEADER_H + 16, '').setOrigin(1, 0);
    this.ownedText = addText(this, LIST_W + 9, HEADER_H + 36, '', { font: 'small', color: PALETTE.textLight, wrapWidth: VIEW_WIDTH - LIST_W - 12, shadow: true });

    const desc = this.add.graphics();
    drawFrame(desc, 0, DESC_Y, VIEW_WIDTH, 160 - DESC_Y);
    this.description = addText(this, 8, DESC_Y + 4, '', { wrapWidth: VIEW_WIDTH - 16, lineSpacing: 1 });
    this.buyLayer = this.add.container(0, 0, [desc, this.description]).setVisible(false);
    this.refreshMoney();
    void this.loop();
  }

  private async loop(): Promise<void> {
    const { welcome, goodbye, buyLabel, buysBack } = this.counter;
    await this.kit.say(welcome);
    const items = buysBack ? [buyLabel, 'Vendre', 'Au revoir'] : [buyLabel, 'Au revoir'];
    for (;;) {
      await this.kit.msg.show('Que puis-je faire pour vous ?', { waitForInput: false });
      const menu = new Menu(this, this.ui, { x: 4, y: HEADER_H + 4, width: 102, items });
      const choice = await menu.choose();
      menu.destroy();
      if (choice === 0) await this.buyFlow();
      else if (choice === 1 && buysBack) await this.sellFlow();
      else break;
    }
    await this.kit.say(goodbye);
    this.finish();
  }

  // --- Achat ---------------------------------------------------------------------

  private async buyFlow(): Promise<void> {
    const goods = this.counter.goods;
    this.kit.close();
    this.buyLayer.setVisible(true);
    let cursor = 0;
    for (;;) {
      const menu = new Menu(this, this.ui, {
        x: 0,
        y: HEADER_H + 2,
        width: LIST_W,
        rows: 7,
        initial: cursor,
        items: [...goods.map((g) => ({ label: g.item.name, right: this.counter.column(g.price) })), { label: 'Retour' }],
        onHighlight: (i) => this.showItem(goods[i]?.item),
      });
      const index = await menu.choose();
      menu.destroy();
      const good = index === null ? undefined : goods[index];
      if (!good) break;
      cursor = index ?? 0;
      await this.buyOne(good.item, good.price);
      this.kit.close();
    }
    this.buyLayer.setVisible(false);
    this.ownedText.setText('');
  }

  private async buyOne(item: ItemData, price: number): Promise<void> {
    const state = this.session.state;
    const counter = this.counter;
    const max = counter.max(item.id);
    if (max <= 0) {
      if (item.category === 'machine' && countOf(state.bag, item.id) > 0) await this.kit.say(`Vous avez déjà la ${item.id} !`);
      else await this.kit.say(counter.tooPoor);
      return;
    }
    let quantity: number | null = 1;
    if (max > 1) {
      await this.kit.msg.show(`${item.name} ? Combien en voulez-vous ?`, { waitForInput: false });
      quantity = await new QuantityPicker(this, this.ui, { max, unitPrice: price, format: counter.format, x: 124, y: 82 }).pick();
    }
    if (quantity === null) return;
    const total = price * quantity;
    const what = quantity > 1 ? `${quantity} × ${item.name}` : item.name;
    if (!(await this.kit.confirm(`${what} : ça fera ${counter.format(total)}. D'accord ?`))) return;
    const ok = counter.buy(item.id, quantity);
    sfx(ok ? 'buy' : 'denied');
    this.refreshMoney();
    this.showItem(item);
    await this.kit.say(ok ? 'Voici pour vous. Merci !' : counter.tooPoor);
  }

  private showItem(item: ItemData | undefined): void {
    if (!item) {
      this.description.setText('Quitter le rayon.');
      this.ownedText.setText('');
      return;
    }
    const prefix = item.category === 'machine' ? `${moveSummary(getMachine(item.id).move)}\n` : '';
    this.description.setText(prefix + item.description);
    this.ownedText.setText(`Dans le sac : ${countOf(this.session.state.bag, item.id)}`);
  }

  // --- Vente ---------------------------------------------------------------------

  private async sellFlow(): Promise<void> {
    const state = this.session.state;
    this.kit.close();
    const view = new BagView(this, this.ui, {
      bag: state.bag,
      mode: 'sell',
      status: () => `Argent : ${formatMoney(state.player.money)}`,
    });
    for (;;) {
      const choice = await view.choose();
      if (!choice) break;
      await this.sellOne(choice.item, view);
      this.kit.close();
      view.refresh();
    }
    view.destroy();
  }

  /** Vend un objet ; la vue du sac est relue tout de suite, avant le message. */
  private async sellOne(item: ItemData, view: BagView): Promise<void> {
    const state = this.session.state;
    if (!canSell(item)) {
      await this.kit.say(`${item.name} ? Désolé, je ne peux pas racheter ça.`);
      return;
    }
    const count = countOf(state.bag, item.id);
    let quantity: number | null = 1;
    if (count > 1) {
      await this.kit.msg.show(`${item.name} ? Combien voulez-vous en vendre ?`, { waitForInput: false });
      quantity = await new QuantityPicker(this, this.ui, { max: count, unitPrice: sellPrice(item), x: 124, y: 82 }).pick();
    }
    if (quantity === null) return;
    const total = sellPrice(item) * quantity;
    if (!(await this.kit.confirm(`Je vous en donne ${formatMoney(total)}. D'accord ?`))) return;
    const result = sellItem(state.player, state.bag, item.id, quantity);
    if (result.ok) sfx('buy');
    this.refreshMoney();
    view.refresh();
    if (result.ok) await this.kit.say(`Vous vendez ${quantity} × ${item.name} et recevez ${formatMoney(result.total)}.`);
  }

  private refreshMoney(): void {
    this.moneyText.setText(this.counter.format(this.counter.balance()));
  }

  private finish(): void {
    const onDone = this.payload.onDone;
    this.scene.stop();
    onDone();
  }
}
