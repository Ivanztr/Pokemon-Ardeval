/**
 * NE SERT PLUS : les sprites viennent des PNG de data-src/sprites (voir sources.ts et docs/sprites-pokemon.md).
 *
 * Gabarits de silhouettes : chaque famille de Pokémon en choisit un et y ajoute ses détails.
 * Les gabarits de face regardent le joueur ; la vue de dos cache le visage et le ventre et met
 * en avant la queue et le décor du dos. Les poissons sont vus de profil.
 */
import { backDecor, cheeks, ears, eyes, feat, has, headTop, type Look, mouth, tail, wings } from './parts';
import { Canvas, ramp } from './raster';

export type TemplateId =
  | 'quad' | 'biped' | 'bird' | 'fish' | 'serpent' | 'insect' | 'larva' | 'blob'
  | 'plant' | 'octo' | 'crab' | 'humanoid' | 'orb' | 'golem' | 'ghost' | 'jelly';

const CX = 24;
const GY = 46;

/** Taches et rayures d'accent sur une surface elliptique. */
function markings(cv: Canvas, L: Look, cx: number, cy: number, rx: number, ry: number): void {
  if (has(L, 'spots')) {
    for (const [dx, dy] of [[-0.45, -0.3], [0.4, -0.1], [-0.1, 0.35], [0.55, 0.45]] as const)
      cv.ellipse(cx + dx * rx, cy + dy * ry, 1.6 * L.k + 0.4, 1.3 * L.k + 0.4, L.a, { noEdge: true, flat: true });
  }
  if (has(L, 'stripes')) {
    for (const dx of [-0.5, 0, 0.5]) cv.line(cx + dx * rx, cy - ry * 0.7, cx + dx * rx * 1.15, cy - ry * 0.1, 1.6 * L.k + 0.3, L.a, { noEdge: true, flat: true });
  }
}

function belly(cv: Canvas, L: Look, cx: number, cy: number, rx: number, ry: number): void {
  if (L.back || !has(L, 'belly')) return;
  cv.ellipse(cx, cy, rx, ry, L.c, { noEdge: true });
}

function snout(cv: Canvas, L: Look, cx: number, cy: number, hr: number): void {
  if (L.back || !has(L, 'snout')) return;
  cv.ellipse(cx, cy, hr * 0.55, hr * 0.38, L.c);
  cv.rect(cx - 1, cy - hr * 0.3, 2, 1, L.b.edge);
}

function whiskers(cv: Canvas, L: Look, cx: number, cy: number, hr: number): void {
  if (L.back || !has(L, 'whiskers')) return;
  for (const s of [-1, 1]) {
    cv.line(cx + s * hr * 0.5, cy, cx + s * hr * 1.25, cy - 1, 0.9, ramp(L.b.edge), { flat: true, noEdge: true });
    cv.line(cx + s * hr * 0.5, cy + 1.5, cx + s * hr * 1.2, cy + 2.5, 0.9, ramp(L.b.edge), { flat: true, noEdge: true });
  }
}

function mask(cv: Canvas, L: Look, cx: number, cy: number, hr: number): void {
  if (L.back || !has(L, 'mask')) return;
  cv.ellipse(cx, cy, hr * 0.85, hr * 0.32, L.a, { noEdge: true, flat: true });
}

/** Tête ronde complète : oreilles, ornement, visage. */
function head(cv: Canvas, L: Look, x: number, y: number, hr: number, opts: { faceY?: number } = {}): void {
  ears(cv, L, x, y - hr * 0.75, hr);
  if (feat(L, 'top') !== 'cap' && feat(L, 'top') !== 'halo') headTop(cv, L, x, y - hr * 0.85, hr);
  cv.ellipse(x, y, hr, hr * 0.92, L.b);
  if (feat(L, 'top') === 'cap' || feat(L, 'top') === 'halo') headTop(cv, L, x, y - hr * 0.85, hr);
  if (L.back) return;
  const fy = opts.faceY ?? y;
  mask(cv, L, x, fy - hr * 0.05, hr);
  snout(cv, L, x, fy + hr * 0.42, hr);
  eyes(cv, L, x, fy - hr * 0.08, Math.max(2, hr * 0.42));
  cheeks(cv, L, x, fy + hr * 0.38, hr * 0.62);
  whiskers(cv, L, x, fy + hr * 0.45, hr);
  if (!has(L, 'snout')) mouth(cv, L, x, Math.round(fy + hr * 0.45));
  else mouth(cv, L, x, Math.round(fy + hr * 0.62), feat(L, 'mouth') ?? 'none');
}

