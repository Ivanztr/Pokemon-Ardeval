/** Aperçu des décors de combat : npx tsx scripts/dev/preview-battle.ts <sortie.png> [eau] [biome…] */
import { writeFileSync } from 'node:fs';
import { BIOME_IDS } from '../../data-src/world/biomes';
import { flattenBackdrop, paintBackdrop } from '../lib/art/battle/backdrops';
import { Canvas } from '../lib/art/canvas';

const [out = 'decors.png', ...rest] = process.argv.slice(2);
const water = rest[0] === 'eau';
const wanted = rest.filter((r) => r !== 'eau');
const biomes = wanted.length > 0 ? wanted : BIOME_IDS;
const cols = Math.min(3, biomes.length);
const sheet = new Canvas(cols * 244, Math.ceil(biomes.length / cols) * 120);
biomes.forEach((b, i) => sheet.blit(flattenBackdrop(paintBackdrop(b), water), (i % cols) * 244, Math.floor(i / cols) * 120));
writeFileSync(out, sheet.toImage(biomes.length <= 9 ? 2 : 1).toPng());
console.log(biomes.join(' · '));
