/**
 * La Sphère : lancer, ouverture, capture, secousses, réussite ou évasion, et sortie d'une créature
 * de l'équipe. Mêmes gestes en combat et à la Réserve Safari.
 */
import type Phaser from 'phaser';
import { sfx } from '../../systems/audio/player';
import type { FieldCreature } from './creature';
import { FX_TEXTURE } from './fx/catalogue';
import { ensureFxFrames } from './fx/paint';
import { FxPlayer } from './fx/player';
import { clamp01, dustOut, easeIn, easeOut, gush, ring, type Spot } from './fx/shapes';
import { animate, wait } from './timing';

const BALL = { closed: 'ball:0', left: 'ball:1', right: 'ball:2', open: 'ball:3', sealed: 'ball:4' } as const;
const RADIUS = 7;
const LIGHT = 0xfcf2d0;

function makeBall(scene: Phaser.Scene, at: Spot, depth: number): Phaser.GameObjects.Image {
  ensureFxFrames(scene);
  return scene.add.image(at.x, at.y, FX_TEXTURE, BALL.closed).setDepth(depth);
}

/** Position sur la grille : le dessin fait 15 px de côté, son centre tombe au milieu d'un pixel. */
const put = (ball: Phaser.GameObjects.Image, x: number, y: number) => ball.setPosition(Math.round(x) + 0.5, Math.round(y) + 0.5);

/** Vol en arc, en tournant par quarts de tour, avec un sillage. */
async function fly(scene: Phaser.Scene, ball: Phaser.GameObjects.Image, from: Spot, to: Spot, ms: number, arc: number): Promise<void> {
  const at = (t: number): Spot => ({ x: from.x + (to.x - from.x) * t, y: from.y + (to.y - from.y) * t - Math.sin(t * Math.PI) * arc });
  await new FxPlayer(scene).draw(ms, (p, t) => {
    const here = at(t);
    put(ball, here.x, here.y);
    ball.setRotation(Math.round(t * 8) * (Math.PI / 2));
    for (let i = 1; i <= 4; i++) {
      const u = t - i * 0.045;
      if (u > 0) p.rect(at(u).x - 1, at(u).y - 1, 3 - (i >> 1), 3 - (i >> 1), i % 2 ? 0x8cdaec : 0xfcfcf4, 0.8 - i * 0.16);
    }
  });
  ball.setRotation(0);
}

/** Envoi d'une créature : la Sphère vole jusqu'au socle, s'ouvre, et la créature en jaillit. */
export async function sendOut(scene: Phaser.Scene, creature: FieldCreature): Promise<void> {
  const { x, ground } = creature.spot;
  const from = creature.side === 'player' ? { x: -8, y: 66 } : { x: 248, y: 14 };
  const to = { x, y: ground - 14 };
  const ball = makeBall(scene, from, 705);
  sfx('throw');
  await fly(scene, ball, from, to, 380, 26);
  ball.setTexture(FX_TEXTURE, BALL.open);
  void new FxPlayer(scene).draw(360, (p, t) => {
    p.front(0xfcfcf4, t < 0.35 ? 0.5 * (1 - t / 0.35) : 0);
    gush(p, 'star', t, to, { n: 8, reach: 34, tint: 0xfce87c, spin: 4 });
  });
  await wait(scene, 60);
  ball.destroy();
  await creature.materialize();
}

/** Rayon de lumière en éventail entre la Sphère et la créature. */
function cone(scene: Phaser.Scene, ball: Spot, creature: FieldCreature, ms: number): Promise<void> {
  const { x, y } = creature.center;
  return new FxPlayer(scene).draw(ms, (p, t) => {
    const width = 26 * (1 - easeIn(t));
    const n = Math.round(Math.abs(y + 18 - ball.y));
    for (let i = 0; i < n; i += 1) {
      const k = i / n;
      const w = Math.max(1, 2 + width * k);
      p.rect(ball.x + (x - ball.x) * k - w, ball.y + i, w * 2, 1, i % 3 ? LIGHT : 0xfcfcf4, 0.5 * (1 - t * 0.6));
    }
  });
}

