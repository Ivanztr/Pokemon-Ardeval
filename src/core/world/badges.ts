/**
 * Badges (bible, tableau des arènes) : 1 Granit … 8 Céleste, puis 9 Zénith (post-game, tableur).
 */
export const BADGE_NAMES: Record<number, string> = {
  1: 'Granit',
  2: 'Sève',
  3: 'Marée',
  4: 'Volt',
  5: 'Dune',
  6: 'Brasier',
  7: 'Glacier',
  8: 'Céleste',
  9: 'Zénith',
};

export const BADGE_COUNT = 9;

export function badgeName(badge: number): string {
  return `Badge ${BADGE_NAMES[badge] ?? badge}`;
}

export function hasBadge(badges: readonly number[], badge: number): boolean {
  return badges.includes(badge);
}
