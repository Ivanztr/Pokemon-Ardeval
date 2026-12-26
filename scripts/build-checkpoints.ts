/**
 * Écrit src/data/checkpoints.json (points de passage du mode debug).
 * À relancer après un changement d'histoire, de cartes ou d'objets : `npm run build:checkpoints`.
 * Le test tests/playthrough/checkpoints.test.ts signale un fichier périmé.
 */
import { writeFileSync } from 'node:fs';
import { dirname, resolve } from 'node:path';
import { fileURLToPath } from 'node:url';
import { buildCheckpoints } from './lib/playthrough/checkpoints';
import { loadMaps } from './lib/playthrough/load-maps';

const root = resolve(dirname(fileURLToPath(import.meta.url)), '..');
const points = buildCheckpoints(loadMaps(root));
writeFileSync(resolve(root, 'src/data/checkpoints.json'), `${JSON.stringify(points, null, 1)}\n`);
for (const p of points) console.log(`✔ ${p.label} : ${p.location.map}, ${p.badges.length} badge(s), ${p.flags.length} drapeaux, ${Object.keys(p.bag).length} objets`);
