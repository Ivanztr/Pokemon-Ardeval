import { describe, expect, it } from 'vitest';
import { MAX_STACK, addItem, consumeItem, countOf, removeItem } from '../../src/core/inventory/bag';
import { canHold, giveHeldItem, takeHeldItem } from '../../src/core/inventory/held';
import { POCKET_NAMES, pocketEntries, showsCount } from '../../src/core/inventory/pockets';
import { MAX_PER_TRADE, buyItem, canSell, maxBuyable, sellItem, sellPrice, shopStock } from '../../src/core/inventory/shop';
import { MAX_MONEY, addMoney } from '../../src/core/money';
import { ITEMS, SHOPS, getAwakening, getItem } from '../../src/data';
import { mon } from '../battle/helpers';

const gem = (id: string): string => getAwakening(id).gem.itemId;

describe('sac', () => {
  it('ajoute, retire et supprime les entrées vides', () => {
    const bag: Record<string, number> = {};
    expect(addItem(bag, 'potion', 3)).toBe(3);
    expect(removeItem(bag, 'potion', 2)).toBe(true);
    expect(countOf(bag, 'potion')).toBe(1);
    expect(removeItem(bag, 'potion', 2)).toBe(false);
    expect(consumeItem(bag, 'potion')).toBe(true);
    expect(bag).toEqual({});
    expect(consumeItem(bag, 'potion')).toBe(false);
  });

  it('plafonne chaque objet à 999 exemplaires', () => {
    const bag: Record<string, number> = { sphere: 995 };
    expect(addItem(bag, 'sphere', 10)).toBe(4);
    expect(countOf(bag, 'sphere')).toBe(MAX_STACK);
  });
});

describe('poches', () => {
  it('a les cinq poches du cahier des charges, renommées', () => {
    expect(Object.values(POCKET_NAMES)).toEqual(['Objets', 'Sphères', 'DT/DE', "Gemmes d'Éveil", 'Objets rares']);
  });

  it('range chaque objet dans sa poche, dans l’ordre des données', () => {
    const bag = { hyper_sphere: 2, potion: 5, antidote: 1, DT06: 1, prism_bracelet: 1, jaw_fossil: 1, [gem('pyroram_forge')]: 1 };
    expect(pocketEntries(bag, 'items').map((e) => e.item.id)).toEqual(['potion', 'antidote']);
    expect(pocketEntries(bag, 'balls')).toEqual([{ item: getItem('hyper_sphere'), count: 2 }]);
    expect(pocketEntries(bag, 'machines').map((e) => e.item.id)).toEqual(['DT06']);
    expect(pocketEntries(bag, 'gems')).toHaveLength(1);
    expect(pocketEntries(bag, 'key').map((e) => e.item.id)).toEqual(['prism_bracelet', 'jaw_fossil']);
  });

  it('n’affiche les quantités que pour les objets et les Sphères', () => {
    expect(showsCount('items')).toBe(true);
    expect(showsCount('balls')).toBe(true);
    expect(showsCount('machines')).toBe(false);
    expect(showsCount('key')).toBe(false);
  });

  it('garde les 50 DT et les 5 DE dans la poche DT/DE', () => {
    const machines = ITEMS.filter((i) => i.pocket === 'machines');
    expect(machines.filter((i) => i.id.startsWith('DT'))).toHaveLength(50);
    expect(machines.filter((i) => i.id.startsWith('DE'))).toHaveLength(5);
    expect(getItem('DE01').name).toBe('DE01 Fauchage');
  });
});