function quad(cv: Canvas, L: Look): void {
  const k = L.k;
  const fat = has(L, 'fat') ? 1.2 : has(L, 'slim') ? 0.85 : 1;
  const rx = 12.5 * k * fat;
  const ry = 8 * k * fat;
  const cy = GY - 3.5 * k - ry;
  const hr = (has(L, 'bighead') ? 9.5 : 7.8) * k;
  const legW = 4.2 * k * fat;
  const hy = cy - ry * 0.75;
  if (!L.back) {
    tail(cv, L, CX + rx * 0.6, cy - 1 * k, 1);
    backDecor(cv, L, CX, cy - ry * 0.9, rx * 0.9);
    wings(cv, L, CX, cy - ry * 0.6, 20);
    for (const s of [-1, 1]) cv.line(CX + s * rx * 0.8, cy + 2 * k, CX + s * rx * 0.85, GY - 2, legW, L.b);
    cv.ellipse(CX, cy, rx, ry, L.b);
    markings(cv, L, CX, cy, rx, ry);
    for (const s of [-1, 1]) cv.line(CX + s * 4.5 * k, cy + 3 * k, CX + s * 4.8 * k, GY - 2, legW, L.b);
    belly(cv, L, CX, cy + ry * 0.35, rx * 0.4, ry * 0.45);
    head(cv, L, CX, hy, hr);
  } else {
    head(cv, L, CX, cy - ry * 0.8, hr);
    for (const s of [-1, 1]) cv.line(CX + s * rx * 0.6, cy + 2 * k, CX + s * rx * 0.62, GY - 2, legW, L.b);
    cv.ellipse(CX, cy + 1 * k, rx, ry, L.b);
    markings(cv, L, CX, cy, rx, ry);
    wings(cv, L, CX, cy - ry * 0.4, 20);
    backDecor(cv, L, CX, cy - ry * 0.7, rx * 0.9);
    tail(cv, L, CX + 2 * k, cy + 2 * k, 1);
  }
}

function biped(cv: Canvas, L: Look, humanoid = false): void {
  const k = L.k;
  const fat = has(L, 'fat') ? 1.25 : has(L, 'slim') ? 0.82 : 1;
  const rx = (humanoid ? 7 : 8.5) * k * fat;
  const ry = (humanoid ? 10.5 : 9) * k;
  const legH = (humanoid ? 7 : 4.5) * k;
  const cy = GY - legH - ry + 2 * k;
  const hr = (has(L, 'bighead') ? 9 : humanoid ? 6.4 : 7.4) * k;
  const hy = cy - ry - hr * 0.55;
  const arms = feat(L, 'arms') ?? 'paws';
  const drawArms = (): void => {
    for (const s of [-1, 1]) {
      const sx = CX + s * rx * 0.85;
      const sy = cy - ry * 0.45;
      if (arms === 'none') continue;
      if (arms === 'up') {
        cv.line(sx, sy, sx + s * 6 * k, sy - 8 * k, 3.4 * k, L.b);
        continue;
      }
      if (arms === 'blades') {
        cv.line(sx, sy, sx + s * 5 * k, sy + 5 * k, 3 * k, L.b);
        cv.poly([[sx + s * 4 * k, sy + 3 * k], [sx + s * 7 * k, sy + 6 * k], [sx + s * 3 * k, sy - 9 * k]], L.c);
        continue;
      }
      cv.line(sx, sy, sx + s * 5 * k, sy + 7 * k, (arms === 'big' ? 5 : 3.4) * k, L.b);
      if (arms === 'fists' || arms === 'big') cv.ellipse(sx + s * 5.5 * k, sy + 8 * k, (arms === 'big' ? 4 : 3) * k, (arms === 'big' ? 4 : 3) * k, arms === 'fists' ? L.a : L.b);
      if (arms === 'claws') for (const d of [-1, 0, 1]) cv.line(sx + s * 5 * k, sy + 7 * k, sx + s * (6 + d) * k, sy + 10 * k, 1, ramp(L.c.base), { flat: true });
    }
  };
  if (!L.back) {
    tail(cv, L, CX + rx * 0.5, cy + ry * 0.5, 1);
    wings(cv, L, CX, cy - ry * 0.4, 20);
    backDecor(cv, L, CX, cy - ry * 0.6, rx);
    for (const s of [-1, 1]) cv.line(CX + s * rx * 0.45, cy + ry * 0.5, CX + s * rx * 0.5, GY - 2, (humanoid ? 3.2 : 4.4) * k, L.b);
    for (const s of [-1, 1]) cv.ellipse(CX + s * rx * 0.55, GY - 2, 3 * k, 1.6 * k, L.b);
    if (has(L, 'robe')) cv.poly([[CX - rx, cy], [CX + rx, cy], [CX + rx * 1.3, GY - 2], [CX - rx * 1.3, GY - 2]], L.a);
    cv.ellipse(CX, cy, rx, ry, L.b);
    markings(cv, L, CX, cy, rx, ry);
    belly(cv, L, CX, cy + ry * 0.2, rx * 0.62, ry * 0.62);
    drawArms();
    head(cv, L, CX, hy, hr);
  } else {
    for (const s of [-1, 1]) cv.line(CX + s * rx * 0.45, cy + ry * 0.5, CX + s * rx * 0.5, GY - 2, (humanoid ? 3.2 : 4.4) * k, L.b);
    head(cv, L, CX, hy, hr);
    drawArms();
    if (has(L, 'robe')) cv.poly([[CX - rx, cy], [CX + rx, cy], [CX + rx * 1.3, GY - 2], [CX - rx * 1.3, GY - 2]], L.a);
    cv.ellipse(CX, cy, rx, ry, L.b);
    markings(cv, L, CX, cy, rx, ry);
    wings(cv, L, CX, cy - ry * 0.4, 20);
    backDecor(cv, L, CX, cy - ry * 0.6, rx);
    tail(cv, L, CX + 1, cy + ry * 0.5, 1);
  }
}

