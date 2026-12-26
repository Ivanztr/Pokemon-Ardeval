/** Nom du joueur (phase 7) : règles de saisie, sans dépendance à Phaser. */

/** Longueur maximale d'un nom (comme sur console). */
export const NAME_MAX = 8;

/** Nettoie un nom : espaces de bord retirés, espaces multiples réduits, longueur limitée ; vide → nom proposé. */
export function cleanName(raw: string, fallback: string): string {
  const name = raw.replace(/\s+/g, ' ').trim().slice(0, NAME_MAX).trim();
  return name.length > 0 ? name : fallback;
}
