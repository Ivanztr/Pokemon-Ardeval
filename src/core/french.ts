/**
 * Petites règles du français pour les messages construits avec des noms.
 */

/**
 * Commence par une voyelle ou par un « h » muet (« d'Herbizarre », « d'Hypnomade »).
 * Les autres « h » sont traités comme aspirés : « de Hilda ».
 */
const VOWEL_START = /^([aeiouyàâäéèêëîïôöùûüœæ]|h(y|erb))/i;

/** « de » élidé devant une voyelle : « d'Évoli », « de Bulbizarre », « d'Antidote ». */
export function ofName(name: string): string {
  return VOWEL_START.test(name) ? `d'${name}` : `de ${name}`;
}

/** Lieux qui prennent un article : « le Plateau Aurore », « le Mont Zénith ». */
const PLACE_WITH_ARTICLE = /^(Plateau|Mont|Pic|Col|Lac|Bois|Marais|Désert) /;

/** « de » devant un lieu : « de Roccabrune », « du Plateau Aurore », « d'Ardéval ». */
export function ofPlace(place: string): string {
  return PLACE_WITH_ARTICLE.test(place) ? `du ${place}` : ofName(place);
}