function bird(cv: Canvas, L: Look): void {
  const k = L.k;
  const rx = 8 * k * (has(L, 'fat') ? 1.2 : 1);
  const ry = 9 * k;
  const cy = GY - 4 * k - ry;
  const hr = 6.2 * k;
  const hy = cy - ry - hr * 0.3;
  const legs = (): void => {
    for (const s of [-1, 1]) {
      cv.line(CX + s * 3 * k, cy + ry * 0.8, CX + s * 3 * k, GY - 1, 1.6, ramp('#e0a040'), { flat: true });
      cv.line(CX + s * 3 * k, GY - 1, CX + s * 5.5 * k, GY - 1, 1.2, ramp('#e0a040'), { flat: true, noEdge: true });
    }
  };
  const birdHead = (): void => {
    headTop(cv, L, CX, hy - hr * 0.85, hr);
    cv.ellipse(CX, hy, hr, hr, L.b);
    if (L.back) return;
    mask(cv, L, CX, hy, hr);
    eyes(cv, L, CX, hy - 1, Math.max(2, hr * 0.5));
    const beak = feat(L, 'beak') ?? 'short';
    const by = hy + hr * 0.35;
    if (beak === 'long') cv.poly([[CX - 2 * k, by - 1], [CX + 2 * k, by - 1], [CX, by + 8 * k]], ramp('#e8b040'));
    else if (beak === 'hook') cv.poly([[CX - 2.5 * k, by - 1], [CX + 2.5 * k, by - 1], [CX + 1.5 * k, by + 4 * k], [CX - 0.5 * k, by + 5 * k]], ramp('#e0c060'));
    else cv.poly([[CX - 2.2 * k, by - 1], [CX + 2.2 * k, by - 1], [CX, by + 3.5 * k]], ramp('#f0b040'));
  };
  if (!L.back) {
    tail(cv, L, CX, cy + ry * 0.6, 1);
    wings(cv, L, CX, cy - 1 * k, 19);
    legs();
    cv.ellipse(CX, cy, rx, ry, L.b);
    markings(cv, L, CX, cy, rx, ry);
    belly(cv, L, CX, cy + ry * 0.25, rx * 0.6, ry * 0.6);
    birdHead();
  } else {
    legs();
    birdHead();
    cv.ellipse(CX, cy, rx, ry, L.b);
    wings(cv, L, CX, cy - 1 * k, 19);
    tail(cv, L, CX, cy + ry * 0.6, 1);
  }
}

