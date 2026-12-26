/** Socles des combattants : un disque vu de biais, une tranche, et une bordure propre au terrain. */
import { PAL } from '../../../../data-src/palette';
import type { Ramp } from '../../../../data-src/world/biomes';
import { hash, pattern, type Canvas } from '../canvas';
import { at } from './brush';

const { ink: K } = PAL;

export interface PlatformStyle {
  /** Dessus : ombre, base, lumière. */
  top: Ramp;
  /** Tranche : ombre, base. */
  rim: Ramp;
  /** Hauteur de la tranche (2 à 5). */
  thick: number;
  edge: 'tufts' | 'plain' | 'foam' | 'ring' | 'snow' | 'glow' | 'fringe';
  /** Couleurs de la bordure : ombre, base, lumière. */
  trim: Ramp;
  /** Motif du dessus. */
  mark: 'grain' | 'slabs' | 'rings' | 'grid' | 'ripples';
}

/** Peint un socle centré dans un cadre de `w` × `h` pixels dont le coin est en (ox, oy). */
export function paintPlatform(c: Canvas, ox: number, oy: number, w: number, h: number, style: PlatformStyle, seed: number): void {
  const cx = ox + w / 2;
  const cy = oy + h / 2 - 1;
  const rx = w / 2 - 6;
  const ry = h / 2 - 5;
  const inside = (x: number, y: number, r = 1) => ((x + 0.5 - cx) / (rx * r)) ** 2 + ((y + 0.5 - cy) / (ry * r)) ** 2 <= 1;
  const put = (x: number, y: number, color: string) => {
    if (x >= ox && x < ox + w && y >= oy && y < oy + h) c.px(x, y, color);
  };
  const box = (draw: (x: number, y: number) => void) => {
    for (let y = oy; y < oy + h; y++) for (let x = ox; x < ox + w; x++) draw(x, y);
  };
  // Ombre portée (tramée, pour rester sur la palette), puis tranche, puis dessus.
  if (style.edge !== 'foam') box((x, y) => ((x + 0.5 - cx - 2) / (rx + 5)) ** 2 + ((y + 0.5 - cy - style.thick - 1) / (ry + 2)) ** 2 <= 1 && (x + y) % 2 === 0 && put(x, y, at(style.rim, 0)));
  if (style.edge === 'foam') {
    box((x, y) => {
      const d = ((x + 0.5 - cx) / (rx + 6)) ** 2 + ((y + 0.5 - cy - 2) / (ry + 4)) ** 2;
      if (d > 1) return;
      const wave = Math.sin(x / 5 + seed) * 0.06;
      put(x, y, d > 0.93 + wave ? K[7] : d > 0.82 + wave ? at(style.trim, 1) : at(style.trim, 2));
    });
  }
  for (let k = style.thick; k >= 1; k--) box((x, y) => inside(x, y - k) && put(x, y, at(style.rim, k === style.thick ? 0 : hash(x >> 1, k, seed) < 0.25 ? 0 : 1)));
  box((x, y) => {
    if (!inside(x, y)) return;
    const edge = !inside(x, y + 1) || !inside(x - 1, y) || !inside(x + 1, y) || !inside(x, y - 1);
    const u = (x - cx) / rx;
    const v = (y - cy) / ry;
    let i = 1;
    switch (style.mark) {
      case 'grain':
        i = hash(x >> 1, y, seed) > 0.9 ? 2 : hash(x, y, seed + 1) > 0.95 ? 0 : 1;
        if (inside(x - 1, y - 1, 0.66)) i = Math.max(i, hash(x, y >> 1, seed + 2) > 0.2 ? 2 : 1);
        break;
      case 'slabs': {
        const row = Math.floor((v + 1) * 2);
        const gap = Math.abs(((u * (1.5 + row * 0.25) * 3 + (row % 2) * 0.5 + 40) % 1) - 0.5) > 0.47;
        i = gap || Math.abs(((v + 1) * 2) % 1) < 0.12 ? 0 : hash(Math.floor(u * (1.5 + row * 0.25) * 3 + (row % 2) * 0.5 + 40), row, seed) > 0.55 ? 2 : 1;
        break;
      }
      case 'rings': {
        const d = Math.sqrt(u * u + v * v);
        i = (d > 0.78 && d < 0.86) || (d > 0.4 && d < 0.47) ? 0 : d < 0.4 ? 2 : 1;
        break;
      }
      case 'grid':
        i = Math.floor(x - cx + 200) % 6 === 0 || Math.floor(y - cy + 200) % 3 === 0 ? 0 : 1;
        if (i === 1 && v < -0.2) i = 2;
        break;
      case 'ripples':
        i = Math.sin(v * 9 + Math.sin(u * 7) * 1.2) > 0.55 ? 2 : Math.sin(v * 9 + Math.sin(u * 7) * 1.2) < -0.8 ? 0 : 1;
        break;
    }
    if (edge) i = v < 0 ? 0 : 2;
    put(x, y, at(style.top, i));
  });
  decorate();

  function decorate(): void {
    const rimPoint = (a: number, r = 1): [number, number] => [Math.round(cx + Math.cos(a) * rx * r - 0.5), Math.round(cy + Math.sin(a) * ry * r - 0.5)];
    if (style.edge === 'tufts') {
      for (let k = 0; k < Math.round(w * 0.62); k++) {
        const a = (k / Math.round(w * 0.62)) * Math.PI * 2 + hash(k, 1, seed) * 0.08;
        const [x, y] = rimPoint(a, 1 + (hash(k, 2, seed) - 0.5) * 0.05);
        const low = Math.sin(a) > -0.1;
        const tall = 2 + Math.floor(hash(k, 3, seed) * (low ? 3 : 2));
        for (let j = 0; j < tall; j++) put(x, y - j + (low ? 1 : 0), at(style.trim, j === tall - 1 ? 2 : j === 0 ? 0 : 1));
        if (low) for (let j = 1; j <= style.thick - 1; j++) put(x, y + 1 + j, at(style.trim, 0));
      }
    } else if (style.edge === 'snow') {
      for (let k = 0; k < w; k++) {
        const a = (k / w) * Math.PI;
        const [x, y] = rimPoint(a);
        const drip = Math.floor(hash(k >> 1, 1, seed) * (style.thick + 1));
        for (let j = 0; j <= drip; j++) put(x, y + j, at(style.trim, j === drip ? 1 : 2));
      }
    } else if (style.edge === 'ring') {
      box((x, y) => inside(x, y, 0.94) && !inside(x, y, 0.88) && put(x, y, at(style.trim, y < cy ? 1 : 2)));
      for (let k = 0; k < 8; k++) {
        const [x, y] = rimPoint((k / 8) * Math.PI * 2 + 0.39, 0.72);
        pattern({ px: put }, ['.a.', 'aba', '.a.'], x - 1, y - 1, { a: at(style.trim, 1), b: at(style.trim, 2) });
      }
    } else if (style.edge === 'glow') {
      for (let k = 0; k < 5; k++) {
        let [x, y] = rimPoint(0.35 + k * 0.6, 1);
        for (let j = 0; j < 9; j++) {
          put(x, y, at(style.trim, j < 4 ? 2 : 1));
          x += hash(j, k, seed) > 0.5 ? 1 : -1;
          if (hash(j, k, seed + 1) > 0.5) y -= 1;
          if (!inside(x, y, 0.95)) break;
        }
      }
      box((x, y) => inside(x, y - style.thick) && !inside(x, y - style.thick + 1) && y > cy && (x + seed) % 3 !== 0 && put(x, y, at(style.trim, 1)));
    } else if (style.edge === 'fringe') {
      box((x, y) => inside(x, y, 0.9) && !inside(x, y, 0.82) && put(x, y, at(style.trim, 2)));
      for (let k = 0; k < w; k += 2) {
        const [x, y] = rimPoint((k / w) * Math.PI);
        put(x, y + 1, at(style.trim, 1));
        put(x, y + 2, at(style.trim, 2));
      }
    }
  }
}
