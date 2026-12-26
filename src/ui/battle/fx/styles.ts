/**
 * Un effet par type d'attaque, en trois versions : physique (au contact), spéciale (à distance) et
 * statut (autour de la créature visée). Chaque effet est une fonction du temps, de 0 à 1 ; il dessine
 * dans l'espace de la scène : `from` (lanceur), `to` (cible), `dir` (sens de l'attaque).
 */
import type { MoveCategory, TypeId } from '../../../data/schema';
import type { FxPaint } from './paint';
import {
  beam,
  clamp01,
  dustOut,
  easeIn,
  easeOut,
  gush,
  hitStar,
  lerp,
  line,
  noise,
  orbit,
  ring,
  risingLines,
  span,
  stream,
  strikeDown,
  type Spot,
} from './shapes';

export interface FxScene {
  from: Spot;
  to: Spot;
  dir: 1 | -1;
}

export interface FxScript {
  /** Durée (ms, vitesse normale). */
  ms: number;
  /** Instant du contact, de 0 à 1 : la cible tressaille. */
  hit: number;
  /** Secousse de l'écran au contact (px). */
  shake?: number;
  draw(p: FxPaint, t: number, s: FxScene): void;
}

const WHITE = 0xfcfcf4;
const INK = 0x1a1628;
/** Pieds d'une créature, sous son centre. */
const feet = (s: Spot): Spot => ({ x: s.x, y: s.y + 23 });
const near = (s: Spot, dx: number, dy: number): Spot => ({ x: s.x + dx, y: s.y + dy });

const physical = (ms: number, hit: number, draw: FxScript['draw'], shake?: number): FxScript => ({ ms, hit, draw, ...(shake ? { shake } : {}) });

/** Balafres croisées à la couleur du type. */
const cuts = (tint: number, sprite: 'slash' | 'claw', double: boolean): FxScript['draw'] => (p, t, s) => {
  const first = span(t, 0.05, 0.5);
  if (first > 0 && first < 1) p.sprite(sprite, first * 4, s.to.x, s.to.y, { tint, flipX: s.dir < 0 });
  const second = span(t, 0.35, 0.8);
  if (double && second > 0 && second < 1) p.sprite(sprite, second * 4, s.to.x, s.to.y, { tint, flipX: s.dir > 0 });
};

/** Mâchoires qui se referment. */
const bite = (tint: number): FxScript['draw'] => (p, t, s) => {
  const close = t < 0.4 ? easeIn(span(t, 0.05, 0.4)) : 1;
  const alpha = Math.min(1, t * 8, (0.78 - t) * 8);
  if (alpha <= 0) return;
  const gap = lerp(26, 5, close);
  p.sprite('fangs', 0, s.to.x, s.to.y - gap, { tint, alpha });
  p.sprite('fangs', 0, s.to.x, s.to.y + gap, { tint, alpha, flipY: true });
};

/** Projectile avec sa traînée ; renvoie sa position. */
const shot = (p: FxPaint, t: number, s: FxScene, tint: number, scale: 1 | 2 = 1, arc = 0): void => {
  if (t <= 0 || t >= 1) return;
  const at = (u: number): Spot => ({ x: lerp(s.from.x, s.to.x, u), y: lerp(s.from.y, s.to.y, u) - Math.sin(u * Math.PI) * arc });
  for (let i = 4; i >= 1; i--) {
    const u = t - i * 0.05;
    if (u > 0) p.sprite('orb', i, at(u).x, at(u).y, { tint, alpha: 0.5 - i * 0.1 });
  }
  p.sprite('orb', Math.floor(t * 20), at(t).x, at(t).y, { tint, scale });
};