/** Poisson de profil, tête à gauche (le dos est un miroir sans œil). */
function fish(cv: Canvas, L: Look): void {
  const k = L.k;
  const long = has(L, 'long') ? 1.35 : 1;
  const rx = 13 * k * long;
  const ry = (has(L, 'flat') ? 6.5 : 8.5) * k;
  const cx = CX + 2;
  const cy = 30;
  // nageoire caudale
  cv.poly([[cx + rx - 2 * k, cy], [cx + rx + 9 * k, cy - 8 * k], [cx + rx + 6 * k, cy], [cx + rx + 9 * k, cy + 8 * k]], L.a);
  // dorsale
  cv.poly([[cx - rx * 0.4, cy - ry + 1], [cx + rx * 0.1, cy - ry - 7 * k], [cx + rx * 0.4, cy - ry + 2]], L.a);
  if (has(L, 'whiskers')) {
    cv.line(cx - rx + 2 * k, cy + 2 * k, cx - rx - 4 * k, cy + 7 * k, 1.4, L.a, { flat: true });
    cv.line(cx - rx + 3 * k, cy + 3 * k, cx - rx - 1 * k, cy + 9 * k, 1.4, L.a, { flat: true });
  }
  cv.ellipse(cx, cy, rx, ry, L.b);
  markings(cv, L, cx, cy, rx, ry);
  if (has(L, 'belly')) cv.ellipse(cx - 1 * k, cy + ry * 0.45, rx * 0.7, ry * 0.4, L.c, { noEdge: true });
  // pectorale
  cv.poly([[cx - rx * 0.2, cy + 1 * k], [cx + rx * 0.15, cy + 1 * k], [cx + rx * 0.05, cy + 7 * k]], L.a);
  if (has(L, 'horn')) cv.poly([[cx - rx + 2 * k, cy - 3 * k], [cx - rx + 4 * k, cy - 6 * k], [cx - rx - 7 * k, cy - 6 * k]], L.c);
  if (has(L, 'crown')) headTop(cv, { ...L, f: new Set(['top:crown']) }, cx - rx * 0.45, cy - ry, ry);
  if (!L.back) {
    const ex = Math.round(cx - rx * 0.55);
    const ey = Math.round(cy - ry * 0.25);
    if (L.eye === 'angry') {
      cv.rect(ex - 1, ey - 1, 3, 3, [24, 20, 32]);
      cv.rect(ex - 2, ey - 3, 5, 1, L.b.edge);
    } else {
      cv.rect(ex - 1, ey - 1, 3, 3, [248, 248, 240]);
      cv.rect(ex - 1, ey, 2, 2, [24, 20, 32]);
    }
    cv.rect(Math.round(cx - rx + 1), Math.round(cy + ry * 0.2), 3, 1, L.b.edge);
  }
}

function serpent(cv: Canvas, L: Look): void {
  const k = L.k;
  const hr = 6 * k;
  const coils = (): void => {
    cv.ellipse(CX, GY - 4 * k, 13 * k, 4.5 * k, L.b);
    cv.ellipse(CX + 1 * k, GY - 9.5 * k, 10.5 * k, 4.2 * k, L.b);
    markings(cv, L, CX, GY - 7 * k, 11 * k, 4 * k);
  };
  const neckTop = GY - 26 * k;
  if (!L.back) {
    tail(cv, L, CX + 11 * k, GY - 4 * k, 1);
    wings(cv, L, CX, neckTop + 6 * k, 18);
    coils();
    cv.line(CX + 3 * k, GY - 12 * k, CX, neckTop + 4 * k, 6.5 * k, L.b);
    if (has(L, 'belly')) cv.line(CX + 2.6 * k, GY - 12 * k, CX, neckTop + 6 * k, 2.6 * k, L.c, { noEdge: true, flat: true });
    if (has(L, 'hood')) cv.ellipse(CX, neckTop + 2 * k, 9 * k, 7.5 * k, L.a);
    head(cv, L, CX, neckTop, hr);
  } else {
    if (has(L, 'hood')) cv.ellipse(CX, neckTop + 2 * k, 9 * k, 7.5 * k, L.a);
    head(cv, L, CX, neckTop, hr);
    cv.line(CX + 3 * k, GY - 12 * k, CX, neckTop + 4 * k, 6.5 * k, L.b);
    coils();
    wings(cv, L, CX, neckTop + 6 * k, 18);
    tail(cv, L, CX + 8 * k, GY - 5 * k, 1);
  }
}

