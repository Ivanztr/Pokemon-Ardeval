/**
 * Comptoirs de l'écran de Boutique : la Boutique d'une ville (argent, achat et vente) et celui de la
 * Tour Aurore (Points Aurore, échange seulement). L'écran (ShopScene.ts) ne connaît que cette interface.
 */
import { getItem, getShop } from '../data';
import type { ItemData } from '../data/schema';
import { ofPlace } from '../core/french';
import { buyItem, maxBuyable, shopStock } from '../core/inventory/shop';
import { formatAmount, formatMoney } from '../core/money';
import { TOWER_PRIZES, maxPrizes, takePrize, towerPoints } from '../core/world/tower';
import type { GameState } from '../state/game-state';

export interface ShopCounter {
  title: string;
  welcome: string;
  goodbye: string;
  /** « Argent », « Points ». */
  balanceLabel: string;
  balance(): number;
  format(amount: number): string;
  /** Prix dans la liste : sans le nom de la monnaie s'il est évident. */
  column(amount: number): string;
  goods: ReadonlyArray<{ item: ItemData; price: number }>;
  /** Combien peut-on en prendre ? */
  max(itemId: string): number;
  buy(itemId: string, quantity: number): boolean;
  /** Quand on ne peut rien prendre. */
  tooPoor: string;
  /** Le comptoir rachète-t-il des objets ? */
  buysBack: boolean;
  buyLabel: string;
}

export function cityCounter(state: GameState, shopId: string): ShopCounter {
  const shop = getShop(shopId);
  return {
    title: `BOUTIQUE · ${shop.city}`,
    welcome: `Bienvenue à la Boutique ${ofPlace(shop.city)} !`,
    goodbye: 'Merci de votre visite !',
    balanceLabel: 'Argent',
    balance: () => state.player.money,
    format: formatMoney,
    column: formatAmount,
    goods: shopStock(shopId).map((item) => ({ item, price: item.price })),
    max: (id) => maxBuyable(state.player, state.bag, id),
    buy: (id, n) => buyItem(state.player, state.bag, id, n).ok,
    tooPoor: "Vous n'avez pas assez d'argent.",
    buysBack: true,
    buyLabel: 'Acheter',
  };
}

export function towerCounter(state: GameState): ShopCounter {
  const prizeOf = (id: string) => TOWER_PRIZES.find((p) => p.item === id)!;
  return {
    title: 'TOUR AURORE · Échanges',
    welcome: 'Ici, l’argent ne vaut rien. Seuls comptent vos Points Aurore !',
    goodbye: 'La Tour vous attend, là-haut.',
    balanceLabel: 'Points Aurore',
    balance: () => towerPoints(state.flags),
    format: (n) => `${n} pt${n > 1 ? 's' : ''}`,
    column: (n) => `${n} pt${n > 1 ? 's' : ''}`,
    goods: TOWER_PRIZES.map((p) => ({ item: getItem(p.item), price: p.points })),
    max: (id) => maxPrizes(state.flags, state.bag, prizeOf(id)),
    buy: (id, n) => takePrize(state.flags, state.bag, prizeOf(id), n),
    tooPoor: 'Vous n’avez pas assez de Points Aurore.',
    buysBack: false,
    buyLabel: 'Échanger',
  };
}