export const TYPE_FX: Record<TypeId, Record<MoveCategory, FxScript>> = {
  // --- Normal : choc blanc, ondes, éclats ---------------------------------------------------------
  normal: {
    physical: physical(420, 0.15, (p, t, s) => {
      hitStar(p, span(t, 0.05, 0.7), s.to, 0xfce87c, 1);
      gush(p, 'glint', span(t, 0.15, 1), s.to, { n: 7, reach: 32, tint: WHITE });
    }),
    special: {
      ms: 760,
      hit: 0.6,
      draw(p, t, s) {
        for (let i = 0; i < 4; i++) {
          const u = span(t, i * 0.12, i * 0.12 + 0.5);
          if (u > 0 && u < 1) ring(p, lerp(s.from.x, s.to.x, u), lerp(s.from.y, s.to.y, u), 5 + u * 13, 7 + u * 15, i % 2 ? 0xfce87c : WHITE, 1 - u * 0.4, 2);
        }
        hitStar(p, span(t, 0.62, 1), s.to, 0xfcf2d0);
      },
    },
    status: {
      ms: 620,
      hit: 0.5,
      draw(p, t, s) {
        orbit(p, 'glint', t, s.to, { n: 6, rx: 27, ry: 20, turns: 0.6, rise: 16, tint: 0xfce87c });
        ring(p, s.to.x, s.to.y + 20, 8 + t * 26, 3 + t * 8, WHITE, 1 - t);
      },
    },
  },
  // --- Feu ---------------------------------------------------------------------------------------
  fire: {
    physical: physical(560, 0.2, (p, t, s) => {
      hitStar(p, span(t, 0.08, 0.6), s.to, 0xf8b242);
      const u = span(t, 0.12, 1);
      for (let i = 0; i < 7; i++) {
        const a = (i / 7) * Math.PI * 2;
        const r = 8 + easeOut(u) * 17;
        if (u > 0 && u < 1) p.sprite('flame', i + t * 14, s.to.x + Math.cos(a) * r, s.to.y + Math.sin(a) * r * 0.8 - u * 8, { alpha: u > 0.7 ? (1 - u) / 0.3 : 1 });
      }
    }),
    special: {
      ms: 980,
      hit: 0.5,
      draw(p, t, s) {
        p.back(0x6c1c3c, Math.sin(Math.PI * t) * 0.35);
        stream(p, 'flame', span(t, 0, 0.85), s.from, s.to, { n: 18, spread: 26, spin: 20 });
        const u = span(t, 0.42, 1);
        // Le brasier prend au pied de la cible.
        if (u > 0) for (let i = 0; i < 6; i++) p.sprite('flame', i + t * 18, s.to.x - 22 + i * 9, s.to.y + 14 - (i % 2) * 5 - u * 5, { alpha: Math.min(1, (1 - u) * 3) });
      },
    },
    status: {
      ms: 760,
      hit: 0.5,
      draw(p, t, s) {
        orbit(p, 'flame', t, s.to, { n: 5, rx: 26, ry: 15, turns: 1, rise: 10, spin: 14 });
        p.back(0xec7a30, Math.sin(Math.PI * t) * 0.16);
      },
    },
  },
  // --- Eau ---------------------------------------------------------------------------------------
  water: {
    physical: physical(560, 0.2, (p, t, s) => {
      const u = span(t, 0.1, 0.85);
      if (u > 0 && u < 1) p.sprite('splash', u * 4, s.to.x, s.to.y + 12, { scale: u < 0.5 ? 2 : 1 });
      gush(p, 'drop', span(t, 0.12, 1), s.to, { n: 11, reach: 34, gravity: 26, from: -Math.PI, to: 0 });
    }),
    special: {
      ms: 940,
      hit: 0.4,
      shake: 1,
      draw(p, t, s) {
        p.back(0x1c2c66, Math.sin(Math.PI * t) * 0.3);
        beam(p, t, s.from, s.to, 8, [0x24529c, 0x4eb2e2, 0xd0f4f4]);
        for (let i = 0; i < 9; i++) {
          const u = (t * 2.4 + i / 9) % 1;
          if (t > 0.1 && t < 0.8) p.sprite('drop', i, lerp(s.from.x, s.to.x, u), lerp(s.from.y, s.to.y, u) + (noise(i) - 0.5) * 22);
        }
        const u = span(t, 0.32, 1);
        if (u > 0 && u < 1) p.sprite('splash', u * 4, s.to.x, s.to.y + 10, { flipX: s.dir < 0 });
      },
    },
    status: {
      ms: 760,
      hit: 0.5,
      draw(p, t, s) {
        for (let i = 0; i < 9; i++) {
          const u = (t * 1.3 + noise(i, 2)) % 1;
          p.sprite('drop', i, s.to.x + (noise(i, 3) - 0.5) * 54, s.to.y - 30 + u * 54, { alpha: Math.sin(Math.PI * t) });
        }
        for (let k = 0; k < 3; k++) ring(p, s.to.x, feet(s.to).y, ((t * 1.2 + k / 3) % 1) * 32, ((t * 1.2 + k / 3) % 1) * 9, 0x8cdaec, Math.sin(Math.PI * t));
      },
    },
  },
  // --- Plante ------------------------------------------------------------------------------------
  grass: {
    physical: physical(520, 0.22, (p, t, s) => {
      cuts(0x9ad068, 'slash', true)(p, t, s);
      gush(p, 'leaf', span(t, 0.18, 1), s.to, { n: 10, reach: 36, gravity: 10, spin: 9 });
    }),
    special: {
      ms: 980,
      hit: 0.55,
      draw(p, t, s) {
        p.back(0x1c4440, Math.sin(Math.PI * t) * 0.32);
        stream(p, 'leaf', span(t, 0, 0.9), s.from, s.to, { n: 24, spread: 30, wave: 9, spin: 22 });
        ring(p, s.to.x, s.to.y, 30 * span(t, 0.5, 1), 24 * span(t, 0.5, 1), 0xd2ea90, 1 - span(t, 0.5, 1), 2);
      },
    },
    status: {
      ms: 820,
      hit: 0.5,
      draw(p, t, s) {
        // Pollen qui tombe en nuage, et feuilles qui tournent.
        for (let i = 0; i < 26; i++) {
          const u = span(t, noise(i, 6) * 0.4, noise(i, 6) * 0.4 + 0.6);
          if (u > 0 && u < 1) p.rect(s.to.x + (noise(i, 7) - 0.5) * 58 + Math.sin(u * 7 + i) * 3, s.to.y - 32 + u * 56, i % 3 ? 1 : 2, i % 3 ? 1 : 2, i % 2 ? 0xd2ea90 : 0xfce87c, Math.sin(Math.PI * u));
        }
        orbit(p, 'leaf', t, s.to, { n: 4, rx: 28, ry: 12, turns: 0.8, rise: -14, spin: 10 });
      },
    },
  },
  // --- Électrique --------------------------------------------------------------------------------
  electric: {
    physical: physical(500, 0.18, (p, t, s) => {
      hitStar(p, span(t, 0.05, 0.6), s.to, 0xfce87c);
      if (t < 0.85) for (let i = 0; i < 6; i++) p.sprite('spark', Math.floor(t * 24) + i, s.to.x + (noise(i, Math.floor(t * 12)) - 0.5) * 52, s.to.y + (noise(i, 50 + Math.floor(t * 12)) - 0.5) * 46, { tint: i % 2 ? 0xfce87c : 0xf8b242 });
    }),
    special: {
      ms: 860,
      hit: 0.34,
      shake: 2,
      draw(p, t, s) {
        p.back(INK, Math.sin(Math.PI * Math.min(1, t * 1.1)) * 0.5);
        const step = Math.floor(t * 14);
        const on = [3, 4, 6, 8, 9].includes(step);
        if (on) strikeDown(p, step, s.to.x + ((step * 7) % 15) - 7, s.to.y + 20);
        if (step === 3 || step === 8) p.front(WHITE, 0.55);
        if (t > 0.3 && t < 0.92) for (let i = 0; i < 5; i++) p.sprite('spark', step + i, s.to.x + (noise(i, step) - 0.5) * 56, feet(s.to).y - noise(i, 90 + step) * 18, { tint: 0xfce87c });
      },
    },
    status: {
      ms: 720,
      hit: 0.6,
      draw(p, t, s) {
        for (let i = 0; i < 3; i++) {
          const u = span(t, i * 0.14, i * 0.14 + 0.5);
          if (u > 0 && u < 1 && (s.from.x !== s.to.x)) ring(p, lerp(s.from.x, s.to.x, u), lerp(s.from.y, s.to.y, u), 7, 9, 0xfce87c, 1, 2);
        }
        const step = Math.floor(t * 16);
        if (t > 0.3) for (let i = 0; i < 6; i++) p.sprite('spark', step + i, s.to.x + Math.cos(i * 1.05 + step) * 26, s.to.y + Math.sin(i * 1.05 + step) * 21, { tint: i % 2 ? 0xfce87c : 0xf8b242, alpha: Math.min(1, (1 - t) * 5) });
      },
    },
  },
  // --- Glace -------------------------------------------------------------------------------------
  ice: {
    physical: physical(560, 0.22, (p, t, s) => {
      hitStar(p, span(t, 0.05, 0.55), s.to, 0x8cdaec);
      const u = span(t, 0.12, 0.95);
      if (u > 0 && u < 1) for (const [i, dx] of [-20, 0, 20].entries()) p.sprite('crystal', Math.min(2, u * 7 - i * 0.6), s.to.x + dx, s.to.y + 12, { alpha: Math.min(1, (1 - u) * 4), flipX: i === 2 });
      gush(p, 'shard', span(t, 0.45, 1), s.to, { n: 8, reach: 36, gravity: 14, tint: 0xd0f4f4, spin: 4 });
    }),
    special: {
      ms: 1020,
      hit: 0.4,
      draw(p, t, s) {
        p.back(0x24529c, Math.sin(Math.PI * t) * 0.28);
        beam(p, span(t, 0, 0.75), s.from, s.to, 5, [0x3482ca, 0x8cdaec, WHITE]);
        stream(p, 'flake', span(t, 0.05, 0.85), s.from, s.to, { n: 12, spread: 34, spin: 4 });
        const u = span(t, 0.36, 1);
        if (u > 0 && u < 1) for (const [i, dx] of [-22, -8, 8, 22].entries()) p.sprite('crystal', Math.min(2, u * 8 - i * 0.5), s.to.x + dx, s.to.y + 12, { alpha: Math.min(1, (1 - u) * 5), flipX: i > 1 });
      },
    },
    status: {
      ms: 860,
      hit: 0.5,
      draw(p, t, s) {
        orbit(p, 'flake', t, s.to, { n: 7, rx: 29, ry: 18, turns: 0.7, rise: -18, spin: 2 });
        p.back(0xd0f4f4, Math.sin(Math.PI * t) * 0.22);
      },
    },
  },
  // --- Combat ------------------------------------------------------------------------------------
  fighting: {
    physical: physical(560, 0.2, (p, t, s) => {
      // Trois coups : milieu, haut, bas.
      for (const [i, [dx, dy]] of ([[0, 0], [-11, -13], [10, 9]] as const).entries()) {
        const u = span(t, i * 0.24, i * 0.24 + 0.36);
        if (u <= 0 || u >= 1) continue;
        const at = near(s.to, dx, dy);
        hitStar(p, u, at, 0xf4846a);
        p.sprite('fist', 0, at.x - s.dir * (1 - easeOut(clamp01(u * 3))) * 20, at.y, { flipX: s.dir < 0, alpha: Math.min(1, (1 - u) * 3) });
      }
    }, 1),
    special: {
      ms: 860,
      hit: 0.62,
      shake: 2,
      draw(p, t, s) {
        const grow = span(t, 0, 0.3);
        if (t < 0.3) {
          p.sprite('orb', t * 20, s.from.x, s.from.y, { tint: 0x8cdaec, scale: grow > 0.6 ? 2 : 1 });
          ring(p, s.from.x, s.from.y, 30 * (1 - grow), 30 * (1 - grow), 0xd0f4f4, grow, 1);
        }
        shot(p, span(t, 0.3, 0.64), s, 0x4eb2e2, 2);
        hitStar(p, span(t, 0.62, 1), s.to, 0xd0f4f4, 2);
      },
    },
    status: {
      ms: 700,
      hit: 0.5,
      draw(p, t, s) {
        risingLines(p, t, s.to, 0xde4c46, 0xf8b242, 18, 28);
        ring(p, s.to.x, feet(s.to).y, 14 + t * 22, 4 + t * 6, 0xf4846a, 1 - t, 2);
      },
    },
  },
  // --- Poison ------------------------------------------------------------------------------------
  poison: {
    physical: physical(560, 0.22, (p, t, s) => {
      const u = span(t, 0.08, 0.85);
      if (u > 0 && u < 1) p.sprite('splat', u < 0.25 ? 0 : 1, s.to.x, s.to.y, { alpha: Math.min(1, (1 - u) * 3) });
      gush(p, 'sludge', span(t, 0.1, 0.9), s.to, { n: 7, reach: 32, gravity: 24, spin: 6 });
      gush(p, 'bubble', span(t, 0.25, 1), s.to, { n: 5, reach: 24, gravity: -14, salt: 5 });
    }),
    special: {
      ms: 980,
      hit: 0.52,
      draw(p, t, s) {
        for (let i = 0; i < 6; i++) {
          const u = span(t, i * 0.07, i * 0.07 + 0.45);
          if (u <= 0 || u >= 1) continue;
          p.sprite('sludge', i + t * 12, lerp(s.from.x, s.to.x, u) + (noise(i) - 0.5) * 16 * u, lerp(s.from.y, s.to.y, u) - Math.sin(u * Math.PI) * (20 + i * 4));
        }
        const v = span(t, 0.48, 1);
        if (v > 0 && v < 1) p.sprite('splat', v < 0.25 ? 0 : 1, s.to.x, s.to.y + 6, { alpha: Math.min(1, (1 - v) * 3) });
        gush(p, 'bubble', v, s.to, { n: 9, reach: 30, gravity: -18, spin: 3 });
      },
    },
    status: {
      ms: 880,
      hit: 0.5,
      draw(p, t, s) {
        // Nappe de gaz qui roule sur la cible.
        for (let i = 0; i < 9; i++) {
          const u = span(t, noise(i, 1) * 0.35, noise(i, 1) * 0.35 + 0.65);
          if (u > 0 && u < 1) p.sprite('puff', u * 4, s.to.x + (noise(i, 2) - 0.5) * 54 + Math.sin(u * 5 + i) * 4, s.to.y + 18 - noise(i, 3) * 34 - u * 8, { tint: i % 2 ? 0xae84de : 0x7e52b6, alpha: Math.sin(Math.PI * u) * 0.85 });
        }
      },
    },
  },
  // --- Sol ---------------------------------------------------------------------------------------
  ground: {
    physical: physical(600, 0.2, (p, t, s) => {
      gush(p, 'clod', span(t, 0.08, 1), feet(s.to), { n: 10, reach: 40, gravity: 30, from: -Math.PI, to: 0, spin: 5 });
      dustOut(p, span(t, 0.1, 0.9), feet(s.to), 0xd4a874, 8, 38);
    }, 3),
    special: {
      ms: 980,
      hit: 0.6,
      shake: 3,
      draw(p, t, s) {
        // La secousse court au sol, puis les pics jaillissent sous la cible.
        const a = feet(s.from);
        const b = feet(s.to);
        for (let i = 0; i < 6; i++) {
          const u = span(t, i * 0.08, i * 0.08 + 0.3);
          const k = (i + 0.5) / 6;
          if (u > 0 && u < 1) p.sprite('puff', u * 4, lerp(a.x, b.x, k), lerp(a.y, b.y, k), { tint: 0xc0925a });
        }
        const v = span(t, 0.5, 1);
        if (v > 0 && v < 1) for (const [i, dx] of [-20, 20, 0].entries()) p.sprite('spike', Math.min(2, v * 9 - i), s.to.x + dx, b.y - 8 + easeIn(span(v, 0.7, 1)) * 12, { alpha: Math.min(1, (1 - v) * 5) });
        gush(p, 'clod', span(t, 0.55, 1), b, { n: 8, reach: 36, gravity: 26, from: -Math.PI, to: 0, spin: 5 });
      },
    },
    status: {
      ms: 820,
      hit: 0.5,
      draw(p, t, s) {
        for (let i = 0; i < 26; i++) {
          const u = (t * 1.6 + noise(i, 4)) % 1;
          const a = u * Math.PI * 4 + i;
          p.rect(s.to.x + Math.cos(a) * (10 + u * 20), feet(s.to).y - u * 50 + Math.sin(a) * 5, 2, 1, i % 3 ? 0xe0bc78 : 0xc0925a, Math.sin(Math.PI * t));
        }
        dustOut(p, t, feet(s.to), 0xe0bc78, 6, 30);
      },
    },
  },
  // --- Vol ---------------------------------------------------------------------------------------
  flying: {
    physical: physical(500, 0.2, (p, t, s) => {
      cuts(0xccd8e0, 'slash', false)(p, t, s);
      hitStar(p, span(t, 0.2, 0.7), s.to, 0x4eb2e2);
      gush(p, 'feather', span(t, 0.18, 1), s.to, { n: 9, reach: 34, gravity: 14, spin: 4 });
    }),
    special: {
      ms: 880,
      hit: 0.5,
      draw(p, t, s) {
        for (let i = 0; i < 5; i++) {
          const u = span(t, i * 0.1, i * 0.1 + 0.42);
          if (u <= 0 || u >= 1) continue;
          p.sprite('crescent', i, lerp(s.from.x, s.to.x, u), lerp(s.from.y, s.to.y, u) + (i - 2) * 7 * Math.sin(u * Math.PI), { tint: i % 2 ? 0xccd8e0 : 0x4eb2e2, flipX: s.dir < 0 });
        }
        for (let i = 0; i < 10; i++) {
          const u = (t * 2 + noise(i, 6)) % 1;
          const y = 14 + noise(i, 7) * 92;
          line(p, { x: s.dir > 0 ? u * 280 - 30 : 270 - u * 280, y }, { x: (s.dir > 0 ? u * 280 - 30 : 270 - u * 280) + 16, y }, 1, WHITE, Math.sin(Math.PI * t) * 0.7);
        }
        hitStar(p, span(t, 0.5, 1), s.to, 0x4eb2e2);
      },
    },
    status: {
      ms: 760,
      hit: 0.5,
      draw(p, t, s) {
        orbit(p, 'feather', t, s.to, { n: 6, rx: 29, ry: 14, turns: 1.2, rise: 22, spin: 6 });
        for (let k = 0; k < 3; k++) ring(p, s.to.x, s.to.y + 20 - ((t + k / 3) % 1) * 44, 26, 7, 0xccd8e0, Math.sin(Math.PI * t) * 0.7);
      },
    },
  },
  // --- Psy ---------------------------------------------------------------------------------------
  psychic: {
    physical: physical(520, 0.3, (p, t, s) => {
      for (let k = 0; k < 3; k++) {
        const u = span(t, k * 0.12, k * 0.12 + 0.4);
        if (u > 0 && u < 1) ring(p, s.to.x, s.to.y, 38 * (1 - u), 32 * (1 - u), k % 2 ? 0xdec0f4 : 0xee86a6, u, 2);
      }
      hitStar(p, span(t, 0.35, 0.95), s.to, 0xfcc6ce);
    }),
    special: {
      ms: 980,
      hit: 0.5,
      draw(p, t, s) {
        p.back(0x523484, Math.sin(Math.PI * t) * 0.45);
        for (let k = 0; k < 6; k++) {
          const u = span(t, k * 0.09, k * 0.09 + 0.45);
          if (u <= 0 || u >= 1) continue;
          const wave = Math.sin(t * 24 + k) * 2;
          ring(p, lerp(s.from.x, s.to.x, u), lerp(s.from.y, s.to.y, u), 6 + u * 17 + wave, 9 + u * 17 - wave, k % 2 ? 0xee86a6 : 0xdec0f4, 1 - u * 0.3, 2);
        }
        const v = span(t, 0.5, 1);
        for (let k = 0; k < 3; k++) ring(p, s.to.x, s.to.y, (v * 40 + k * 7) * (v < 1 ? 1 : 0), (v * 32 + k * 6) * (v < 1 ? 1 : 0), 0xfcc6ce, (1 - v) * (v > 0 ? 1 : 0), 1);
      },
    },
    status: {
      ms: 860,
      hit: 0.55,
      draw(p, t, s) {
        const open = span(t, 0.05, 0.25);
        if (t < 0.9) p.sprite('eye', open < 1 ? open * 1.9 : t > 0.6 ? 2 : 1, s.to.x, s.to.y - 34, { alpha: Math.min(1, (0.9 - t) * 6) });
        for (let k = 0; k < 3; k++) {
          const u = (t * 1.4 + k / 3) % 1;
          ring(p, s.to.x, s.to.y, 10 + u * 24, 8 + u * 20, k % 2 ? 0xee86a6 : 0xae84de, (1 - u) * Math.sin(Math.PI * t), 1);
        }
      },
    },
  },
  // --- Insecte -----------------------------------------------------------------------------------
  bug: {
    physical: physical(520, 0.35, (p, t, s) => {
      bite(0xd2ea90)(p, t, s);
      hitStar(p, span(t, 0.36, 0.85), s.to, 0x9ad068);
      gush(p, 'bug', span(t, 0.4, 1), s.to, { n: 6, reach: 34, spin: 12 });
    }),
    special: {
      ms: 960,
      hit: 0.55,
      draw(p, t, s) {
        stream(p, 'bug', span(t, 0, 0.9), s.from, s.to, { n: 20, spread: 34, wave: 8, spin: 30 });
        const v = span(t, 0.45, 1);
        if (v > 0 && v < 1) for (let i = 0; i < 9; i++) p.sprite('bug', i + t * 30, s.to.x + Math.cos(t * 17 + i * 0.7) * (22 - i), s.to.y + Math.sin(t * 13 + i) * 20, { alpha: Math.min(1, (1 - v) * 4) });
      },
    },
    status: {
      ms: 820,
      hit: 0.5,
      draw(p, t, s) {
        if (s.from.x !== s.to.x) for (let k = -1; k <= 1; k++) line(p, s.from, { x: lerp(s.from.x, s.to.x, span(t, 0, 0.35)), y: lerp(s.from.y, s.to.y + k * 12, span(t, 0, 0.35)) }, 1, WHITE, t < 0.55 ? 1 : 0);
        const u = span(t, 0.28, 1);
        if (u > 0) p.sprite('web', 0, s.to.x, s.to.y, { alpha: Math.min(1, u * 5, (1 - u) * 4), scale: u < 0.15 ? 1 : 2 });
      },
    },
  },
  // --- Roche -------------------------------------------------------------------------------------
  rock: {
    physical: physical(540, 0.22, (p, t, s) => {
      const u = span(t, 0, 0.24);
      if (t < 0.3) p.sprite('rock', t * 20, lerp(s.to.x - s.dir * 34, s.to.x, u), lerp(s.to.y - 24, s.to.y, easeIn(u)), { scale: 1 });
      hitStar(p, span(t, 0.2, 0.7), s.to, 0xe0bc78);
      gush(p, 'pebble', span(t, 0.22, 1), s.to, { n: 12, reach: 36, gravity: 32, spin: 4 });
    }, 2),
    special: {
      ms: 980,
      hit: 0.45,
      shake: 3,
      draw(p, t, s) {
        for (let i = 0; i < 7; i++) {
          const u = span(t, i * 0.09, i * 0.09 + 0.3);
          const x = s.to.x + (noise(i, 12) - 0.5) * 56;
          const y = feet(s.to).y - 5 - noise(i, 13) * 10;
          if (u > 0 && u < 1) p.sprite('rock', i + t * 12, x, lerp(-14, y, easeIn(u)));
          gush(p, 'pebble', span(t, i * 0.09 + 0.3, i * 0.09 + 0.6), { x, y }, { n: 4, reach: 14, gravity: 8, from: -Math.PI, to: 0 });
        }
        dustOut(p, span(t, 0.4, 1), feet(s.to), 0xd4a874, 8, 36);
      },
    },
    status: {
      ms: 760,
      hit: 0.5,
      draw(p, t, s) {
        orbit(p, 'rock', t, s.to, { n: 5, rx: 30, ry: 12, turns: 0.9, rise: 6, spin: 5 });
        risingLines(p, t, s.to, 0xc0925a, 0xf4dca2, 10);
      },
    },
  },
  // --- Spectre -----------------------------------------------------------------------------------
  ghost: {
    physical: physical(580, 0.25, (p, t, s) => {
      p.back(INK, Math.sin(Math.PI * t) * 0.4);
      cuts(0xae84de, 'claw', false)(p, t, s);
      gush(p, 'flameGhost', span(t, 0.2, 1), s.to, { n: 6, reach: 28, gravity: -12, spin: 10 });
    }),
    special: {
      ms: 960,
      hit: 0.62,
      draw(p, t, s) {
        p.back(INK, Math.sin(Math.PI * t) * 0.55);
        const grow = span(t, 0, 0.25);
        if (t < 0.25) for (let i = 0; i < 6; i++) p.sprite('flameGhost', i + t * 20, s.from.x + Math.cos(i * 1.05) * 30 * (1 - grow), s.from.y + Math.sin(i * 1.05) * 24 * (1 - grow), { alpha: grow });
        shot(p, span(t, 0.22, 0.64), s, 0x7e52b6, 2, 10);
        const v = span(t, 0.6, 1);
        ring(p, s.to.x, s.to.y, v * 36, v * 30, 0xae84de, v > 0 ? 1 - v : 0, 2);
        gush(p, 'flameGhost', v, s.to, { n: 8, reach: 32, spin: 10 });
      },
    },
    status: {
      ms: 900,
      hit: 0.5,
      draw(p, t, s) {
        p.back(INK, Math.sin(Math.PI * t) * 0.6);
        const u = span(t, 0.05, 0.95);
        if (u > 0 && u < 1) p.sprite('ghost', t * 6, s.to.x + Math.sin(t * 9) * 5, s.to.y - 18 + Math.cos(t * 7) * 4, { alpha: Math.sin(Math.PI * u) * 0.95 });
        orbit(p, 'flameGhost', t, s.to, { n: 4, rx: 30, ry: 16, turns: 0.7, spin: 12 });
      },
    },
  },
  // --- Dragon ------------------------------------------------------------------------------------
  dragon: {
    physical: physical(560, 0.22, (p, t, s) => {
      cuts(0x8cdaec, 'claw', true)(p, t, s);
      gush(p, 'flameDragon', span(t, 0.2, 1), s.to, { n: 7, reach: 30, gravity: -8, spin: 12 });
    }, 1),
    special: {
      ms: 1040,
      hit: 0.5,
      shake: 2,
      draw(p, t, s) {
        p.back(0x2e1e52, Math.sin(Math.PI * t) * 0.5);
        const b = span(t, 0, 0.9);
        // Deux jets qui s'enroulent l'un autour de l'autre.
        for (const phase of [0, Math.PI]) {
          for (let i = 0; i < 12; i++) {
            const u = span(b, (i / 12) * 0.6, (i / 12) * 0.6 + 0.4);
            if (u > 0 && u < 1) p.sprite('flameDragon', i + t * 20, lerp(s.from.x, s.to.x, u), lerp(s.from.y, s.to.y, u) + Math.sin(u * 9 + phase) * 11 * Math.sin(u * Math.PI));
          }
        }
        gush(p, 'flameDragon', span(t, 0.5, 1), s.to, { n: 9, reach: 34, spin: 12 });
      },
    },
    status: {
      ms: 820,
      hit: 0.5,
      draw(p, t, s) {
        for (let i = 0; i < 10; i++) {
          const u = (t * 1.2 + i / 10) % 1;
          const a = u * Math.PI * 4;
          p.sprite('flameDragon', i + t * 14, s.to.x + Math.cos(a) * 25, feet(s.to).y - u * 54, { alpha: Math.sin(Math.PI * t) * (Math.sin(a) > 0 ? 1 : 0.55) });
        }
      },
    },
  },
  // --- Ténèbres ----------------------------------------------------------------------------------
  dark: {
    physical: physical(540, 0.38, (p, t, s) => {
      p.back(INK, Math.sin(Math.PI * t) * 0.45);
      bite(0x6e7292)(p, t, s);
      hitStar(p, span(t, 0.4, 0.95), s.to, 0xaa2c42);
    }, 1),
    special: {
      ms: 940,
      hit: 0.5,
      draw(p, t, s) {
        p.back(INK, Math.sin(Math.PI * t) * 0.65);
        for (let i = 0; i < 5; i++) {
          const u = span(t, i * 0.1, i * 0.1 + 0.45);
          if (u <= 0 || u >= 1) continue;
          ring(p, lerp(s.from.x, s.to.x, u), lerp(s.from.y, s.to.y, u), 8 + u * 20, 8 + u * 17, i % 2 ? 0x6c1c3c : 0x523484, 1, 3);
          ring(p, lerp(s.from.x, s.to.x, u), lerp(s.from.y, s.to.y, u), 6 + u * 20, 6 + u * 17, INK, 1, 2);
        }
        gush(p, 'puff', span(t, 0.5, 1), s.to, { n: 7, reach: 30, tint: 0x4a4a6a, spin: 3 });
      },
    },
    status: {
      ms: 840,
      hit: 0.5,
      draw(p, t, s) {
        p.back(INK, Math.sin(Math.PI * t) * 0.7);
        // Des yeux s'ouvrent dans le noir.
        for (let i = 0; i < 6; i++) {
          const a = Math.min(1, Math.sin(Math.PI * span(t, noise(i, 1) * 0.3, noise(i, 1) * 0.3 + 0.6)) * 2);
          const x = s.to.x + (noise(i, 2) - 0.5) * 78;
          const y = s.to.y + (noise(i, 3) - 0.5) * 56;
          for (const dx of [0, 6]) (p.rect(x + dx, y, 4, 2, 0xde4c46, a), p.rect(x + dx + 1, y, 1, 1, 0xfce87c, a));
        }
        for (let i = 0; i < 8; i++) p.sprite('puff', t * 4, s.to.x + (noise(i, 5) - 0.5) * 60, feet(s.to).y - noise(i, 6) * 12 - t * 10, { tint: 0x4a4a6a, alpha: Math.sin(Math.PI * t) * 0.8 });
      },
    },
  },
  // --- Acier -------------------------------------------------------------------------------------
  steel: {
    physical: physical(520, 0.22, (p, t, s) => {
      cuts(0xe4eaee, 'slash', true)(p, t, s);
      const u = span(t, 0.1, 0.7);
      if (u > 0 && u < 1) p.sprite('gear', t * 16, s.to.x, s.to.y, { alpha: Math.min(1, (1 - u) * 3) });
      gush(p, 'glint', span(t, 0.2, 1), s.to, { n: 9, reach: 34, gravity: 10, tint: 0xf8b242, spin: 6 });
    }, 1),
    special: {
      ms: 940,
      hit: 0.45,
      draw(p, t, s) {
        const charge = span(t, 0, 0.22);
        if (t < 0.24) for (let i = 0; i < 6; i++) p.sprite('glint', i + t * 20, s.from.x + Math.cos(i) * 28 * (1 - charge), s.from.y + Math.sin(i * 1.7) * 24 * (1 - charge), { tint: 0xe4eaee });
        beam(p, span(t, 0.2, 0.95), s.from, s.to, 9, [0x707e9a, 0xccd8e0, WHITE]);
        if (t > 0.42 && t < 0.5) p.front(WHITE, 0.6);
        gush(p, 'glint', span(t, 0.45, 1), s.to, { n: 10, reach: 36, tint: 0xccd8e0, spin: 6 });
      },
    },
    status: {
      ms: 820,
      hit: 0.5,
      draw(p, t, s) {
        // Des plaques s'assemblent en bouclier.
        const u = easeOut(span(t, 0, 0.45));
        const out = span(t, 0.75, 1);
        for (let i = 0; i < 7; i++) {
          const a = (i / 6) * Math.PI * 2;
          const [x, y] = i === 6 ? [0, 0] : [Math.cos(a) * 15, Math.sin(a) * 15];
          p.sprite('plate', 0, s.to.x + x * (1 + (1 - u) * 1.8), s.to.y + y * (1 + (1 - u) * 1.8), { alpha: Math.min(u, 1 - out) * 0.92 });
        }
        const g = span(t, 0.45, 0.75);
        if (g > 0 && g < 1) line(p, { x: s.to.x - 26 + g * 52, y: s.to.y + 22 }, { x: s.to.x - 14 + g * 52, y: s.to.y - 22 }, 3, WHITE, 0.85);
      },
    },
  },
  // --- Fée ---------------------------------------------------------------------------------------
  fairy: {
    physical: physical(540, 0.2, (p, t, s) => {
      hitStar(p, span(t, 0.05, 0.6), s.to, 0xfcc6ce);
      gush(p, 'star', span(t, 0.12, 1), s.to, { n: 8, reach: 36, tint: 0xfce87c, spin: 4 });
      gush(p, 'heart', span(t, 0.2, 1), s.to, { n: 4, reach: 24, gravity: -14, salt: 7 });
    }),
    special: {
      ms: 1000,
      hit: 0.52,
      draw(p, t, s) {
        p.back(0x523484, Math.sin(Math.PI * t) * 0.35);
        for (let i = 0; i < 16; i++) {
          const u = span(t, i * 0.035, i * 0.035 + 0.45);
          if (u <= 0 || u >= 1) continue;
          const x = lerp(s.from.x, s.to.x, u);
          const y = lerp(s.from.y, s.to.y, u) + Math.sin(u * 8 + i) * 15 * Math.sin(u * Math.PI);
          p.sprite(i % 3 ? 'star' : 'heart', i + t * 6, x, y, i % 3 ? { tint: i % 2 ? 0xfce87c : 0xfcc6ce } : {});
        }
        const v = span(t, 0.5, 1);
        ring(p, s.to.x, s.to.y, v * 38, v * 32, 0xfcc6ce, v > 0 ? 1 - v : 0, 2);
        gush(p, 'glint', v, s.to, { n: 10, reach: 34, tint: WHITE, spin: 5 });
      },
    },
    status: {
      ms: 860,
      hit: 0.5,
      draw(p, t, s) {
        for (let i = 0; i < 9; i++) {
          const u = (t * 1.1 + i / 9) % 1;
          p.sprite(i % 2 ? 'heart' : 'star', i + t * 5, s.to.x + (noise(i, 2) - 0.5) * 56 + Math.sin(u * 6 + i) * 3, feet(s.to).y - u * 56, { alpha: Math.sin(Math.PI * t) * Math.sin(Math.PI * u), ...(i % 2 ? {} : { tint: 0xfce87c }) });
        }
        p.back(0xfcc6ce, Math.sin(Math.PI * t) * 0.18);
      },
    },
  },
};

