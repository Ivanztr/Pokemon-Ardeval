/** Aperçu de la planche des effets de combat, sur fond d'herbe et sur fond sombre : npx tsx scripts/dev/preview-fx.ts <sortie.png> */
import { writeFileSync } from 'node:fs';
import { PAL } from '../../data-src/palette';
import { FX_NAMES, FX_SPRITES, fxCell } from '../../src/ui/battle/fx/catalogue';
import { paintFxSheet } from '../lib/art/battle/fx-sheet';
import { Canvas, rect } from '../lib/art/canvas';

const sheet = paintFxSheet();
const cols = 6;
const cell = { w: 150, h: 38 };
const out = new Canvas(cols * cell.w, Math.ceil(FX_NAMES.length / cols) * cell.h);
FX_NAMES.forEach((name, i) => {
  const [ox, oy] = [(i % cols) * cell.w, Math.floor(i / cols) * cell.h];
  rect(out, ox, oy, cell.w, cell.h, i % 2 ? PAL.grass[3] : PAL.stone[1]);
  const { w, h, frames } = FX_SPRITES[name];
  for (let f = 0; f < frames; f++) {
    const c = fxCell(name, f);
    for (let y = 0; y < h; y++) for (let x = 0; x < w; x++) {
      const v = sheet.get(c.x + x, c.y + y);
      if ((v & 0xff) !== 0) out.data[(oy + 2 + y) * out.width + ox + 2 + f * (w + 1) + x] = v;
    }
  }
});
writeFileSync(process.argv[2] ?? 'effets.png', out.toImage(2).toPng());
console.log(FX_NAMES.join(' · '));
