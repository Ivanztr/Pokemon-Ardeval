/**
 * Range des captures PNG côte à côte, réduites d'un facteur entier :
 *   npx tsx scripts/dev/montage.ts <sortie.png> <colonnes> <réduction> <fichier…>
 */
import { writeFileSync } from 'node:fs';
import { Canvas } from '../lib/art/canvas';
import { readPng } from './read-png';

const [out, cols = '3', reduce = '2', ...files] = process.argv.slice(2);
if (!out || files.length === 0) throw new Error('Usage : montage.ts <sortie.png> <colonnes> <réduction> <fichier…>');
const [n, r] = [Number(cols), Number(reduce)];
const images = files.map((f) => readPng(f));
const w = Math.max(...images.map((i) => Math.floor(i.width / r)));
const h = Math.max(...images.map((i) => Math.floor(i.height / r)));
const sheet = new Canvas(n * (w + 6) - 6, Math.ceil(images.length / n) * (h + 6) - 6);
sheet.data.fill(0xffffffff);
images.forEach((img, k) => {
  const [ox, oy] = [(k % n) * (w + 6), Math.floor(k / n) * (h + 6)];
  for (let y = 0; y < Math.floor(img.height / r); y++) {
    for (let x = 0; x < Math.floor(img.width / r); x++) {
      const i = (y * r * img.width + x * r) * 4;
      sheet.data[(oy + y) * sheet.width + ox + x] = ((img.data[i]! << 24) | (img.data[i + 1]! << 16) | (img.data[i + 2]! << 8) | 0xff) >>> 0;
    }
  }
});
writeFileSync(out, sheet.toImage().toPng());
console.log(`${out} : ${images.length} image(s), ${sheet.width} × ${sheet.height}`);
