/**
 * Passage de la carte au combat : deux éclairs, l'écran se ferme, puis l'écran de combat s'ouvre avec
 * le même motif.
 *   slats  : damier de losanges qui grandissent depuis le centre (rencontre sauvage) ;
 *   iris   : les deux moitiés d'une Sphère géante se referment (dresseur) ;
 *   shards : éclats de prisme qui couvrent l'écran (Champions, Éclipse, légendaires).
 * Tout est dessiné ligne par ligne, sur la grille de pixels du jeu.
 */
import type Phaser from 'phaser';
import { PALETTE, VIEW_HEIGHT, VIEW_WIDTH } from '../../config';
import { animate } from '../../ui/battle/timing';

export type TransitionKind = 'slats' | 'iris' | 'shards';

const DEPTH = 1200;
const CX = VIEW_WIDTH / 2;
const CY = VIEW_HEIGHT / 2;
const PRISM = [0xde4c46, 0xec7a30, 0xf8b242, 0x6ab658, 0x4eb2e2, 0x3482ca, 0x7e52b6] as const;
const CLOSE_MS: Record<TransitionKind, number> = { slats: 460, iris: 420, shards: 620 };
const OPEN_MS: Record<TransitionKind, number> = { slats: 420, iris: 420, shards: 480 };

type G = Phaser.GameObjects.Graphics;
const box = (g: G, color: number, x: number, y: number, w: number, h: number) => void (w > 0 && h > 0 && g.fillStyle(color, 1).fillRect(x, y, w, h));

/** Rideau plus ou moins fermé : 0 (ouvert) à 1 (écran couvert). */
export function drawCurtain(g: G, kind: TransitionKind, t: number): void {
  g.clear();
  if (t <= 0) return;
  if (kind === 'slats') drawDiamonds(g, t);
  else if (kind === 'iris') drawSphere(g, t);
  else drawShards(g, t);
}

/**
 * Joue la fermeture ; renvoie de quoi retirer le rideau une fois l'écran de combat affiché.
 * `rate` : vitesse des animations (options).
 */
export async function playBattleTransition(scene: Phaser.Scene, kind: TransitionKind, rate: number): Promise<() => void> {
  const g = scene.add.graphics().setDepth(DEPTH);
  await animate(scene, 380 / rate, (t) => {
    g.clear();
    g.fillStyle(t < 0.5 ? PALETTE.panel : PALETTE.dark, Math.abs(Math.sin(t * Math.PI * 2)) * 0.8);
    g.fillRect(0, 0, VIEW_WIDTH, VIEW_HEIGHT);
  });
  await animate(scene, CLOSE_MS[kind] / rate, (t) => drawCurtain(g, kind, t));
  return () => g.destroy();
}

/** Ouverture, jouée par l'écran de combat (son horloge suit déjà la vitesse choisie). */
export async function openBattleCurtain(scene: Phaser.Scene, kind: TransitionKind): Promise<void> {
  const g = scene.add.graphics().setDepth(DEPTH);
  await animate(scene, OPEN_MS[kind], (t) => drawCurtain(g, kind, 1 - t));
  g.destroy();
}

// --- Losanges -------------------------------------------------------------------------------------

const CELL = 20;

function drawDiamonds(g: G, t: number): void {
  for (let cy = 0; cy <= VIEW_HEIGHT / CELL; cy++) {
    for (let cx = 0; cx <= VIEW_WIDTH / CELL; cx++) {
      const x = cx * CELL;
      const y = cy * CELL;
      // Les losanges du centre s'ouvrent les premiers.
      const delay = (Math.hypot(x - CX, y - CY) / Math.hypot(CX, CY)) * 0.45;
      const r = Math.round(Math.max(0, Math.min(1, (t - delay) / 0.55)) * CELL);
      if (r <= 0) continue;
      if (r >= CELL) {
        box(g, PALETTE.dark, x - CELL / 2, y - CELL / 2, CELL, CELL);
        continue;
      }
      for (let j = -r; j <= r; j++) {
        const w = r - Math.abs(j);
        box(g, w < r && w > 0 && r < CELL * 0.8 ? 0x2a6a46 : PALETTE.dark, x - w, y + j, w * 2, 1);
        box(g, PALETTE.dark, x - w + 1, y + j, w * 2 - 2, 1);
      }
    }
  }
}

// --- Sphère géante --------------------------------------------------------------------------------

/** Bords supérieur et inférieur de la bande dorée, et rayon du bouton central. */
const BAND = 9;
const BUTTON = 22;