describe('objet tenu', () => {
  it('ne fait tenir que les Gemmes d’Éveil', () => {
    expect(canHold(gem('pyroram_forge'))).toBe(true);
    expect(canHold('potion')).toBe(false);
  });

  it('rend l’ancien objet au sac et reprend l’objet tenu', () => {
    const a = gem('pyroram_forge');
    const b = gem('pyroram_solar');
    const bag: Record<string, number> = { [a]: 1, [b]: 1 };
    const creature = mon(6, 40);
    expect(giveHeldItem(bag, creature, a)).toEqual({ kind: 'given', previous: null });
    expect(giveHeldItem(bag, creature, a)).toEqual({ kind: 'alreadyHeld' });
    expect(giveHeldItem(bag, creature, b)).toEqual({ kind: 'given', previous: a });
    expect(bag).toEqual({ [a]: 1 });
    expect(takeHeldItem(bag, creature)).toBe(b);
    expect(creature.heldItem).toBeNull();
    expect(bag).toEqual({ [a]: 1, [b]: 1 });
  });
});

describe('boutiques', () => {
  it('a une boutique par ville sauf Clairpré, dans l’ordre de l’aventure', () => {
    expect(SHOPS).toHaveLength(11);
    expect(SHOPS.map((s) => s.city)).not.toContain('Clairpré');
    expect(SHOPS[0]?.city).toBe('Roccabrune');
    expect(shopStock('roccabrune').map((i) => i.id)).toContain('sphere');
  });

  it('fait évoluer le stock : de meilleures Sphères et de meilleurs soins plus loin', () => {
    const ids = (shop: string) => shopStock(shop).map((i) => i.id);
    expect(ids('roccabrune')).not.toContain('super_sphere');
    expect(ids('port_azur')).toContain('super_sphere');
    expect(ids('dunesol')).toContain('hyper_sphere');
    expect(ids('celestia')).toContain('full_restore');
  });

  it('achète dans la limite de l’argent', () => {
    const wallet = { money: 1000 };
    const bag: Record<string, number> = {};
    expect(maxBuyable(wallet, bag, 'sphere')).toBe(5);
    expect(buyItem(wallet, bag, 'sphere', 6)).toEqual({ ok: false, reason: 'money' });
    expect(buyItem(wallet, bag, 'sphere', 4)).toEqual({ ok: true, total: 800 });
    expect(wallet.money).toBe(200);
    expect(bag).toEqual({ sphere: 4 });
    expect(buyItem({ money: 10 ** 6 }, {}, 'potion', MAX_PER_TRADE + 1)).toEqual({ ok: false, reason: 'quantity' });
  });

  it('ne vend qu’une seule fois une DT', () => {
    const wallet = { money: 10_000 };
    const bag: Record<string, number> = {};
    expect(maxBuyable(wallet, bag, 'DT06')).toBe(1);
    expect(buyItem(wallet, bag, 'DT06', 1).ok).toBe(true);
    expect(maxBuyable(wallet, bag, 'DT06')).toBe(0);
    expect(buyItem(wallet, bag, 'DT06', 1)).toEqual({ ok: false, reason: 'owned' });
  });

  it('rachète à moitié prix, jamais les objets clés, Gemmes, fossiles ni DE', () => {
    expect(sellPrice(getItem('potion'))).toBe(100);
    expect(sellPrice(getItem('DT06'))).toBe(1500);
    for (const id of ['prism_bracelet', 'jaw_fossil', 'DE01', 'master_sphere', gem('pyroram_forge')]) {
      expect(canSell(getItem(id)), id).toBe(false);
    }
    const wallet = { money: 0 };
    const bag: Record<string, number> = { potion: 3, prism_bracelet: 1 };
    expect(sellItem(wallet, bag, 'potion', 2)).toEqual({ ok: true, total: 200 });
    expect(sellItem(wallet, bag, 'potion', 2)).toEqual({ ok: false, reason: 'quantity' });
    expect(sellItem(wallet, bag, 'prism_bracelet', 1)).toEqual({ ok: false, reason: 'unsellable' });
    expect(wallet.money).toBe(200);
    expect(bag).toEqual({ potion: 1, prism_bracelet: 1 });
  });

  it('plafonne l’argent à 999 999', () => {
    const wallet = { money: MAX_MONEY - 50 };
    expect(addMoney(wallet, 200)).toBe(50);
    expect(wallet.money).toBe(MAX_MONEY);
  });
});