/** Lance une Sphère sur la créature : 0 à 3 secousses, puis capture (`onCaught`) ou évasion. */
export async function captureWith(scene: Phaser.Scene, foe: FieldCreature, shakes: number, caught: boolean, onCaught?: () => void): Promise<void> {
  const { x, ground } = foe.spot;
  const start = { x: 22, y: 104 };
  const open = { x, y: foe.spot.y - 24 };
  const ball = makeBall(scene, start, 700);
  sfx('throw');
  await fly(scene, ball, start, open, 560, 40);

  // Elle s'ouvre au-dessus de la créature, qui devient lumière et y est aspirée.
  ball.setTexture(FX_TEXTURE, BALL.open);
  foe.sprite.setTintFill(0xfcfcf4);
  void cone(scene, open, foe, 420);
  await wait(scene, 140);
  const from = { y: foe.sprite.y, scale: foe.sprite.scaleX };
  await animate(scene, 280, (t) => {
    const k = easeIn(t);
    foe.sprite.setScale(Math.max(0.06, from.scale * (1 - k))).setY(from.y + (open.y - from.y) * k);
  });
  foe.sprite.setVisible(false);
  foe.reset();
  ball.setTexture(FX_TEXTURE, BALL.closed);

  // Chute et trois rebonds, de plus en plus petits.
  const floor = ground - RADIUS;
  await animate(scene, 760, (t) => {
    const bounces = [[0, 0.34, floor - open.y], [0.34, 0.64, 13], [0.64, 0.84, 6], [0.84, 1.01, 2]] as const;
    const [a, b, h] = bounces.find(([, end]) => t < end) ?? bounces[3];
    const u = (t - a) / (b - a);
    put(ball, x, floor - (a === 0 ? h * (1 - u * u) : h * 4 * u * (1 - u)));
  });
  put(ball, x, floor);
  void new FxPlayer(scene).draw(320, (p, t) => dustOut(p, t, { x, y: ground }, 0xe4eaee, 4, 18));
  await wait(scene, 260);

  for (let i = 0; i < shakes; i++) await shake(scene, ball, { x, y: ground });

  if (caught) {
    await seal(scene, ball, { x, y: floor });
    onCaught?.();
    await wait(scene, 260);
    ball.destroy();
    return;
  }
  sfx('escape');
  ball.setTexture(FX_TEXTURE, BALL.open);
  void new FxPlayer(scene).draw(420, (p, t) => {
    p.front(0xfcfcf4, t < 0.3 ? 0.6 * (1 - t / 0.3) : 0);
    gush(p, 'shard', t, { x, y: floor }, { n: 9, reach: 36, gravity: 20, tint: 0x4eb2e2, spin: 4 });
  });
  await wait(scene, 60);
  ball.destroy();
  await foe.materialize();
}

/** Une secousse : la Sphère penche d'un côté, puis de l'autre. */
async function shake(scene: Phaser.Scene, ball: Phaser.GameObjects.Image, foot: Spot): Promise<void> {
  sfx('shake');
  const y = foot.y - RADIUS;
  for (const [frame, dx] of [[BALL.left, -2], [BALL.closed, 0], [BALL.right, 2], [BALL.closed, 0]] as const) {
    ball.setTexture(FX_TEXTURE, frame);
    put(ball, foot.x + dx, y);
    await wait(scene, 75);
  }
  await wait(scene, 280);
}

/** Capture réussie : la Sphère se scelle, une lueur l'entoure et trois étoiles s'envolent. */
async function seal(scene: Phaser.Scene, ball: Phaser.GameObjects.Image, at: Spot): Promise<void> {
  sfx('caught');
  ball.setTexture(FX_TEXTURE, BALL.sealed);
  await new FxPlayer(scene).draw(760, (p, t) => {
    ring(p, at.x, at.y, 6 + easeOut(t) * 24, 5 + easeOut(t) * 18, 0xfce87c, 1 - t, 2);
    for (const [i, dx] of [-20, 0, 20].entries()) {
      const u = clamp01(t * 1.25 - i * 0.08);
      if (u > 0 && u < 1) p.sprite('star', u * 5, at.x + dx * easeOut(u), at.y - Math.sin(u * Math.PI * 0.75) * 26, { tint: 0xf8b242, alpha: Math.min(1, (1 - u) * 4) });
    }
    gush(p, 'glint', clamp01(t * 1.4 - 0.2), at, { n: 9, reach: 24, tint: 0xfcf2d0, spin: 6 });
  });
}
