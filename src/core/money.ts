/**
 * Argent du joueur. La monnaie n'a pas de nom dans la bible : « pièces » est provisoire
 * (signalé dans docs/phase-4-nouveautes.md).
 */
export const CURRENCY = 'pièces';

/** 12500 → « 12 500 pièces » (espaces insécables). */
export function formatMoney(amount: number): string {
  return `${formatAmount(amount)} ${CURRENCY}`;
}

/** Le nombre seul (« 12 500 »), pour une colonne de prix. */
export function formatAmount(amount: number): string {
  const digits = String(Math.max(0, Math.floor(amount)));
  return digits.replace(/\B(?=(\d{3})+(?!\d))/g, ' ');
}

/** Défaite : le joueur perd la moitié de son argent (arrondie à l'inférieur). */
export function moneyLostOnDefeat(money: number): number {
  return Math.floor(Math.max(0, money) / 2);
}

/** Argent maximum (valeur habituelle des jeux, phase 5). */
export const MAX_MONEY = 999_999;

/** Ajoute de l'argent sans dépasser le maximum. Retourne la somme réellement ajoutée. */
export function addMoney(wallet: { money: number }, amount: number): number {
  const added = Math.max(0, Math.min(Math.floor(amount), MAX_MONEY - wallet.money));
  wallet.money += added;
  return added;
}
