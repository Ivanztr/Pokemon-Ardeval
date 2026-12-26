/**
 * Dessin des portraits (48 × 48, public/sprites/portraits.png) : un buste construit par couches —
 * cheveux de derrière, épaules, cou, visage, traits, cheveux de devant, accessoires.
 */
import { PORTRAITS, type Extra, type PortraitSource } from '../../../data-src/portraits';
import type { PortraitData } from '../../../src/data/schema';
import { Canvas, hex, mix, ramp, type Ramp, type Rgb } from '../creatures/raster';
import { RgbaImage } from '../world/png';

export const PORTRAIT_SIZE = 48;
const COLUMNS = 8;
const INK: Rgb = [32, 28, 40];
const WHITE: Rgb = [255, 255, 255];

interface Face {
  cx: number;
  cy: number;
  rx: number;
  ry: number;
}

const has = (p: PortraitSource, e: Extra) => p.extras?.includes(e) ?? false;

function background(cv: Canvas, color: string): void {
  const base = hex(color);
  const lighter = mix(base, WHITE, 0.25);
  for (let y = 0; y < PORTRAIT_SIZE; y++) for (let x = 0; x < PORTRAIT_SIZE; x++) cv.set(x, y, (x + y) % 16 < 8 ? base : lighter);
}

function hairBack(cv: Canvas, p: PortraitSource, f: Face, h: Ramp): void {
  switch (p.style) {
    case 'long': {
      // Un seul contour : le haut arrondi, puis deux pans jusqu'aux épaules.
      const points: Array<[number, number]> = [];
      for (let a = 180; a <= 360; a += 15) points.push([f.cx + Math.cos((a * Math.PI) / 180) * (f.rx + 4), f.cy + Math.sin((a * Math.PI) / 180) * (f.ry + 1.5)]);
      points.push([f.cx + f.rx + 6, 40], [f.cx + f.rx + 3, 45], [f.cx - f.rx - 3, 45], [f.cx - f.rx - 6, 40]);
      cv.poly(points, { ...h, light: h.base });
      return;
    }
    case 'bob':
      cv.ellipse(f.cx, f.cy + 2, f.rx + 4.5, f.ry + 2.5, h);
      return;
    case 'bun':
      cv.ellipse(f.cx, f.cy - f.ry - 2, 5.5, 5, h);
      cv.ellipse(f.cx, f.cy, f.rx + 2, f.ry + 0.5, h);
      return;
    case 'ponytail':
      cv.line(f.cx + 9, f.cy - 8, f.cx + 17, f.cy + 2, 7, h);
      cv.line(f.cx + 17, f.cy + 2, f.cx + 15, f.cy + 14, 5, h);
      return;
    case 'braids':
      for (const s of [-1, 1]) for (let i = 0; i < 5; i++) cv.ellipse(f.cx + s * (f.rx + 1.5), f.cy + 2 + i * 5, 3, 3, h);
      return;
    case 'curly':
      for (const [dx, dy] of [[-11, 2], [11, 2], [-12, -4], [12, -4]] as const) cv.ellipse(f.cx + dx, f.cy + dy, 4.5, 4.5, h);
      return;
    default:
      return;
  }
}

