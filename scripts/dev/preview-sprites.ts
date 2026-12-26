/**
 * Aperçu agrandi des sprites (développement) : npx tsx scripts/dev/preview-sprites.ts <dossier> [de] [à]
 * Écrit sprites-<de>-<à>.png (face et dos côte à côte) et sprites-mega.png (face, dos, versions fissurées).
 */
import { writeFileSync } from 'node:fs';
import { resolve } from 'node:path';
import { CREATURE_CELL, SHEET_COLUMNS } from '../lib/creatures/render';
import { RgbaImage, readPng } from '../lib/world/png';

const out = process.argv[2] ?? '.';
const from = Number(process.argv[3] ?? 1);
const to = Number(process.argv[4] ?? 151);
const ZOOM = 2;
const sheet = (name: string) => readPng(resolve(import.meta.dirname, '../../public/sprites', name));

function montage(cells: Array<{ from: ReturnType<typeof readPng>; index: number }>, columns: number): RgbaImage {
  const size = CREATURE_CELL * ZOOM;
  const img = new RgbaImage(columns * size, Math.ceil(cells.length / columns) * size);
  for (let y = 0; y < img.height; y++) {
    for (let x = 0; x < img.width; x++) {
      const cell = cells[Math.floor(y / size) * columns + Math.floor(x / size)];
      const shade = (Math.floor(x / size) + Math.floor(y / size)) % 2 ? 232 : 210;
      let rgba: [number, number, number, number] = [shade, shade + 8, shade - 6, 255];
      if (cell) {
        const sx = (cell.index % SHEET_COLUMNS) * CREATURE_CELL + Math.floor((x % size) / ZOOM);
        const sy = Math.floor(cell.index / SHEET_COLUMNS) * CREATURE_CELL + Math.floor((y % size) / ZOOM);
        const i = (sy * cell.from.width + sx) * 4;
        const d = cell.from.data;
        if (d[i + 3]) rgba = [d[i]!, d[i + 1]!, d[i + 2]!, 255];
      }
      img.set(x, y, rgba);
    }
  }
  return img;
}

const [front, back, mega] = [sheet('creatures-front.png'), sheet('creatures-back.png'), sheet('awakened.png')];
const cells = Array.from({ length: to - from + 1 }, (_, i) => i + from - 1).flatMap((index) => [{ from: front, index }, { from: back, index }]);
writeFileSync(`${out}/sprites-${from}-${to}.png`, montage(cells, 16).toPng());
writeFileSync(`${out}/sprites-mega.png`, montage(Array.from({ length: 60 }, (_, index) => ({ from: mega, index })), 12).toPng());
console.log(`✔ ${out}/sprites-${from}-${to}.png et sprites-mega.png`);
