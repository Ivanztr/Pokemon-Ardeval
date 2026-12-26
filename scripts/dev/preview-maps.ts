/**
 * Aperçu des cartes en PNG, sans lancer le jeu :
 *   npx tsx scripts/dev/preview-maps.ts <dossier> [id…] [--scale 2]
 * Sans identifiant, toutes les cartes sont dessinées.
 */
import { mkdirSync, writeFileSync } from 'node:fs';
import { join } from 'node:path';
import { BIOMES } from '../../data-src/world/biomes';
import { MAPS_SRC } from '../../data-src/world/index';
import { paintMap } from '../lib/art/map-painter';
import { parseMapSource } from '../lib/world/compile-map';

const args = process.argv.slice(2);
const at = args.indexOf('--scale');
const scale = at >= 0 ? Number(args.splice(at, 2)[1]) : 1;
const [dir, ...ids] = args;
if (!dir) throw new Error('Indiquez un dossier de sortie.');
mkdirSync(dir, { recursive: true });
for (const src of MAPS_SRC) {
  if (ids.length > 0 && !ids.includes(src.id)) continue;
  const { model } = parseMapSource(src, []);
  const { below, above } = paintMap(model, BIOMES[model.biome]!, 0);
  below.blit(above, 0, 0);
  writeFileSync(join(dir, `${src.id}.png`), below.toImage(scale).toPng());
}
