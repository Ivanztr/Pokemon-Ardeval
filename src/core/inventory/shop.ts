/**
 * Boutiques : achat et vente.
 * Revente à la moitié du prix (arrondie à l'inférieur). Un objet sans prix (objets clés, Gemmes,
 * fossiles, DE, objets jamais vendus) ne se revend pas. 99 exemplaires au plus par transaction.
 * L'argent ne dépasse jamais 999 999 (le surplus d'une vente est perdu).
 * Une DT ne s'use pas : on n'en achète qu'une, et seulement si on ne l'a pas déjà.
 */
import { getItem, getShop } from '../../data';
import type { ItemData } from '../../data/schema';
import { addMoney } from '../money';
import { addItem, countOf, removeItem, roomFor, type Bag } from './bag';

export const MAX_PER_TRADE = 99;

export interface Wallet {
  money: number;
}

export function sellPrice(item: ItemData): number {
  return Math.floor(item.price / 2);
}

export function canSell(item: ItemData): boolean {
  return sellPrice(item) > 0;
}

/** Objets en vente dans cette boutique, dans l'ordre du rayon. */
export function shopStock(shopId: string): ItemData[] {
  return getShop(shopId).stock.map(getItem);
}

/** Nombre maximum d'exemplaires achetables avec cet argent. */
export function maxBuyable(wallet: Wallet, bag: Bag, itemId: string): number {
  const item = getItem(itemId);
  if (item.price <= 0) return 0;
  const limit = item.category === 'machine' ? (countOf(bag, itemId) > 0 ? 0 : 1) : MAX_PER_TRADE;
  return Math.max(0, Math.min(limit, roomFor(bag, itemId), Math.floor(wallet.money / item.price)));
}

export type TradeResult =
  | { ok: true; total: number }
  | { ok: false; reason: 'money' | 'room' | 'owned' | 'unsellable' | 'quantity' };

export function buyItem(wallet: Wallet, bag: Bag, itemId: string, quantity: number): TradeResult {
  const item = getItem(itemId);
  const n = Math.floor(quantity);
  if (item.price <= 0) return { ok: false, reason: 'unsellable' };
  if (n <= 0 || n > MAX_PER_TRADE) return { ok: false, reason: 'quantity' };
  if (item.category === 'machine' && (countOf(bag, itemId) > 0 || n > 1)) return { ok: false, reason: 'owned' };
  if (n > roomFor(bag, itemId)) return { ok: false, reason: 'room' };
  const total = item.price * n;
  if (total > wallet.money) return { ok: false, reason: 'money' };
  wallet.money -= total;
  addItem(bag, itemId, n);
  return { ok: true, total };
}

export function sellItem(wallet: Wallet, bag: Bag, itemId: string, quantity: number): TradeResult {
  const item = getItem(itemId);
  const n = Math.floor(quantity);
  if (!canSell(item)) return { ok: false, reason: 'unsellable' };
  if (n <= 0 || n > countOf(bag, itemId)) return { ok: false, reason: 'quantity' };
  const total = sellPrice(item) * n;
  removeItem(bag, itemId, n);
  addMoney(wallet, total);
  return { ok: true, total };
}
