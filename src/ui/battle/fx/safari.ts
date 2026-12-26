/** Réserve Safari : l'Appât (baie) et le Caillou lancés vers la créature. */
import type { FxPaint } from './paint';
import { clamp01, gush, hitStar, lerp, type Spot } from './shapes';

export function drawThrown(p: FxPaint, t: number, kind: 'bait' | 'rock', from: Spot, to: Spot): void {
  const u = clamp01(t / 0.7);
  if (u < 1) {
    const x = lerp(from.x, to.x, u);
    const y = lerp(from.y, to.y, u) - Math.sin(u * Math.PI) * 34;
    if (kind === 'rock') p.sprite('rock', t * 16, x, y);
    else drawBerry(p, x, y);
    return;
  }
  const after = clamp01((t - 0.7) / 0.3);
  if (kind === 'rock') {
    hitStar(p, after, to, 0xe0bc78);
    gush(p, 'pebble', after, to, { n: 8, reach: 26, gravity: 18, spin: 4 });
  } else {
    drawBerry(p, to.x, to.y - 3 - Math.sin(after * Math.PI) * 4);
    gush(p, 'heart', after, { x: to.x, y: to.y - 12 }, { n: 3, reach: 20, from: -2.4, to: -0.7 });
  }
}

function drawBerry(p: FxPaint, x: number, y: number): void {
  p.rect(x - 3, y - 2, 7, 5, 0x6c1c3c);
  p.rect(x - 2, y - 3, 5, 7, 0x6c1c3c);
  p.rect(x - 2, y - 2, 5, 5, 0xde4c46);
  p.rect(x - 1, y - 1, 2, 1, 0xfcc6ce);
  p.rect(x, y - 5, 1, 2, 0x2a6a46);
  p.rect(x + 1, y - 5, 2, 1, 0x6ab658);
}