function insect(cv: Canvas, L: Look): void {
  const k = L.k;
  const cy = GY - 14 * k;
  const hr = 5.5 * k;
  const legs = (): void => {
    for (const s of [-1, 1])
      for (const dy of [-3, 1, 5]) cv.line(CX + s * 4 * k, cy + dy * k, CX + s * 9 * k, cy + (dy + 6) * k, 1.4, ramp(L.b.dark), { flat: true });
  };
  if (!L.back) {
    wings(cv, L, CX, cy - 2 * k, 17);
    legs();
    if (has(L, 'pincers')) for (const s of [-1, 1]) cv.poly([[CX + s * 3 * k, cy + 5 * k], [CX + s * 9 * k, GY - 1], [CX + s * 5 * k, GY - 1]], L.a);
    cv.ellipse(CX, cy + 6 * k, 6 * k, 8 * k, L.b);
    markings(cv, L, CX, cy + 6 * k, 6 * k, 8 * k);
    belly(cv, L, CX, cy + 7 * k, 3 * k, 5 * k);
    cv.ellipse(CX, cy - 3 * k, 5 * k, 4 * k, L.b);
    if (has(L, 'stinger')) cv.poly([[CX - 2 * k, GY - 4 * k], [CX + 2 * k, GY - 4 * k], [CX, GY]], L.c);
    if (feat(L, 'arms') === 'blades') for (const s of [-1, 1]) cv.poly([[CX + s * 4 * k, cy - 2 * k], [CX + s * 7 * k, cy], [CX + s * 10 * k, cy - 12 * k]], L.c);
    head(cv, L, CX, cy - 9 * k, hr);
  } else {
    legs();
    head(cv, L, CX, cy - 9 * k, hr);
    cv.ellipse(CX, cy - 3 * k, 5 * k, 4 * k, L.b);
    cv.ellipse(CX, cy + 6 * k, 6 * k, 8 * k, L.b);
    markings(cv, L, CX, cy + 6 * k, 6 * k, 8 * k);
    wings(cv, L, CX, cy - 2 * k, 17);
  }
}

/** Larve ou chrysalide : anneaux empilés. */
function larva(cv: Canvas, L: Look): void {
  const k = L.k;
  if (has(L, 'cocoon')) {
    cv.ellipse(CX, GY - 14 * k, 8 * k, 14 * k, L.b);
    for (const dy of [-6, 0, 6]) cv.line(CX - 6 * k, GY - 14 * k + dy * k, CX + 6 * k, GY - 13 * k + dy * k, 1.2, ramp(L.b.edge), { flat: true, noEdge: true });
    eyes(cv, L, CX, GY - 20 * k, 3 * k);
    return;
  }
  const rings = [[CX + 8 * k, GY - 4 * k, 4.5], [CX + 2 * k, GY - 5 * k, 5], [CX - 3 * k, GY - 9 * k, 5.2], [CX - 4 * k, GY - 16 * k, 5.6]] as const;
  for (const [x, y, r] of rings) {
    cv.ellipse(x, y, r * k, r * k, L.b);
    if (!L.back && has(L, 'spots')) cv.ellipse(x, y + r * k * 0.35, 1.5 * k, 1.2 * k, L.a, { noEdge: true, flat: true });
  }
  headTop(cv, L, CX - 4 * k, GY - 22 * k, 6 * k);
  if (!L.back) {
    eyes(cv, L, CX - 4 * k, GY - 17 * k, 2.6 * k);
    mouth(cv, L, Math.round(CX - 4 * k), Math.round(GY - 13 * k));
  }
}

function blob(cv: Canvas, L: Look): void {
  const k = L.k;
  const rx = 14 * k;
  const ry = 11 * k;
  const cy = GY - ry;
  backDecor(cv, L, CX, cy - ry * 0.8, rx * 0.8);
  cv.ellipse(CX, cy, rx, ry, L.b);
  if (has(L, 'drips')) for (const dx of [-0.7, 0.2, 0.8]) cv.ellipse(CX + dx * rx, GY - 2 * k, 3 * k, 3 * k, L.b);
  markings(cv, L, CX, cy, rx, ry);
  if (feat(L, 'arms') === 'stubs') for (const s of [-1, 1]) cv.ellipse(CX + s * rx * 0.95, cy + 2 * k, 3 * k, 4 * k, L.b);
  headTop(cv, L, CX, cy - ry * 0.9, rx * 0.6);
  if (!L.back) {
    eyes(cv, L, CX, cy - ry * 0.25, Math.max(2, rx * 0.3));
    cheeks(cv, L, CX, cy + 1 * k, rx * 0.45);
    mouth(cv, L, CX, Math.round(cy + ry * 0.2));
  }
}

