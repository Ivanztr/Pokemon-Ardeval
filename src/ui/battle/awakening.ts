/**
 * Éveil Prisme : les éclats convergent, la créature devient lumière, un cristal se referme sur elle
 * puis vole en éclats. Aux couleurs du prisme ; rouge et noir pour un Éveil Forcé.
 */
import type Phaser from 'phaser';
import { sfx } from '../../systems/audio/player';
import type { FieldCreature } from './creature';
import type { FxPaint } from './fx/paint';
import { clamp01, easeIn, easeOut, gush, line, noise, ring, span, type Spot } from './fx/shapes';
import { shakeScreen, wait } from './timing';

const PRISM = [0xde4c46, 0xec7a30, 0xfce87c, 0x6ab658, 0x4eb2e2, 0x7e52b6, 0xee86a6] as const;
const FORCED = [0xde4c46, 0x6c1c3c, 0xf4846a, 0xaa2c42] as const;
const SHELL = {
  prism: [0xd0f4f4, 0x8cdaec, 0xdec0f4, 0xae84de],
  forced: [0xf4846a, 0xde4c46, 0xaa2c42, 0x6c1c3c],
} as const;
const INK = 0x1a1628;
const GATHER_MS = 900;
const BLOOM_MS = 760;

/** Cristal taillé en six pans, qui se referme de bas en haut. */
function shell(p: FxPaint, at: Spot, size: number, grown: number, tones: readonly number[], alpha: number): void {
  const w = Math.round(25 * size);
  const top = Math.round(38 * size);
  const bottom = Math.round(28 * size);
  for (let y = bottom; y >= -top; y--) {
    if (bottom - y > (top + bottom) * grown) break;
    const half = y < -top + w * 0.8 ? ((y + top) / (w * 0.8)) * w : y > bottom - w * 0.45 ? w * (0.62 + (0.38 * (bottom - y)) / (w * 0.45)) : w;
    const a = Math.round(-half);
    const cuts = [a, Math.round(-half * 0.45), Math.round(half * 0.3), Math.round(half * 0.72), Math.round(half)];
    for (let i = 0; i < 4; i++) p.rect(at.x + cuts[i]!, at.y + y, cuts[i + 1]! - cuts[i]!, 1, tones[i]!, alpha);
    p.rect(at.x + a, at.y + y, 1, 1, 0xfcfcf4, alpha);
    p.rect(at.x + cuts[4]! - 1, at.y + y, 1, 1, INK, alpha * 0.6);
  }
  // Reflet.
  if (grown >= 1) line(p, { x: at.x - w * 0.6, y: at.y + 6 }, { x: at.x - w * 0.25, y: at.y - top * 0.55 }, 2, 0xfcfcf4, alpha);
}

/** `swap` change l'image de la créature, à l'instant où le cristal la cache. */
export async function awaken(scene: Phaser.Scene, creature: FieldCreature, forced: boolean, swap: () => void): Promise<void> {
  const at = creature.center;
  const size = creature.spot.scale;
  const colors = forced ? FORCED : PRISM;
  const tones = forced ? SHELL.forced : SHELL.prism;
  sfx('awaken');

  await creature.fx.draw(GATHER_MS, (p, t) => {
    p.back(INK, Math.min(0.62, t * 1.6));
    if (t > 0.5) creature.sprite.setTintFill(forced ? 0xf4846a : 0xfcfcf4);
    // Éclats en spirale, de plus en plus serrés.
    for (let i = 0; i < 14; i++) {
      const u = clamp01(t * 1.35 - noise(i, 61) * 0.35);
      if (u <= 0 || u >= 1) continue;
      const a = (i / 14) * Math.PI * 2 + easeIn(u) * 6;
      const r = 62 * (1 - easeIn(u)) + 6;
      p.sprite('shard', i, at.x + Math.cos(a) * r, at.y + Math.sin(a) * r * 0.75, { tint: colors[i % colors.length]!, alpha: Math.min(1, u * 5) });
    }
    if (forced) for (let i = 0; i < 4; i++) p.sprite('spark', Math.floor(t * 22) + i, at.x + (noise(i, Math.floor(t * 14)) - 0.5) * 62, at.y + (noise(i, 70 + Math.floor(t * 14)) - 0.5) * 54, { tint: 0xde4c46 });
    shell(p, at, size, easeOut(span(t, 0.52, 0.95)), tones, 0.92);
  });
  swap();
  // Le cristal tient un instant, puis se fend.
  await creature.fx.draw(240, (p, t) => {
    p.back(INK, 0.62);
    shell(p, at, size, 1, tones, 1);
    const cracks: ReadonlyArray<readonly [number, number, number, number]> = [[2, -30, -8, -10], [-8, -10, 6, 4], [6, 4, -4, 24], [-8, -10, -20, -2], [6, 4, 20, -6]];
    cracks.slice(0, Math.ceil(t * cracks.length)).forEach(([x0, y0, x1, y1]) => line(p, { x: at.x + x0 * size, y: at.y + y0 * size }, { x: at.x + x1 * size, y: at.y + y1 * size }, 2, 0xfcfcf4));
  });
  creature.sprite.clearTint();
  sfx('shatter');
  if (forced) void shakeScreen(scene, 4, 320);
  await creature.fx.draw(BLOOM_MS, (p, t) => {
    p.back(INK, 0.62 * (1 - t));
    p.front(forced ? 0xf4846a : 0xfcfcf4, t < 0.3 ? 0.9 * (1 - t / 0.3) : 0);
    // Anneaux du prisme, les uns dans les autres.
    colors.forEach((color, i) => {
      const u = clamp01(t * 1.3 - i * 0.05);
      if (u > 0 && u < 1) ring(p, at.x, at.y, easeOut(u) * 92, easeOut(u) * 62, color, 1 - u, 2);
    });
    for (const [k, color] of colors.entries()) gush(p, 'shard', t, at, { n: 3, reach: 74, gravity: 26, tint: color, spin: 5, salt: k * 3, from: k, to: k + Math.PI * 2 });
    gush(p, 'glint', clamp01(t * 1.2 - 0.15), at, { n: 12, reach: 48, tint: 0xfcfcf4, spin: 6 });
  });
}

/** L'Amplificateur se brise : éclats rouges et gris, puis une lueur douce (la créature est soulagée). */
export async function amplifierShatter(scene: Phaser.Scene, creature: FieldCreature): Promise<void> {
  const at = creature.center;
  sfx('shatter');
  await creature.fx.draw(700, (p, t) => {
    p.front(0xde4c46, t < 0.2 ? 0.5 * (1 - t / 0.2) : 0);
    gush(p, 'shard', t, at, { n: 10, reach: 52, gravity: 34, tint: 0xde4c46, spin: 6 });
    gush(p, 'shard', t, at, { n: 8, reach: 40, gravity: 38, tint: 0x9aa0b8, spin: 6, salt: 3 });
  });
  await wait(scene, 120);
  await creature.fx.draw(900, (p, t) => {
    const a = Math.sin(Math.PI * t);
    for (let k = 0; k < 3; k++) ring(p, at.x, at.y, 16 + k * 7 + t * 8, 14 + k * 6 + t * 7, 0xfcf2d0, a * (0.9 - k * 0.25), 2);
    for (let i = 0; i < 8; i++) p.sprite('glint', i + t * 8, at.x + (noise(i, 81) - 0.5) * 54, at.y + 20 - ((t + noise(i, 82)) % 1) * 46, { tint: 0xfce87c, alpha: a });
  });
}
