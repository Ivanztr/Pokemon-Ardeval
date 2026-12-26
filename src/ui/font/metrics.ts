/**
 * Mesure et coupure des textes, sans Phaser : les écrans s'en servent, et les tests vérifient que
 * chaque phrase du jeu tient dans sa boîte.
 */
import { FONTS, type FontName } from './glyphs';

export const NBSP = '\u00a0';

/** Caractère réellement dessiné : lui-même, sa lettre sans accent, ou « ? ». */
export function drawn(font: FontName, char: string): string {
  const { glyphs } = FONTS[font];
  if (char === ' ' || char === '\n' || glyphs.has(char)) return char;
  if (char === NBSP || char === '\u202f' || char === '\u2009') return NBSP;
  const base = char.normalize('NFD')[0]!;
  return glyphs.has(base) ? base : '?';
}

/** Un caractère que la police sait écrire (saisie du nom). */
export function isDrawable(char: string): boolean {
  return char === ' ' || drawn('normal', char) !== '?' || char === '?';
}

/** Avance d'un caractère, espace entre les lettres compris. */
export function advance(font: FontName, char: string): number {
  if (char === ' ' || char === NBSP) return FONTS[font].space + 1;
  return (FONTS[font].glyphs.get(char)?.width ?? 0) + 1;
}

/** Largeur d'une ligne, sans l'espace qui suit la dernière lettre. */
export function textWidth(font: FontName, text: string): number {
  let w = 0;
  for (const char of text) w += advance(font, drawn(font, char));
  return Math.max(0, w - 1);
}

/** Coupe un texte en lignes de `width` pixels au plus, aux espaces ordinaires. */
export function wrapText(font: FontName, text: string, width: number): string[] {
  const lines: string[] = [];
  for (const paragraph of text.split('\n')) {
    let line = '';
    for (const word of paragraph.split(' ')) {
      const longer = line === '' ? word : `${line} ${word}`;
      if (line !== '' && textWidth(font, longer) > width) {
        lines.push(line);
        line = word;
      } else line = longer;
      // Un mot plus large que la boîte est coupé.
      while (textWidth(font, line) > width && line.length > 1) {
        let cut = line.length - 1;
        while (cut > 1 && textWidth(font, line.slice(0, cut)) > width) cut--;
        lines.push(line.slice(0, cut));
        line = line.slice(cut);
      }
    }
    lines.push(line);
  }
  return lines;
}