/** Frange et dessus de la tête. */
function hairFront(cv: Canvas, p: PortraitSource, f: Face, h: Ramp): void {
  const top = f.cy - f.ry;
  const cap = (drop: number) => {
    // Calotte : la moitié haute d'une ellipse un peu plus large que le visage.
    const rx = f.rx + 1.5;
    const ry = f.ry + 1.5;
    const points: Array<[number, number]> = [];
    for (let a = 180; a <= 360; a += 15) points.push([f.cx + Math.cos((a * Math.PI) / 180) * rx, f.cy - 1 + Math.sin((a * Math.PI) / 180) * ry]);
    points.push([f.cx + rx - 1.5, f.cy + 3], [f.cx + rx - 3.5, f.cy - 2]);
    points.push([f.cx + 4, top + drop], [f.cx - 1, top + drop - 2], [f.cx - 5, top + drop + 1]);
    points.push([f.cx - rx + 3.5, f.cy - 2], [f.cx - rx + 1.5, f.cy + 3]);
    cv.poly(points, h);
  };
  switch (p.style) {
    case 'none':
      return;
    case 'bald':
      for (const s of [-1, 1]) cv.ellipse(f.cx + s * (f.rx - 0.5), f.cy - 1, 2, 4.5, h);
      return;
    case 'spiky':
      for (const [dx, dy, tx, ty] of [[-9, 3, -15, -3], [-5, 1, -9, -7], [0, 0, -1, -9], [5, 1, 8, -8], [9, 3, 15, -4]] as const) {
        cv.poly([[f.cx + dx - 4, top + dy + 5], [f.cx + tx, top + ty], [f.cx + dx + 4, top + dy + 4]], h);
      }
      cap(6);
      for (const [dx, len] of [[-6, 6], [-1, 7], [4, 5]] as const) cv.poly([[f.cx + dx - 3, top + 3], [f.cx + dx + 3, top + 3], [f.cx + dx + 1, top + 3 + len]], h, { flat: true });
      return;
    case 'wild':
      for (const [dx, dy, tx, ty] of [[-10, 8, -19, 1], [-9, 4, -16, -6], [-5, 1, -9, -10], [0, 0, 1, -12], [5, 1, 10, -9], [9, 4, 17, -5], [10, 8, 19, 2]] as const) {
        cv.poly([[f.cx + dx - 5, top + dy + 5], [f.cx + tx, top + ty], [f.cx + dx + 5, top + dy + 3]], h);
      }
      cap(5);
      return;
    case 'curly':
      for (const [dx, dy] of [[-9, 3], [-5, 0], [0, -1], [5, 0], [9, 3], [-3, 4], [3, 4]] as const) cv.ellipse(f.cx + dx, top + dy, 4, 4, h);
      return;
    case 'slick':
      cap(4);
      for (const dx of [-5, 0, 5]) cv.line(f.cx + dx, top + 3, f.cx + dx * 1.3, top - 1, 1, { ...h, edge: h.dark, base: h.dark });
      return;
    default:
      cap(p.style === 'bun' || p.style === 'braids' ? 4 : 6);
  }
}

function shoulders(cv: Canvas, p: PortraitSource, f: Face): void {
  const skin = ramp(p.skin);
  const wide = p.young ? 14 : 17;
  if (has(p, 'cape')) {
    const cape = ramp(p.accent ?? '#384890');
    cv.poly([[f.cx - wide - 4, 48], [f.cx - 13, 35], [f.cx + 13, 35], [f.cx + wide + 4, 48]], cape);
  }
  cv.poly([[f.cx - wide, 49], [f.cx - wide + 3, 40], [f.cx - 6, 36], [f.cx + 6, 36], [f.cx + wide - 3, 40], [f.cx + wide, 49]], ramp(p.top));
  cv.poly([[f.cx - 4, f.cy + 8], [f.cx + 4, f.cy + 8], [f.cx + 4, 38], [f.cx, 41], [f.cx - 4, 38]], { ...skin, base: skin.dark, light: skin.dark });
  if (has(p, 'coat')) {
    const shirt = ramp(p.accent ?? '#506070');
    cv.poly([[f.cx - 4, 38], [f.cx, 43], [f.cx + 4, 38], [f.cx + 3, 49], [f.cx - 3, 49]], shirt, { flat: true });
    cv.line(f.cx - 5, 37, f.cx - 3, 48, 1, { ...ramp('#a8b0b8') });
    cv.line(f.cx + 5, 37, f.cx + 3, 48, 1, { ...ramp('#a8b0b8') });
  }
  if (has(p, 'tie')) {
    cv.poly([[f.cx - 4, 37], [f.cx, 42], [f.cx + 4, 37], [f.cx + 2, 49], [f.cx - 2, 49]], ramp('#f8f8f8'), { flat: true });
    cv.poly([[f.cx - 1.5, 40], [f.cx + 1.5, 40], [f.cx + 2, 49], [f.cx - 2, 49]], ramp(p.accent ?? '#c03030'), { flat: true });
  }
  if (has(p, 'scarf')) {
    const scarf = ramp(p.accent ?? '#808088');
    cv.ellipse(f.cx, 38, 10, 4, scarf);
    cv.poly([[f.cx + 3, 39], [f.cx + 9, 39], [f.cx + 10, 49], [f.cx + 5, 49]], scarf);
  }
}

