/** Objets mobiles de la carte (Sphère, éboulis, grille, wagonnet, leviers…) et bulles d'émotion, sur 24 × 24 pixels, posés en bas. */
import { PAL } from '../../../../data-src/palette';
import { PROPS } from '../../../../data-src/people';
import { Canvas, clump, ellipse, pattern, rect } from '../canvas';
import { FRAME } from './compose';

const { ink: K, earth: E, stone: T, water: W, fire: Y, red: R, grass: H, violet: V, skin: C } = PAL;
const SHADOW = 0x1a162855;

function shadow(c: Canvas, rx: number, cy = 21): void {
  for (let y = -2; y <= 2; y++) for (let x = -rx; x < rx; x++) if (((x + 0.5) / rx) ** 2 + (y / 2) ** 2 <= 1) c.data[(cy + y) * FRAME + 12 + x] = SHADOW;
}

/** Ombre d'un personnage, sous ses pieds. */
function foot(c: Canvas, rx: number, ry: number): void {
  for (let y = -1; y <= 1; y++) for (let x = -rx; x < rx; x++) if (((x + 0.5) / rx) ** 2 + (y / ry) ** 2 <= 1) c.data[(22 + y) * FRAME + 12 + x] = SHADOW;
}

/** Rond d'écume autour de la taille d'un nageur ; au milieu, son corps sombre vu à travers l'eau. */
function ripple(c: Canvas, rx: number, ry: number, gaps: boolean): void {
  for (let y = -4; y <= 3; y++) {
    for (let x = -rx; x < rx; x++) {
      const d = Math.hypot((x + 0.5) / rx, (y + 0.5) / ry);
      if (d > 1) continue;
      const edge = Math.hypot((Math.abs(x + 0.5) + 1) / rx, (y + 0.5) / ry) > 1 || Math.hypot((x + 0.5) / rx, (Math.abs(y + 0.5) + 1) / ry) > 1;
      if (edge) {
        if (!gaps || (x + 40) % 5 !== 0) c.px(12 + x, 20 + y, y < 0 ? W[4] : W[5]);
      } else if (y >= 0 && Math.abs(x + 0.5) < 5.5 - y * 1.5) c.data[(20 + y) * FRAME + 12 + x] = SHADOW;
    }
  }
}

