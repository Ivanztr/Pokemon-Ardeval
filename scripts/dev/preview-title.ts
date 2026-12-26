/** Aperçu agrandi de l'écran titre et du logo : `npx tsx scripts/dev/preview-title.ts <sortie.png>`. */
import { writeFileSync } from 'node:fs';
import { LOGO_WIDTH, TITLE_WIDTH, paintLogo, paintTitle } from '../lib/art/title';

const out = process.argv[2];
if (!out) throw new Error('Indiquer le fichier PNG à écrire.');
const picture = paintTitle();
picture.blit(paintLogo(), Math.round((TITLE_WIDTH - LOGO_WIDTH) / 2), 4);
writeFileSync(out, picture.toImage(4).toPng());