/** Coup sans type (confusion, contrecoup) : un simple choc blanc. */
export const PLAIN_HIT: FxScript = physical(300, 0.1, (p, t, s) => hitStar(p, t, s.to, WHITE));

/** Implosion : l'écran blanchit, les fumées roulent. */
export const EXPLOSION: FxScript = {
  ms: 1100,
  hit: 0.25,
  shake: 5,
  draw(p, t, s) {
    p.front(WHITE, t < 0.2 ? easeIn(t / 0.2) * 0.95 : (1 - span(t, 0.2, 0.55)) * 0.95);
    for (const [i, [dx, dy]] of ([[0, 0], [-26, 10], [24, 6], [-10, -18], [14, -14]] as const).entries()) hitStar(p, span(t, 0.12 + i * 0.08, 0.5 + i * 0.08), near(s.from, dx, dy), i % 2 ? 0xf8b242 : 0xfce87c, 2);
    gush(p, 'puff', span(t, 0.25, 1), s.from, { n: 14, reach: 60, tint: 0xec7a30, spin: 3 });
    gush(p, 'puff', span(t, 0.35, 1), s.from, { n: 12, reach: 44, tint: 0x9aa0b8, spin: 3, salt: 4 });
  },
};

/** Notes qui s'ajoutent aux attaques sonores. */
export function drawNotes(p: FxPaint, t: number, s: FxScene): void {
  const away = s.from.x !== s.to.x;
  for (let i = 0; i < 7; i++) {
    const u = span(t, i * 0.09, i * 0.09 + 0.45);
    if (u <= 0 || u >= 1) continue;
    const x = away ? lerp(s.from.x, s.to.x, u) : s.to.x + (noise(i, 2) - 0.5) * 50;
    const y = (away ? lerp(s.from.y, s.to.y, u) : s.to.y - u * 30) + Math.sin(u * 7 + i) * 9;
    p.sprite('note', i, x, y, { tint: [0xfce87c, 0xfcc6ce, 0x8cdaec][i % 3]!, alpha: Math.min(1, (1 - u) * 4) });
  }
}

/** Énergie qui revient vers le lanceur (attaques qui drainent). */
export const DRAIN: FxScript = {
  ms: 620,
  hit: 1,
  draw(p, t, s) {
    for (let i = 0; i < 9; i++) {
      const u = span(t, i * 0.06, i * 0.06 + 0.5);
      if (u <= 0 || u >= 1) continue;
      p.sprite('orb', i, lerp(s.to.x, s.from.x, easeIn(u)) + (noise(i) - 0.5) * 20 * (1 - u), lerp(s.to.y, s.from.y, easeIn(u)) - Math.sin(u * Math.PI) * 14, { tint: i % 2 ? 0x9ad068 : 0xd2ea90 });
    }
  },
};

/** Pièces éparpillées. */
export function drawCoins(p: FxPaint, t: number, s: FxScene): void {
  gush(p, 'coin', span(t, 0.1, 1), s.to, { n: 9, reach: 40, gravity: 34, spin: 14, from: -Math.PI, to: 0 });
}