function paintProp(name: (typeof PROPS)[number]): Canvas {
  const c = new Canvas(FRAME, FRAME);
  const on = name.endsWith('_on');
  switch (name.replace('_on', '')) {
    case 'sphere':
      // Sphère d'Ardéval : un globe de verre turquoise cerclé de deux anneaux d'or, un prisme à leur croisée.
      shadow(c, 6);
      pattern(c, ['....kkkk....', '..kkayyakk..', '.kawwyyaabk.', '.kwwayyaabk.', 'kaaaayyaabbk', 'kYyyyvvyyyYk', 'kYYYYvVYYYYk', 'kaaabYYbbbck', '.kaabYYbbck.', '.kbbbYYbcck.', '..kkbYYckk..', '....kkkk....'], 6, 10, { k: K[0], a: PAL.leaf[3], b: PAL.leaf[2], c: PAL.leaf[1], w: W[5], y: Y[3], Y: Y[2], v: V[4], V: V[2] });
      break;
    case 'rock':
      shadow(c, 9);
      clump(c, 4, 6, [{ x: 7, y: 6.5, r: 6.4, z: 0 }, { x: 11.6, y: 9.4, r: 5, z: 1 }, { x: 4.4, y: 10.6, r: 4.4, z: 2 }], [E[0], E[1], E[2], E[3], E[4]], 3, 0.12);
      pattern(c, ['k..', '.k.', 'k.k', '..k'], 12, 12, { k: E[1] });
      break;
    case 'gate':
      rect(c, 4, 4, 16, 18, K[0]);
      for (let x = 5; x < 19; x += 3) {
        rect(c, x, 5, 2, 16, T[2]);
        rect(c, x, 5, 1, 16, T[4]);
      }
      for (const y of [5, 12, 19]) {
        rect(c, 4, y, 16, 3, K[0]);
        rect(c, 4, y, 16, 1, T[3]);
        rect(c, 4, y + 1, 16, 1, T[1]);
      }
      rect(c, 10, 11, 4, 5, Y[1]);
      rect(c, 10, 11, 4, 1, Y[3]);
      rect(c, 11, 13, 2, 2, K[0]);
      break;
    case 'minecart':
      shadow(c, 9);
      pattern(c, ['..kkkkkkkkkkkkkk..', '.kgbyggbbggybbggk.', 'kkkkkkkkkkkkkkkkkk', 'kmmmmmmmmmmmmmmdk.', '.kmllllllllllmmdk.', '.kmmmkmmmkmmmkmdk.', '.kmmmkmmmkmmmkmdk.', '..kmmkmmmkmmmkdk..', '..kddddddddddddk..', '..kkkkkkkkkkkkkk..', '...koook..koook...', '...kotok..kotok...', '....kkk....kkk....'], 3, 9, { k: K[0], m: T[2], l: T[4], d: T[1], g: K[3], b: K[2], y: Y[2], o: K[1], t: T[3] });
      break;
    case 'lever': {
      shadow(c, 7);
      rect(c, 5, 16, 14, 6, K[0]);
      rect(c, 6, 17, 12, 4, T[2]);
      rect(c, 6, 17, 12, 1, T[4]);
      rect(c, 9, 17, 6, 2, K[1]);
      for (let i = 0; i < 9; i++) {
        const x = 11 + Math.round((on ? 1 : -1) * i * 0.55);
        rect(c, x - 1, 17 - i, 4, 1, K[0]);
        rect(c, x, 17 - i, 2, 1, T[3]);
      }
      const x = on ? 15 : 5;
      pattern(c, ['.kkk.', 'klcck', 'kcccc', 'kccck', '.kkk.'], x, 5, { k: K[0], c: on ? H[3] : R[2], l: K[7] });
      break;
    }
    case 'flower':
      shadow(c, 5);
      rect(c, 11, 14, 2, 8, H[1]);
      pattern(c, ['.gg.....gg.', 'gGGg...gGGg', '.gGGg.gGGg.', '..ggg.ggg..'], 7, 17, { g: H[1], G: H[3] });
      if (on) pattern(c, ['...kkkkk...', '..kpppppk..', 'kkpPpppPpkk', 'kpPPpypPPpk', 'kppPyYyPppk', 'kpPPpypPPpk', 'kkpPpppPpkk', '..kpppppk..', '...kkkkk...'], 7, 5, { k: R[0], p: C[4], P: C[5], y: Y[2], Y: Y[3] });
      else pattern(c, ['..k..', '.kvk.', 'kvvVk', 'kvvVk', 'kvVVk', '.kgk.'], 10, 9, { k: V[0], v: V[2], V: V[1], g: H[2] });
      break;
    case 'switch':
      shadow(c, 7);
      rect(c, 6, 7, 12, 15, K[0]);
      rect(c, 7, 8, 10, 13, T[3]);
      rect(c, 7, 8, 10, 1, K[7]);
      rect(c, 7, 19, 10, 2, T[1]);
      rect(c, 9, 10, 6, 8, K[1]);
      rect(c, 10, on ? 11 : 14, 4, 3, on ? Y[3] : K[4]);
      rect(c, 10, on ? 14 : 11, 4, 1, K[0]);
      rect(c, 11, 8, 2, 1, on ? H[4] : R[2]);
      break;
    case 'valve': {
      shadow(c, 6);
      rect(c, 10, 14, 4, 8, K[0]);
      rect(c, 11, 14, 2, 7, T[3]);
      rect(c, 7, 20, 10, 2, K[0]);
      const [a, b] = on ? [Y[1], Y[2]] : [W[1], W[3]];
      for (let y = -6; y <= 6; y++) {
        for (let x = -6; x <= 6; x++) {
          const r = Math.hypot(x, y);
          const spoke = on ? Math.abs(Math.abs(x) - Math.abs(y)) < 1 : x === 0 || y === 0;
          if (r < 6.6 && r > 5.4) c.px(12 + x, 10 + y, K[0]);
          else if (r <= 5.4 && r > 3.6) c.px(12 + x, 10 + y, y < 0 ? b : a);
          else if (r <= 3.6 && r > 2.8) c.px(12 + x, 10 + y, K[0]);
          if (r <= 3.6 && spoke) c.px(12 + x, 10 + y, r < 1.5 ? K[7] : a);
        }
      }
      break;
    }
    case 'shadow':
      foot(c, 6, 1.6);
      break;
    case 'shadow_small':
      foot(c, 5, 1.3);
      break;
    case 'ripple':
      ripple(c, 8, 3, false);
      break;
    case 'ripple_wide':
      ripple(c, 10, 4, true);
      break;
    default:
      bubble(c, name);
  }
  return c;
}

/** Bulle blanche à queue, 13 × 14 pixels, centrée en haut de l'image. */
function bubble(c: Canvas, name: string): void {
  ellipse(c, 12, 10, 7.5, 6.5, K[0]);
  ellipse(c, 12, 10, 6.5, 5.5, K[7]);
  pattern(c, ['kwwwk', '.kwwk', '..kk.'], 10, 15, { k: K[0], w: K[7] });
  if (name === 'emote-exclaim') {
    rect(c, 11, 6, 2, 5, R[2]);
    rect(c, 11, 12, 2, 2, R[2]);
  } else if (name === 'emote-question') pattern(c, ['.bbb.', 'bb.bb', '...bb', '..bb.', '.....', '..bb.'], 10, 6, { b: W[1] });
  else for (const x of [8, 11, 14]) rect(c, x, 9, 2, 2, K[2]);
}

/** Tous les objets côte à côte, dans l'ordre de PROPS. */
export function paintPropSheet(): Canvas {
  const sheet = new Canvas(FRAME * PROPS.length, FRAME);
  PROPS.forEach((name, i) => sheet.blit(paintProp(name), i * FRAME, 0));
  return sheet;
}