function plant(cv: Canvas, L: Look): void {
  const k = L.k;
  const kind = feat(L, 'plant') ?? 'flower';
  const leaf = ramp('#58a848');
  if (kind === 'tree') {
    cv.line(CX, GY - 2, CX, GY - 16 * k, 7 * k, ramp('#8a6040'));
    for (const s of [-1, 1]) cv.line(CX + s * 2 * k, GY - 12 * k, CX + s * 10 * k, GY - 18 * k, 3 * k, ramp('#8a6040'));
    for (const [dx, dy, r] of [[-7, -24, 8], [7, -24, 8], [0, -31, 9]] as const) cv.ellipse(CX + dx * k, GY + dy * k, r * k, r * k * 0.85, L.a);
    if (!L.back) {
      eyes(cv, L, CX, GY - 12 * k, 2.4 * k);
      mouth(cv, L, CX, Math.round(GY - 8 * k));
    }
    return;
  }
  // tige, feuilles, pieds-racines
  for (const s of [-1, 1]) cv.line(CX + s * 2 * k, GY - 5 * k, CX + s * 6 * k, GY - 1, 2.4 * k, ramp(L.b.dark));
  cv.line(CX, GY - 4 * k, CX, GY - 16 * k, 3 * k, leaf);
  for (const s of [-1, 1]) cv.ellipse(CX + s * 6 * k, GY - 10 * k, 5 * k, 2.4 * k, leaf);
  const hy = GY - 24 * k;
  if (kind === 'flower') {
    for (let i = 0; i < 6; i++) {
      const a = (i / 6) * Math.PI * 2;
      cv.ellipse(CX + Math.cos(a) * 7 * k, hy + Math.sin(a) * 7 * k, 4.2 * k, 4.2 * k, L.a);
    }
    cv.ellipse(CX, hy, 6.5 * k, 6.5 * k, L.b);
  } else if (kind === 'pod') {
    cv.ellipse(CX, hy, 9 * k, 10 * k, L.b);
    if (!L.back) cv.ellipse(CX, hy + 4 * k, 5 * k, 3 * k, L.c, { noEdge: true });
    cv.ellipse(CX, hy - 9 * k, 4 * k, 2.5 * k, L.a);
  } else if (kind === 'trap') {
    cv.ellipse(CX, hy, 10 * k, 9 * k, L.b);
    if (!L.back) {
      cv.ellipse(CX, hy + 3 * k, 7 * k, 3.4 * k, ramp('#c03040'));
      for (const dx of [-4, -1.5, 1.5, 4]) cv.poly([[CX + dx * k - 1, hy + 1 * k], [CX + dx * k + 1, hy + 1 * k], [CX + dx * k, hy + 3 * k]], ramp('#f8f8f0'), { noEdge: true });
    }
    cv.ellipse(CX, hy - 9 * k, 3 * k, 3 * k, L.a);
  } else {
    // bulbe (morelle) : tête-bulbe et touffe
    cv.ellipse(CX, hy, 8 * k, 8.5 * k, L.b);
    for (const dx of [-4, 0, 4]) cv.ellipse(CX + dx * k, hy - 9 * k, 2.4 * k, 5 * k, L.a);
  }
  if (!L.back) {
    eyes(cv, L, CX, hy - (kind === 'trap' ? 4 : 0) * k, 2.6 * k);
    if (kind !== 'trap') mouth(cv, L, CX, Math.round(hy + 3 * k));
  }
}

function octo(cv: Canvas, L: Look): void {
  const k = L.k;
  const hy = GY - 20 * k;
  for (const dx of [-9, -4.5, 0, 4.5, 9]) {
    cv.line(CX + dx * 0.6 * k, hy + 6 * k, CX + dx * k, GY - 3 * k, 3.4 * k, L.b);
    cv.ellipse(CX + dx * k + (dx > 0 ? 1.5 : dx < 0 ? -1.5 : 0) * k, GY - 2.5 * k, 2.4 * k, 2 * k, L.b);
  }
  backDecor(cv, L, CX, hy - 9 * k, 10 * k);
  cv.ellipse(CX, hy, 10 * k, 10 * k, L.b);
  markings(cv, L, CX, hy - 2 * k, 9 * k, 8 * k);
  headTop(cv, L, CX, hy - 9 * k, 8 * k);
  if (!L.back) {
    belly(cv, L, CX, hy + 5 * k, 6 * k, 3.4 * k);
    eyes(cv, L, CX, hy + 1 * k, 3.6 * k);
    mouth(cv, L, CX, Math.round(hy + 5 * k));
  }
}