function drawSphere(g: G, t: number): void {
  // Les moitiés accélèrent, puis claquent.
  const gap = Math.round((1 - t * t) * (CY + BUTTON + 4));
  for (const side of [-1, 1] as const) {
    const edge = CY + side * gap;
    const top = side < 0 ? edge - VIEW_HEIGHT : edge;
    box(g, side < 0 ? 0x48906e : 0x2a6c5a, 0, top, VIEW_WIDTH, VIEW_HEIGHT);
    // Courbure : bandes plus claires en haut, plus sombres en bas.
    for (let k = 0; k < 4; k++) box(g, side < 0 ? 0x80b892 : 0x1c4c4a, 0, edge + side * (26 + k * 13), VIEW_WIDTH, k + 1);
    box(g, 0xf8b242, 0, side < 0 ? edge - BAND : edge, VIEW_WIDTH, BAND);
    box(g, side < 0 ? 0xfce87c : 0xb0441e, 0, side < 0 ? edge - BAND : edge + BAND - 2, VIEW_WIDTH, 2);
    box(g, PALETTE.dark, 0, side < 0 ? edge - BAND - 2 : edge + BAND, VIEW_WIDTH, 2);
    // Demi-bouton.
    for (let j = 0; j < BUTTON; j++) {
      const w = Math.round(Math.sqrt(BUTTON * BUTTON - j * j));
      const y = side < 0 ? edge - 1 - j : edge + j;
      box(g, PALETTE.dark, CX - w, y, w * 2, 1);
      const inner = Math.round(Math.sqrt(Math.max(0, (BUTTON - 3) ** 2 - j * j)));
      if (j < BUTTON - 3) box(g, side < 0 ? 0xfcfcf4 : 0xc2cad8, CX - inner, y, inner * 2, 1);
      const core = Math.round(Math.sqrt(Math.max(0, 11 * 11 - j * j)));
      if (j < 11) box(g, 0xf8b242, CX - core, y, core * 2, 1);
      const heart = Math.round(Math.sqrt(Math.max(0, 7 * 7 - j * j)));
      if (j < 7) box(g, side < 0 ? 0xfce87c : 0xec7a30, CX - heart, y, heart * 2, 1);
    }
  }
}

// --- Éclats de prisme -----------------------------------------------------------------------------

const SHARDS = 14;
const FAR = 190;
/** Hauteur d'une ligne d'éclat (px). */
const ROW = 2;

type Pt = readonly [number, number];

/** Triangle plein, par lignes de `ROW` pixels. */
function triangle(g: G, color: number, a: Pt, b: Pt, c: Pt): void {
  const top = Math.max(0, Math.floor(Math.min(a[1], b[1], c[1]) / ROW) * ROW);
  const bottom = Math.min(VIEW_HEIGHT, Math.max(a[1], b[1], c[1]));
  g.fillStyle(color, 1);
  for (let y = top; y < bottom; y += ROW) {
    const m = y + ROW / 2;
    let from = Infinity;
    let to = -Infinity;
    for (const [p, q] of [[a, b], [b, c], [c, a]] as const) {
      if ((p[1] <= m) === (q[1] <= m)) continue;
      const x = p[0] + ((m - p[1]) / (q[1] - p[1])) * (q[0] - p[0]);
      from = Math.min(from, x);
      to = Math.max(to, x);
    }
    const x0 = Math.max(0, Math.floor(from));
    const x1 = Math.min(VIEW_WIDTH, Math.ceil(to));
    if (x1 > x0) g.fillRect(x0, y, x1 - x0, ROW);
  }
}

/** Les éclats partent des bords et se rejoignent au centre, liserés aux couleurs du prisme. */
function drawShards(g: G, t: number): void {
  if (t >= 1) return box(g, PALETTE.dark, 0, 0, VIEW_WIDTH, VIEW_HEIGHT);
  for (let i = 0; i < SHARDS; i++) {
    const local = Math.max(0, Math.min(1, t * 1.6 - ((i * 5) % SHARDS) * (0.6 / SHARDS)));
    if (local <= 0) continue;
    const a = (i / SHARDS) * Math.PI * 2;
    const b = ((i + 1) / SHARDS) * Math.PI * 2;
    const m = (a + b) / 2;
    const tip = FAR * (1 - local);
    const at = (angle: number, r: number): Pt => [CX + Math.cos(angle) * r, CY + Math.sin(angle) * r];
    triangle(g, 0xfcfcf4, at(m, tip), at(a, FAR), at(b, FAR));
    triangle(g, PRISM[i % PRISM.length]!, at(m, tip + 5), at(a, FAR), at(b, FAR));
    triangle(g, PALETTE.dark, at(m, tip + 14), at(a, FAR), at(b, FAR));
  }
}