function features(cv: Canvas, p: PortraitSource, f: Face): void {
  const skin = ramp(p.skin);
  const eye = hex(p.eye ?? '#403028');
  const dx = p.young ? 4 : 4.5;
  const ey = Math.round(f.cy + (p.young ? 2 : 1));
  for (const s of [-1, 1]) {
    const x = Math.round(f.cx + s * dx) - 1;
    cv.rect(x - (s < 0 ? 1 : 0), ey - 1, 4, 1, INK);
    cv.rect(x - (s < 0 ? 1 : 0), ey, 4, 3, WHITE);
    cv.rect(x, ey, 2, 3, eye);
    cv.rect(x, ey, 1, 1, WHITE);
    cv.rect(x, ey + 2, 2, 1, mix(eye, INK, 0.4));
    // Sourcils
    const brow = mix(hex(p.hair), INK, 0.35);
    const by = ey - 4;
    const thick = p.brows === 'thick' ? 2 : 1;
    const inner = p.brows === 'angry' || p.brows === 'thick' ? 1 : p.brows === 'worried' ? -1 : 0;
    cv.rect(s < 0 ? x - 1 : x + 1, by, 2, thick, brow);
    cv.rect(s < 0 ? x + 1 : x - 1, by + inner, 2, thick, brow);
  }
  cv.rect(f.cx - 0.5, ey + 4, 2, 1, skin.dark);
  const my = Math.round(f.cy + f.ry * 0.62);
  const lip: Rgb = mix(hex(p.skin), [140, 40, 40], 0.65);
  switch (p.mouth ?? 'flat') {
    case 'smile':
      cv.rect(f.cx - 2, my + 1, 4, 1, lip);
      cv.rect(f.cx - 3, my, 1, 1, lip);
      cv.rect(f.cx + 2, my, 1, 1, lip);
      break;
    case 'smirk':
      cv.rect(f.cx - 2, my + 1, 4, 1, lip);
      cv.rect(f.cx + 2, my, 2, 1, lip);
      break;
    case 'frown':
      cv.rect(f.cx - 2, my, 4, 1, lip);
      cv.rect(f.cx - 3, my + 1, 1, 1, lip);
      cv.rect(f.cx + 2, my + 1, 1, 1, lip);
      break;
    case 'open':
      cv.rect(f.cx - 3, my - 1, 6, 1, INK);
      cv.rect(f.cx - 2, my, 4, 2, [150, 40, 48]);
      cv.rect(f.cx - 2, my - 1, 4, 1, WHITE);
      break;
    default:
      cv.rect(f.cx - 2, my, 4, 1, lip);
  }
  if (p.young) for (const s of [-1, 1]) cv.rect(f.cx + s * 7 - 1, ey + 4, 2, 1, mix(hex(p.skin), [240, 100, 100], 0.4));
  if (has(p, 'wrinkles')) {
    for (const s of [-1, 1]) {
      cv.rect(f.cx + s * 5 - (s < 0 ? 1 : 0), ey + 4, 2, 1, skin.dark);
      cv.rect(f.cx + s * 4 - (s < 0 ? 1 : 0), my - 2, 1, 2, skin.dark);
    }
  }
  if (has(p, 'scar')) {
    cv.rect(f.cx + 6, ey + 4, 1, 1, [232, 176, 152]);
    cv.rect(f.cx + 7, ey + 5, 1, 2, [232, 176, 152]);
    cv.rect(f.cx + 6, ey + 7, 1, 1, [232, 176, 152]);
  }
  if (has(p, 'stubble')) for (let x = -6; x <= 6; x += 2) for (let y = 0; y < 3; y++) if ((x / 2 + y) % 2 === 0) cv.rect(f.cx + x, my + 2 + y - Math.abs(x) * 0.3, 1, 1, skin.dark);
}

function facialHair(cv: Canvas, p: PortraitSource, f: Face): void {
  const h = ramp(p.hair);
  const my = Math.round(f.cy + f.ry * 0.62);
  if (has(p, 'beard')) {
    cv.poly([[f.cx - f.rx, f.cy + 3], [f.cx - 6, my - 2], [f.cx, my - 3], [f.cx + 6, my - 2], [f.cx + f.rx, f.cy + 3], [f.cx + 8, f.cy + f.ry + 2], [f.cx, f.cy + f.ry + 6], [f.cx - 8, f.cy + f.ry + 2]], h);
    cv.rect(f.cx - 2, my + 1, 4, 1, p.mouth === 'open' ? WHITE : INK);
    if (p.mouth === 'open') cv.rect(f.cx - 2, my + 2, 4, 1, [150, 40, 48]);
  }
  if (has(p, 'moustache')) {
    cv.line(f.cx - 4, my - 1, f.cx, my - 2, 2, h);
    cv.line(f.cx, my - 2, f.cx + 4, my - 1, 2, h);
  }
}