function crab(cv: Canvas, L: Look): void {
  const k = L.k;
  const cy = GY - 9 * k;
  for (const s of [-1, 1])
    for (const d of [0, 1, 2]) cv.line(CX + s * (6 + d * 2) * k, cy + 2 * k, CX + s * (10 + d * 2.5) * k, GY - 1, 1.8 * k, L.b);
  for (const s of [-1, 1]) {
    cv.line(CX + s * 9 * k, cy - 1 * k, CX + s * 14 * k, cy - 9 * k, 3.4 * k, L.b);
    const big = has(L, 'bigclaw') && s === 1 ? 1.5 : 1;
    cv.ellipse(CX + s * 15 * k, cy - 13 * k, 5 * k * big, 4 * k * big, L.a);
    cv.poly([[CX + s * 15 * k, cy - 14 * k], [CX + s * (17 + 4 * big) * k, cy - (19 + 4 * big) * k], [CX + s * 13 * k, cy - (18 + 3 * big) * k]], L.a);
  }
  if (!L.back) for (const s of [-1, 1]) cv.line(CX + s * 3 * k, cy - 5 * k, CX + s * 4 * k, cy - 11 * k, 1.6, L.b, { flat: true });
  backDecor(cv, L, CX, cy - 7 * k, 11 * k);
  cv.ellipse(CX, cy, 12 * k, 8 * k, L.b);
  markings(cv, L, CX, cy, 12 * k, 8 * k);
  if (!L.back) {
    for (const s of [-1, 1]) {
      cv.ellipse(CX + s * 4 * k, cy - 11 * k, 2.4 * k, 2.4 * k, ramp('#f8f8f0'));
      cv.rect(Math.round(CX + s * 4 * k), Math.round(cy - 11 * k), 1, 2, [24, 20, 32]);
    }
    mouth(cv, L, CX, Math.round(cy + 1 * k));
  }
}

function orb(cv: Canvas, L: Look): void {
  const k = L.k;
  const shape = feat(L, 'shape') ?? 'sphere';
  const r = 11 * k;
  const cy = GY - r - 3 * k;
  if (has(L, 'magnets')) for (const s of [-1, 1]) {
    cv.line(CX + s * r * 0.9, cy, CX + s * (r + 6 * k), cy, 3 * k, ramp('#9098a8'));
    cv.ellipse(CX + s * (r + 6 * k), cy, 3 * k, 4 * k, s === -1 ? ramp('#d04040') : ramp('#4060d0'));
  }
  wings(cv, L, CX, cy, 18);
  backDecor(cv, L, CX, cy - r * 0.8, r * 0.8);
  ears(cv, L, CX, cy - r * 0.75, r);
  if (shape === 'crystal') cv.poly([[CX, cy - r * 1.4], [CX + r, cy - r * 0.2], [CX + r * 0.6, cy + r], [CX - r * 0.6, cy + r], [CX - r, cy - r * 0.2]], L.b);
  else if (shape === 'diamond') cv.poly([[CX, cy - r * 1.3], [CX + r, cy], [CX, cy + r * 1.1], [CX - r, cy]], L.b);
  else if (shape === 'cube') cv.poly([[CX - r * 0.9, cy - r * 0.6], [CX, cy - r * 1.1], [CX + r * 0.9, cy - r * 0.6], [CX + r * 0.9, cy + r * 0.7], [CX, cy + r * 1.1], [CX - r * 0.9, cy + r * 0.7]], L.b);
  else if (shape === 'bulb') {
    cv.rect(CX - 4 * k, cy + r * 0.7, 8 * k, 4 * k, [120, 120, 136]);
    cv.ellipse(CX, cy - 2 * k, r, r * 1.05, L.b);
  } else cv.ellipse(CX, cy, r, r, L.b);
  if (has(L, 'band')) cv.ellipse(CX, cy + 1 * k, r * 0.98, 2.4 * k, L.a, { noEdge: true, flat: true });
  markings(cv, L, CX, cy, r, r);
  headTop(cv, L, CX, cy - r * 0.95, r * 0.7);
  if (feat(L, 'arms') === 'stubs') for (const s of [-1, 1]) cv.ellipse(CX + s * r * 1.05, cy + 3 * k, 2.6 * k, 3.4 * k, L.b);
  if (!L.back) {
    eyes(cv, L, CX, cy - 1 * k, Math.max(2, r * 0.36));
    mouth(cv, L, CX, Math.round(cy + r * 0.4));
  }
}

