/**
 * Aperçu des personnages et des objets en PNG :
 *   npx tsx scripts/dev/preview-people.ts <dossier> [échelle]
 */
import { mkdirSync, writeFileSync } from 'node:fs';
import { join } from 'node:path';
import { PAL } from '../../data-src/palette';
import { Canvas, rect } from '../lib/art/canvas';
import { FRAME } from '../lib/art/people/compose';
import { PEOPLE_IDS, paintPeopleSheet } from '../lib/art/people/sheet';
import { paintPropSheet } from '../lib/art/people/props';

const [dir, scale = '3'] = process.argv.slice(2);
if (!dir) throw new Error('Indiquez un dossier de sortie.');
mkdirSync(dir, { recursive: true });
const sheet = paintPeopleSheet();
// Trois personnages par ligne : arrêt de face, dos, profil, puis les pas.
const picks = [0, 3, 9, 1, 2, 10];
const cols = 3;
const rows = Math.ceil(PEOPLE_IDS.length / cols);
const view = new Canvas(cols * (picks.length * FRAME + 8), rows * FRAME);
rect(view, 0, 0, view.width, view.height, PAL.grass[3]);
PEOPLE_IDS.forEach((_, i) => {
  picks.forEach((p, k) => {
    for (let y = 0; y < FRAME; y++) for (let x = 0; x < FRAME; x++) {
      const c = sheet.get(p * FRAME + x, i * FRAME + y);
      if ((c & 0xff) === 0xff) view.data[(Math.floor(i / cols) * FRAME + y) * view.width + (i % cols) * (picks.length * FRAME + 8) + k * FRAME + x] = c;
    }
  });
});
writeFileSync(join(dir, 'personnages.png'), view.toImage(Number(scale)).toPng());
const props = paintPropSheet();
const back = new Canvas(props.width, props.height);
rect(back, 0, 0, back.width, back.height, PAL.grass[3]);
back.blit(props, 0, 0);
writeFileSync(join(dir, 'objets.png'), back.toImage(Number(scale)).toPng());
console.log(PEOPLE_IDS.join(', '));