function accessories(cv: Canvas, p: PortraitSource, f: Face): void {
  const a = ramp(p.accent ?? '#d04040');
  const top = f.cy - f.ry;
  const ey = Math.round(f.cy + (p.young ? 2 : 1));
  if (has(p, 'mask')) {
    const m = ramp('#101018');
    cv.poly([[f.cx - f.rx, ey - 4], [f.cx + f.rx, ey - 4], [f.cx + f.rx - 1, ey + 5], [f.cx + 2, ey + 4], [f.cx, ey + 6], [f.cx - 2, ey + 4], [f.cx - f.rx + 1, ey + 5]], { ...m, light: hex('#303040') });
    for (const s of [-1, 1]) {
      cv.rect(f.cx + s * 5 - 2, ey, 4, 2, [232, 232, 240]);
      cv.rect(f.cx + s * 5 - 1, ey, 1, 2, INK);
    }
  }
  if (has(p, 'glasses')) {
    for (const s of [-1, 1]) {
      const x = f.cx + s * 5;
      for (const [rx, ry, w, h] of [[-3, -2, 6, 1], [-3, 4, 6, 1], [-4, -1, 1, 5], [3, -1, 1, 5]] as const) cv.rect(x + rx, ey + ry, w, h, [72, 72, 96]);
    }
    cv.rect(f.cx - 1, ey, 2, 1, [72, 72, 96]);
  }
  if (has(p, 'goggles')) {
    cv.rect(f.cx - f.rx - 1, top + 5, f.rx * 2 + 2, 3, hex(p.accent ?? '#384050'));
    for (const s of [-1, 1]) cv.ellipse(f.cx + s * 5, top + 6.5, 4.5, 4, ramp('#70d8f0'));
  }
  if (has(p, 'headband')) {
    cv.poly([[f.cx - f.rx - 1, top + 5], [f.cx, top + 3], [f.cx + f.rx + 1, top + 5], [f.cx + f.rx + 1, top + 9], [f.cx, top + 7], [f.cx - f.rx - 1, top + 9]], a);
  }
  if (has(p, 'crown')) cv.poly([[f.cx - 6, top + 4], [f.cx, top + 2], [f.cx + 6, top + 4], [f.cx, top + 7]], ramp('#f0d060'));
  if (has(p, 'cap')) {
    const points: Array<[number, number]> = [];
    for (let d = 180; d <= 360; d += 20) points.push([f.cx + Math.cos((d * Math.PI) / 180) * (f.rx + 2.5), top + 6 + Math.sin((d * Math.PI) / 180) * 9]);
    cv.poly(points, a);
    cv.poly([[f.cx - f.rx - 1, top + 6], [f.cx + f.rx + 1, top + 6], [f.cx + f.rx + 4, top + 9], [f.cx - f.rx - 4, top + 9]], { ...a, light: a.base, base: a.dark });
    cv.ellipse(f.cx, top + 1.5, 3, 3, ramp('#f8f8f8'), { flat: true });
  }
  if (has(p, 'beanie')) {
    // Bonnet de laine : calotte ronde, revers clair côtelé, pompon.
    const points: Array<[number, number]> = [];
    for (let d = 180; d <= 360; d += 20) points.push([f.cx + Math.cos((d * Math.PI) / 180) * (f.rx + 2.5), top + 6 + Math.sin((d * Math.PI) / 180) * 10]);
    cv.poly(points, ramp(p.hat ?? '#e04b45'));
    cv.line(f.cx - f.rx - 0.5, top + 6, f.cx + f.rx + 0.5, top + 6, 5, ramp('#f0f0f4'));
    for (let x = -9; x <= 9; x += 3) cv.rect(f.cx + x, top + 5, 1, 3, [186, 194, 212]);
    cv.ellipse(f.cx, top - 5, 3, 3, ramp('#f0f0f4'));
  }
  if (has(p, 'helmet')) {
    const points: Array<[number, number]> = [];
    for (let d = 180; d <= 360; d += 20) points.push([f.cx + Math.cos((d * Math.PI) / 180) * (f.rx + 3), top + 7 + Math.sin((d * Math.PI) / 180) * 11]);
    cv.poly(points, a);
    cv.line(f.cx - f.rx - 4, top + 7, f.cx + f.rx + 4, top + 7, 3, a);
    cv.ellipse(f.cx, top + 1, 4, 4, ramp('#fff8d0'));
  }
  if (has(p, 'furHat')) {
    cv.ellipse(f.cx, top + 1, f.rx + 2, 7.5, ramp('#4878b8'));
    cv.line(f.cx - f.rx, top + 6, f.cx + f.rx, top + 6, 6, a);
  }
  if (has(p, 'hood')) {
    for (const s of [-1, 1]) cv.line(f.cx + s * (f.rx + 1), top + 5, f.cx + s * (f.rx + 1), f.cy + 9, 5, ramp(p.top));
    cv.poly([[f.cx - f.rx - 3, f.cy - 2], [f.cx - 9, top - 2], [f.cx, top - 5], [f.cx + 9, top - 2], [f.cx + f.rx + 3, f.cy - 2], [f.cx + 7, top + 6], [f.cx, top + 4], [f.cx - 7, top + 6]], ramp(p.top));
  }
  if (has(p, 'nurseCap')) {
    cv.poly([[f.cx - 8, top + 5], [f.cx - 9, top - 3], [f.cx + 9, top - 3], [f.cx + 8, top + 5]], ramp('#f8f8f8'));
    cv.rect(f.cx - 1, top - 1, 2, 5, [72, 144, 110]);
    cv.rect(f.cx - 3, top + 0.6, 6, 2, [72, 144, 110]);
  }
  if (has(p, 'beret')) {
    cv.ellipse(f.cx + 2, top, f.rx + 4, 6, a);
    cv.rect(f.cx + 2, top - 7, 1, 2, a.edge);
  }
  if (has(p, 'topHat')) {
    cv.poly([[f.cx - 8, top + 3], [f.cx - 9, top - 7], [f.cx + 9, top - 7], [f.cx + 8, top + 3]], a);
    cv.rect(f.cx - 7, top, 15, 2, [160, 96, 208]);
    cv.line(f.cx - 14, top + 4, f.cx + 14, top + 4, 3, a);
  }
  if (has(p, 'flower')) {
    for (const [dx, dy] of [[-2.5, 0], [2.5, 0], [0, -2.5], [0, 2.5]] as const) cv.ellipse(f.cx + 9 + dx, top + 4 + dy, 2.2, 2.2, a, { flat: true });
    cv.rect(f.cx + 8, top + 3, 2, 2, [248, 224, 80]);
  }
  if (has(p, 'earrings')) for (const s of [-1, 1]) cv.rect(f.cx + s * (f.rx + 0.5) - 1, f.cy + 6, 2, 2, [240, 208, 80]);
}