function golem(cv: Canvas, L: Look): void {
  const k = L.k;
  const cy = GY - 13 * k;
  if (feat(L, 'arms') !== 'none') for (const s of [-1, 1]) {
    cv.line(CX + s * 9 * k, cy - 2 * k, CX + s * 14 * k, cy + 5 * k, 4 * k, L.b);
    cv.ellipse(CX + s * 15 * k, cy + 7 * k, 4.5 * k, 4 * k, L.a);
  }
  for (const s of [-1, 1]) cv.ellipse(CX + s * 6 * k, GY - 3 * k, 4.5 * k, 3.5 * k, L.b);
  backDecor(cv, L, CX, cy - 10 * k, 10 * k);
  cv.ellipse(CX, cy, 12 * k, 11 * k, L.b);
  if (!L.back) {
    cv.ellipse(CX - 5 * k, cy - 4 * k, 3 * k, 2 * k, L.a, { noEdge: true });
    cv.ellipse(CX + 6 * k, cy + 5 * k, 3.4 * k, 2.2 * k, L.a, { noEdge: true });
  }
  markings(cv, L, CX, cy, 12 * k, 11 * k);
  headTop(cv, L, CX, cy - 10 * k, 8 * k);
  if (!L.back) {
    eyes(cv, L, CX, cy - 3 * k, 4 * k);
    mouth(cv, L, CX, Math.round(cy + 3 * k));
  }
}

/** Spectre ou miasme flottant : corps en goutte qui s'effiloche vers le bas. */
function ghost(cv: Canvas, L: Look): void {
  const k = L.k;
  const cy = GY - 18 * k;
  const r = 10 * k;
  backDecor(cv, L, CX, cy - r, r);
  cv.poly([[CX - r, cy], [CX + r, cy], [CX + r * 0.8, cy + r * 1.1], [CX + r * 0.4, cy + r * 0.8], [CX, cy + r * 1.4], [CX - r * 0.4, cy + r * 0.8], [CX - r * 0.8, cy + r * 1.1]], L.b);
  cv.ellipse(CX, cy, r, r, L.b);
  if (feat(L, 'arms') === 'stubs' || feat(L, 'arms') === 'claws') for (const s of [-1, 1]) cv.poly([[CX + s * r * 0.7, cy], [CX + s * r * 1.6, cy - 2 * k], [CX + s * r * 1.1, cy + 4 * k]], L.b);
  markings(cv, L, CX, cy, r, r);
  ears(cv, L, CX, cy - r * 0.75, r);
  headTop(cv, L, CX, cy - r * 0.9, r * 0.7);
  if (!L.back) {
    eyes(cv, L, CX, cy - 2 * k, Math.max(2, r * 0.38));
    mouth(cv, L, CX, Math.round(cy + r * 0.35), feat(L, 'mouth') ?? 'fang');
  }
}

/** Méduse : ombrelle et filaments. */
function jelly(cv: Canvas, L: Look): void {
  const k = L.k;
  const hy = GY - 24 * k;
  for (const dx of [-6, -2, 2, 6]) cv.line(CX + dx * k, hy + 4 * k, CX + dx * 1.3 * k, GY - 2, 1.8 * k, L.a);
  cv.ellipse(CX, hy, 11 * k, 9 * k, L.b);
  cv.rect(CX - 11 * k, hy + 2 * k, 22 * k + 1, 3 * k, L.b.edge);
  cv.ellipse(CX, hy + 3 * k, 11 * k, 2 * k, L.b, { noEdge: true });
  if (has(L, 'gems')) for (const dx of [-5, 5]) cv.ellipse(CX + dx * k, hy - 4 * k, 2 * k, 2 * k, L.c);
  if (!L.back) {
    eyes(cv, L, CX, hy - 1 * k, 3.4 * k);
    mouth(cv, L, CX, Math.round(hy + 3 * k), 'none');
  }
}

export function drawTemplate(id: TemplateId, cv: Canvas, L: Look): void {
  switch (id) {
    case 'quad': return quad(cv, L);
    case 'biped': return biped(cv, L);
    case 'humanoid': return biped(cv, L, true);
    case 'bird': return bird(cv, L);
    case 'fish': return fish(cv, L);
    case 'serpent': return serpent(cv, L);
    case 'insect': return insect(cv, L);
    case 'larva': return larva(cv, L);
    case 'blob': return blob(cv, L);
    case 'plant': return plant(cv, L);
    case 'octo': return octo(cv, L);
    case 'crab': return crab(cv, L);
    case 'orb': return orb(cv, L);
    case 'golem': return golem(cv, L);
    case 'ghost': return ghost(cv, L);
    case 'jelly': return jelly(cv, L);
  }
}
