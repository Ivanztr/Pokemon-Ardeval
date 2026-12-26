/** Aperçu de la police : npx tsx scripts/dev/preview-font.ts <sortie.png> [échelle] */
import { writeFileSync } from 'node:fs';
import { PAL } from '../../data-src/palette';
import { FONTS, type FontName } from '../../src/ui/font/glyphs';
import { advance, drawn } from '../../src/ui/font/metrics';
import { Canvas, rect } from '../lib/art/canvas';

const [out, scale = '4'] = process.argv.slice(2);
if (!out) throw new Error('Indiquez un fichier de sortie.');
const LINES: Array<[FontName, string]> = [
  ['normal', 'ABCDEFGHIJKLMNOPQRSTUVWXYZ 0123456789'],
  ['normal', 'abcdefghijklmnopqrstuvwxyz œ æ Œ « ça » ’ \' ! ? : ; … — –'],
  ['normal', 'àâäçéèêëîïôöùûüÿ ÀÂÇÉÈÊËÎÏÔÙÛ ▶◀▲▼◆◇★✓←→↑↓ × ÷ ± % ½ ¼ 2ᵉ n° +−/()'],
  ['normal', 'Dès l’aube, Léo t’attend près du vieux port : « Allez, prends ton Pokémon ! »'],
  ['normal', 'Où êtes-vous passés ? Le cœur de la forêt brûle déjà, et l’eau monte…'],
  ['small', 'ABCDEFGHIJKLMNOPQRSTUVWXYZ 0123456789'],
  ['small', 'abcdefghijklmnopqrstuvwxyz œ æ Œ « ça » ’ \' ! ? : ; … — –'],
  ['small', 'àâäçéèêëîïôöùûüÿ ÀÂÇÉÈÊËÎÏÔÙÛ ▶◀▲▼◆◇★✓←→↑↓ × ÷ ± % ½ ¼ 2ᵉ n° +−/()'],
  ['small', 'Dès l’aube, Léo t’attend près du vieux port : « Allez, prends ton Pokémon ! »'],
  ['small', 'Où êtes-vous passés ? Le cœur de la forêt brûle déjà, et l’eau monte…'],
  ['small', 'Restaure 20 PV à un Pokémon. Vitesse 125 · Puissance 80 · Précision 100'],
];
const c = new Canvas(400, 10 + LINES.length * 14);
rect(c, 0, 0, c.width, c.height, PAL.ink[7]);
LINES.forEach(([font, line], i) => {
  let x = 6;
  for (const raw of line) {
    const char = drawn(font, raw);
    const g = FONTS[font].glyphs.get(char);
    g?.rows.forEach((row, j) => [...row].forEach((p, k) => p === '#' && c.px(x + k, 6 + i * 14 + g.top + j, PAL.ink[1])));
    x += advance(font, char);
  }
});
writeFileSync(out, c.toImage(Number(scale)).toPng());