export function renderPortrait(p: PortraitSource): Canvas {
  const cv = new Canvas(PORTRAIT_SIZE);
  background(cv, p.bg);
  const f: Face = p.young ? { cx: 24, cy: 24, rx: 10.5, ry: 10.5 } : { cx: 24, cy: 22, rx: 10, ry: 12 };
  const h = ramp(p.hair);
  const skin = ramp(p.skin);
  hairBack(cv, p, f, h);
  shoulders(cv, p, f);
  for (const s of [-1, 1]) cv.ellipse(f.cx + s * f.rx, f.cy + 2, 2.2, 3, skin);
  cv.ellipse(f.cx, f.cy, f.rx, f.ry, skin);
  features(cv, p, f);
  facialHair(cv, p, f);
  hairFront(cv, p, f, h);
  accessories(cv, p, f);
  return cv;
}

export function buildPortraits(errors: string[]): { data: PortraitData[]; png: Buffer } {
  const seen = new Set<string>();
  for (const p of PORTRAITS) for (const key of [p.id, ...p.names]) {
    if (seen.has(key)) errors.push(`Portraits : « ${key} » défini deux fois`);
    seen.add(key);
  }
  const rows = Math.ceil(PORTRAITS.length / COLUMNS);
  const sheet = new RgbaImage(COLUMNS * PORTRAIT_SIZE, rows * PORTRAIT_SIZE);
  PORTRAITS.forEach((p, i) => {
    const cv = renderPortrait(p);
    const ox = (i % COLUMNS) * PORTRAIT_SIZE;
    const oy = Math.floor(i / COLUMNS) * PORTRAIT_SIZE;
    for (let y = 0; y < PORTRAIT_SIZE; y++)
      for (let x = 0; x < PORTRAIT_SIZE; x++) {
        const c = cv.get(x, y);
        if (c) sheet.set(ox + x, oy + y, [c[0], c[1], c[2], 255]);
      }
  });
  return { data: PORTRAITS.map((p, frame) => ({ id: p.id, names: [...p.names], frame })), png: sheet.toPng() };
}
