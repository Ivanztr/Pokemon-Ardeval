/**
 * Planches de contrôle : toutes les cartes rangées côte à côte.
 *   npx tsx scripts/dev/contact-sheet.ts <dossier> [largeur] [hauteur]
 */
import { mkdirSync, writeFileSync } from 'node:fs';
import { join } from 'node:path';
import { PAL } from '../../data-src/palette';
import { BIOMES } from '../../data-src/world/biomes';
import { MAPS_SRC } from '../../data-src/world/index';
import { Canvas, rect } from '../lib/art/canvas';
import { paintMap } from '../lib/art/map-painter';
import { parseMapSource } from '../lib/world/compile-map';

const [dir, w = '1500', h = '1500'] = process.argv.slice(2);
if (!dir) throw new Error('Indiquez un dossier de sortie.');
mkdirSync(dir, { recursive: true });
const [W, H] = [Number(w), Number(h)];
const maps = MAPS_SRC.map((src) => ({ id: src.id, model: parseMapSource(src, []).model })).sort((a, b) => a.model.biome.localeCompare(b.model.biome) || b.model.height - a.model.height);
let page = 0;
let sheet = new Canvas(W, H);
let ids: string[] = [];
let [x, y, row] = [0, 0, 0];
const flush = () => {
  rect({ px: (px, py, c) => sheet.get(px, py) === 0 && sheet.px(px, py, c) }, 0, 0, W, H, PAL.ink[0]);
  writeFileSync(join(dir, `planche-${String(page).padStart(2, '0')}.png`), sheet.toImage().toPng());
  console.log(`planche ${page} : ${ids.join(', ')}`);
  page++;
  sheet = new Canvas(W, H);
  ids = [];
  [x, y, row] = [0, 0, 0];
};
for (const { id, model } of maps) {
  const { below, above } = paintMap(model, BIOMES[model.biome]!, 0);
  below.blit(above, 0, 0);
  if (x + below.width > W) [x, y, row] = [0, y + row + 8, 0];
  if (y + below.height > H) flush();
  sheet.blit(below, x, y);
  ids.push(id);
  x += below.width + 8;
  row = Math.max(row, below.height);
}
flush();
