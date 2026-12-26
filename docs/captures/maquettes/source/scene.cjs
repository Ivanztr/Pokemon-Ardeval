const { Img, hash } = require('./draw.cjs'); const P = require('./palette.cjs');
const T = 16;
/* ---------- thèmes : chaque biome choisit ses gammes dans la palette commune ---------- */
const H = P.herbe, F = P.feuillage, E = P.terre, SA = P.sable, R = P.roche, ST = P.pierre, W = P.eau, K = P.encre;
const THEMES = {
  prairie: { g: [H[2], H[3], H[4]], tall: [H[1], H[2], H[3], H[4]], path: [E[3], E[4], E[5]], bank: E[2], water: W, tree: 'round', leaf: [H[0], H[1], H[2], H[3], H[4]], roof: P.rouge, wall: [SA[0], SA[2], SA[3]], flowers: true },
  foret:   { g: [H[1], H[2], H[3]], tall: [F[0], F[1], H[1], H[2]], path: [E[2], E[3], E[4]], bank: E[1], water: W, tree: 'round', leaf: [F[0], F[1], F[2], F[3], F[4]], roof: [E[0], E[1], E[2], E[3]], wall: [E[2], E[4], E[5]], tint: [0.94, 1.0, 0.97] },
  plage:   { g: [SA[1], SA[2], SA[3]], tall: [H[1], H[2], H[3], H[4]], path: [SA[0], SA[1], SA[2]], bank: SA[0], water: [W[1], W[2], W[3], W[4], W[5], K[7]], tree: 'palm', leaf: [H[0], H[1], H[2], H[3], H[4]], roof: [W[0], W[1], W[2], W[3]], wall: [K[5], K[6], K[7]] },
  desert:  { g: [SA[0], SA[1], SA[2]], tall: [E[2], E[3], SA[0], SA[1]], path: [R[3], E[4], E[5]], bank: R[2], water: W, tree: 'cactus', leaf: [H[0], H[1], H[2], H[3], H[4]], roof: [R[0], R[1], R[2], R[3]], wall: [R[3], E[5], SA[3]], tint: [1.03, 1.0, 0.94] },
  neige:   { g: [ST[4], K[6], K[7]], tall: [F[1], F[2], F[4], K[6]], path: [K[4], K[5], ST[4]], bank: ST[3], water: [W[1], W[2], W[3], W[4], W[5], K[7]], tree: 'fir', leaf: [F[0], F[1], F[2], F[3], F[4]], snow: true, roof: P.rouge, wall: [E[2], E[3], E[4]], tint: [0.96, 0.99, 1.04] },
  volcan:  { g: [K[1], K[2], K[3]], tall: [R[0], R[1], R[2], P.feu[1]], path: [R[1], E[2], E[3]], bank: R[0], water: [R[0], P.feu[0], P.feu[1], P.feu[2], P.feu[3], P.feu[3]], lava: true, tree: 'burnt', leaf: [K[0], E[0], R[0], R[1], R[2]], roof: [K[0], K[1], K[2], K[3]], wall: [ST[1], ST[2], ST[3]], tint: [1.07, 0.96, 0.92] },
};
/* ---------- terrain : masque arrondi, puis bords ---------- */
function mask(rows, chars, r = 6) {
  const at = (x, y) => chars.includes((rows[Math.max(0, Math.min(rows.length - 1, y))] || '')[Math.max(0, Math.min(rows[0].length - 1, x))]);
  return (px, py) => {
    const tx = Math.floor(px / T), ty = Math.floor(py / T), lx = px - tx * T + 0.5, ly = py - ty * T + 0.5;
    const sx = lx < T / 2 ? -1 : 1, sy = ly < T / 2 ? -1 : 1;
    const dx = sx < 0 ? lx : T - lx, dy = sy < 0 ? ly : T - ly;
    const me = at(tx, ty), h = at(tx + sx, ty), v = at(tx, ty + sy), d = at(tx + sx, ty + sy);
    if (dx < r && dy < r) {
      const far = (r - dx) ** 2 + (r - dy) ** 2 > r * r;
      if (me && !h && !v && far) return false;
      if (!me && h && v && d && far) return true;
    }
    return me;
  };
}
function terrain(img, rows, th) {
  const w = img.w, h = img.h, [gd, gb, gl] = th.g;
  // Sol : aplat, puis touffes espacées (pas de bruit uniforme).
  img.rect(0, 0, w, h, gb);
  for (let cy = 0; cy < h / 8; cy++) for (let cx = 0; cx < w / 8; cx++) {
    const n = hash(cx, cy, 7), ox = cx * 8 + (hash(cx, cy, 8) * 4 | 0), oy = cy * 8 + (hash(cx, cy, 9) * 4 | 0);
    if (n < 0.22) img.map(['.l..', 'l.d.', '.dd.'], ox, oy, { l: gl, d: gd });
    else if (n < 0.36) img.map(['l.l', '.l.'], ox, oy, { l: gl });
    else if (n < 0.46) img.map(['dd.', '.d.'], ox, oy, { d: gd });
  }
  // Chemin : bord sombre côté sol, liseré clair, cailloux rares.
  const isPath = mask(rows, '.=', 6), [pd, pb, pl] = th.path;
  for (let y = 0; y < h; y++) for (let x = 0; x < w; x++) {
    if (!isPath(x, y)) continue;
    const up = isPath(x, y - 1), dn = isPath(x, y + 1), lf = isPath(x - 1, y), rt = isPath(x + 1, y);
    let c = pb;
    if (!up || (!isPath(x, y - 2) && hash(x >> 1, y, 3) < 0.6)) c = pd;
    else if (!lf || !rt) c = pd; else if (!dn) c = pl;
    img.px(x, y, c);
  }
  for (let cy = 0; cy < h / 8; cy++) for (let cx = 0; cx < w / 8; cx++) {
    const ox = cx * 8 + 2 + (hash(cx, cy, 18) * 3 | 0), oy = cy * 8 + 2 + (hash(cx, cy, 19) * 3 | 0), n = hash(cx, cy, 17);
    if (![0, 2].every((a) => isPath(ox + a - 2, oy) && isPath(ox + a + 1, oy + 2) && isPath(ox + a, oy - 2))) continue;
    if (n < 0.2) img.map(['ll.', 'ldd', '.d.'], ox, oy, { l: pl, d: pd }); else if (n < 0.4) img.map(['l.', '.l'], ox, oy, { l: pl }); else if (n < 0.5) img.px(ox, oy, pd);
  }
  // Eau : berge haute dans l'ombre, écume sur les autres bords, reflets.
  const isW = mask(rows, '~', 7), wa = th.water;
  const dist = (x, y, dx, dy, m) => { for (let i = 1; i <= m; i++) if (!isW(x + dx * i, y + dy * i)) return i; return 99; };
  for (let y = 0; y < h; y++) for (let x = 0; x < w; x++) {
    if (!isW(x, y)) { if (isW(x, y + 1) || isW(x + 1, y) || isW(x - 1, y) || isW(x, y - 1)) img.px(x, y, th.bank); continue; }
    const u = dist(x, y, 0, -1, 8), s = Math.min(dist(x, y, -1, 0, 3), dist(x, y, 1, 0, 3), dist(x, y, 0, 1, 3));
    let c = wa[2];
    if (u <= 3) c = th.bank; else if (u === 4) c = wa[0]; else if (u <= 6 || (u === 7 && (x + y) % 2)) c = wa[1];
    else if (s === 1) c = wa[5]; else if (s === 2) c = wa[3];
    img.px(x, y, c);
  }
  for (let cy = 0; cy < h / 8; cy++) for (let cx = 0; cx < w / 12; cx++) {
    const ox = cx * 12 + (hash(cx, cy, 28) * 6 | 0) + (cy % 2) * 4, oy = cy * 8 + (hash(cx, cy, 29) * 3 | 0), n = hash(cx, cy, 27);
    const ok = [-3, 0, 4, 8].every((a) => isW(ox + a, oy) && isW(ox + a, oy + 4) && isW(ox + a, oy - 8)); if (!ok) continue;
    if (n < 0.45) img.map(['.llll.', 'l....l'], ox, oy, { l: wa[3] }); else if (n < 0.62) img.map(['.www..', 'l...ll'], ox, oy, { l: wa[3], w: wa[4] }); else if (n < 0.7 && th.lava) img.map(['.oo.', 'owwo', '.oo.'], ox, oy, { o: wa[3], w: wa[4] });
  }
  rows.forEach((r, ty) => [...r].forEach((ch, tx) => {
    const x = tx * T, y = ty * T;
    if (ch === '"') tall(img, x, y, th); if (ch === '*') flowers(img, x, y, th);
  }));
}
function tall(img, x, y, th) {
  const [a, b, c, d] = th.tall, key = { a, b, c, d };
  const t = ['...d...d', '.d.c.d.c', '.c.cdc.c', 'dcbccbdc', 'cbbcbbcb', 'bbabbabb', 'babbabba', '.aabaab.'];
  for (let j = 0; j < 2; j++) for (let i = 0; i < 2; i++) img.map(t, x + i * 8, y + j * 8, key);
}
function flowers(img, x, y, th) {
  const f = (ox, oy, p, m) => img.map(['.p.', 'pmp', '.p.', '.s.', 's..'], x + ox, y + oy, { p, m, s: th.g[0] });
  f(2, 1, P.chair[4], P.feu[3]); f(9, 3, K[7], P.feu[2]); f(4, 9, P.feu[2], P.rouge[2]); f(11, 10, P.chair[5], P.chair[4]);
}
/* ---------- volumes : amas de sphères éclairés en haut à gauche ---------- */
function blob(img, ox, oy, spheres, ramp, seed = 0) {
  const inS = (x, y) => { let best = null; for (const s of spheres) { const dx = x + 0.5 - s[0], dy = y + 0.5 - s[1]; if (dx * dx + dy * dy <= s[2] * s[2] && (!best || s[3] >= best[3])) best = s; } return best; };
  let x0 = 1e9, x1 = -1e9, y0 = 1e9, y1 = -1e9; for (const s of spheres) { x0 = Math.min(x0, s[0] - s[2]); x1 = Math.max(x1, s[0] + s[2]); y0 = Math.min(y0, s[1] - s[2]); y1 = Math.max(y1, s[1] + s[2]); }
  const mid = (y0 + y1) / 2, half = (y1 - y0) / 2;
  for (let y = Math.floor(y0) - 1; y <= y1 + 1; y++) for (let x = Math.floor(x0) - 1; x <= x1 + 1; x++) {
    const s = inS(x, y); if (!s) continue;
    const edge = !inS(x - 1, y) || !inS(x + 1, y) || !inS(x, y - 1) || !inS(x, y + 1);
    const nx = (x + 0.5 - s[0]) / s[2], ny = (y + 0.5 - s[1]) / s[2];
    let v = -nx * 0.45 - ny * 0.75 - ((y - mid) / half) * 0.45 + (hash(x >> 1, y, seed) - 0.5) * 0.34;
    let i = v > 0.95 ? 4 : v > 0.35 ? 3 : v > -0.35 ? 2 : 1; if (edge) i = y > mid ? 0 : Math.min(i, 1);
    img.px(ox + x, oy + y, ramp[i]);
  }
}
const groundShadow = (img, cx, cy, rx, ry) => { for (let y = -ry; y <= ry; y++) for (let x = -rx; x <= rx; x++) if ((x / rx) ** 2 + (y / ry) ** 2 <= 1) img.shade(cx + x, cy + y); };
/** Arbre posé sur la case (tx, ty) : 16 px au sol, 26 px de haut. */
function tree(img, tx, ty, th) {
  const x = tx * T, y = ty * T, L = th.leaf, k = (tx * 7 + ty * 13);
  if (th.tree === 'cactus') {
    groundShadow(img, x + 10, y + 14, 6, 2);
    const col = (cx, y0, y1, r) => { for (let j = y0; j <= y1; j++) for (let i = -r; i <= r; i++) { const cap = j - y0 < 2 && Math.abs(i) > r - (2 - (j - y0)) + 0; if (cap) continue; const e = Math.abs(i) === r || j === y0; img.px(x + cx + i, y + j, e ? L[0] : i < 0 ? L[3] : i === 0 ? L[2] : L[1]); } };
    img.rect(x + 3, y + 5, 10, 3, L[1]); img.rect(x + 3, y + 7, 10, 1, L[0]); col(3, -1, 7, 2); col(13, 1, 7, 2); col(8, -8, 14, 3);
    img.px(x + 7, y - 9, P.chair[4]); img.px(x + 8, y - 9, P.chair[5]); img.px(x + 8, y - 10, P.chair[4]);
    for (const [a, b] of [[6, -3], [8, 1], [6, 5], [8, 9], [2, 2], [13, 4]]) img.px(x + a, y + b, SA[3]); return;
  }
  if (th.tree === 'palm') {
    groundShadow(img, x + 10, y + 14, 6, 2);
    for (let j = 0; j < 18; j++) { const c = x + 8 + Math.round(Math.sin(j / 7) * 2) - 1; img.rect(c - 1, y - 3 + j, 4, 1, E[1]); img.px(c, y - 3 + j, j % 3 ? E[3] : E[2]); img.px(c + 1, y - 3 + j, j % 3 ? E[4] : E[3]); }
    const frond = (dx, dy, len, drop) => { for (let i = 0; i <= len; i++) { const t = i / len, fx = x + 8 + dx * i, fy = y - 5 + dy * i + drop * t * t * 6; for (let q = 0; q < 4 - Math.round(t * 2); q++) img.px(Math.round(fx), Math.round(fy) + q, q === 0 ? L[4] : q === 1 ? L[3] : q === 2 ? L[2] : L[1]); if (i % 2) img.px(Math.round(fx), Math.round(fy) + 4 - Math.round(t * 2), L[0]); } };
    frond(-0.6, -0.9, 7, 1); frond(0.6, -0.9, 7, 1); frond(-1, -0.45, 10, 1.4); frond(1, -0.45, 10, 1.4); frond(-1, 0.1, 9, 1.3); frond(1, 0.1, 9, 1.3); img.rect(x + 7, y - 3, 2, 2, E[1]); img.px(x + 7, y - 3, E[3]); return;
  }
  if (th.tree === 'fir') {
    groundShadow(img, x + 9, y + 14, 8, 2); img.rect(x + 6, y + 10, 4, 5, E[1]); img.rect(x + 7, y + 10, 1, 4, E[2]);
    const tier = (top, bot, half) => { for (let j = top; j <= bot; j++) { const r = Math.round(((j - top) / (bot - top)) * half); const lim = r - ((j === bot) ? 1 : 0); for (let i = -lim; i <= lim; i++) { if (j === bot && (i + 40) % 3 === 0) continue; const e = Math.abs(i) >= lim || j === bot; let c = e ? L[0] : i < -r * 0.2 ? L[2] : L[1]; if (th.snow && !e) { const t = (j - top) / (bot - top); if (t < 0.55 + hash(i, j, 5) * 0.2 && i < r * 0.55) c = i < 0 ? K[7] : ST[4]; } img.px(x + 8 + i, y + j, c); } } };
    tier(1, 12, 8); tier(-5, 6, 7); tier(-11, 0, 5); return;
  }
  if (th.tree === 'burnt') {
    groundShadow(img, x + 9, y + 14, 6, 2);
    const rows = ['....k.......k...', '....kk.....kk...', '.k...kk....k....', '.kk...kk..kk....', '..kk..kmk.k...k.', '...kk.kmkkk..kk.', '....kkkmkk..kk..', '......kmmk.kk...', '......kmmkkk....', '......klmmk.....', '......klmk......', '......klmk......', '......klmk......', '.....kllmkk.....', '....kklmmmkk....'];
    img.map(rows, x, y, { k: K[0], m: E[0], l: E[1] }); return;
  }
  groundShadow(img, x + 9, y + 14, 9, 3);
  img.rect(x + 5, y + 8, 6, 7, E[0]); img.rect(x + 6, y + 8, 4, 6, E[1]); img.rect(x + 6, y + 9, 2, 5, E[2]); img.px(x + 4, y + 14, E[0]); img.px(x + 11, y + 14, E[0]);
  const j = (n) => (hash(k, n, 3) - 0.5) * 1.6;
  blob(img, x, y, [[8 + j(1), -4, 6.2, 0], [3.6, 0 + j(2), 5.4, 1], [12.4, 0 + j(3), 5.4, 1], [8, 3.5, 6, 2], [3.4, 6 + j(4), 4.4, 3], [12.6, 6 + j(5), 4.4, 3]], L, k);
}
/* ---------- maison : toit 2 cases + façade 1 case, comme sur les cartes ---------- */
function house(img, tx, ty, w, th, door) {
  const x = tx * T, y = ty * T, W2 = w * T, [r0, r1, r2, r3] = th.roof, [w0, w1, w2] = th.wall, wy = y + 2 * T;
  for (let j = 0; j < 20; j++) for (let i = 0; i < 5; i++) img.shade(x + W2 + i, wy - 6 + j + 2); for (let i = 0; i < W2 + 5; i++) { img.shade(x + i, wy + 16); img.shade(x + i, wy + 17); }
  // Façade
  img.rect(x + 1, wy - 2, W2 - 2, 18, w1);
  for (let i = 0; i < W2 - 2; i++) { img.px(x + 1 + i, wy + 15, w0); if (hash(i >> 2, 1, 5) < 0.35) img.px(x + 1 + i, wy + 9, w0); }
  for (let j = 0; j < 18; j++) { for (const e of [1, 2]) { img.px(x + e, wy - 2 + j, E[2]); img.px(x + W2 - 1 - e, wy - 2 + j, E[1]); } } img.rect(x + 1, wy + 14, W2 - 2, 2, th.g[0]); img.rect(x + 1, wy + 13, W2 - 2, 1, E[2]);
  for (let i = 3; i < W2 - 3; i++) { img.px(x + i, wy, w0); img.px(x + i, wy + 1, w0); img.shade(x + i, wy); }
  // Fenêtres et porte
  for (let c = 0; c < w; c++) {
    const cx = x + c * T;
    if (c === door) { img.rect(cx + 2, wy + 1, 12, 15, E[0]); img.rect(cx + 3, wy + 2, 10, 14, E[2]); img.rect(cx + 4, wy + 3, 8, 13, E[3]); img.rect(cx + 8, wy + 3, 1, 13, E[2]); img.rect(cx + 4, wy + 3, 8, 1, E[4]); img.rect(cx + 5, wy + 5, 2, 3, W[4]); img.rect(cx + 10, wy + 5, 2, 3, W[4]); img.px(cx + 10, wy + 10, P.feu[2]); img.rect(cx + 1, wy + 15, 14, 1, ST[3]); img.rect(cx + 1, wy + 16, 14, 1, ST[2]); }
    else if (c === door - 1 || c === door + 1 || (w > 5 && (c === 1 || c === w - 2))) { img.rect(cx + 3, wy + 2, 10, 9, E[1]); img.rect(cx + 4, wy + 3, 8, 7, W[3]); img.map(['lll.....', 'll....m.', 'l....mm.', '....mm..'], cx + 4, wy + 3, { l: W[5], m: W[4] }); img.rect(cx + 8, wy + 3, 1, 7, E[2]); img.rect(cx + 4, wy + 6, 8, 1, E[2]); img.rect(cx + 3, wy + 10, 10, 2, E[2]); img.rect(cx + 3, wy + 10, 10, 1, E[4]); if (th.flowers) for (let q = 0; q < 5; q++) { img.px(cx + 3 + q * 2, wy + 9, q % 2 ? P.chair[4] : P.feu[3]); img.px(cx + 4 + q * 2, wy + 9, H[2]); } }
  }
  // Toit : rangées de tuiles, faîte clair, bord sombre
  const top = y - 5, bot = wy + 1;
  for (let j = top; j < bot; j++) { const inset = Math.max(0, 5 - (j - top)); for (let i = -2 + inset; i < W2 + 2 - inset; i++) {
    const row = Math.floor((j - top) / 5), q = (j - top) % 5, off = (row % 2) * 4, col = ((i + off) % 8 + 8) % 8, t = (j - top) / (bot - top);
    let c = q === 4 ? r1 : col === 0 ? r1 : q === 0 && col < 5 ? r3 : r2; if (t > 0.72 && c === r3) c = r2; if (t < 0.12) c = r3;
    if (i === -2 + inset || i === W2 + 1 - inset || j === top) c = r0; if (j >= bot - 2) c = j === bot - 1 ? r0 : r1;
    if (th.snow && c !== r0) { const lim = 0.5 + Math.sin(i / 5) * 0.08 + (hash(i >> 1, 3) - 0.5) * 0.12; if (t < lim) c = t > lim - 0.09 ? ST[4] : (hash(i >> 2, j >> 1, 9) < 0.12 ? K[6] : K[7]); }
    img.px(x + i, j, c); } }
  for (let i = 3; i < W2 - 3; i++) img.px(x + i, top + 1, th.snow ? K[7] : r3);
  // Cheminée
  const hx = x + W2 - 18; img.rect(hx, y - 9, 9, 12, K[1]); img.rect(hx + 1, y - 8, 7, 10, ST[2]); img.rect(hx + 1, y - 8, 3, 10, ST[3]); img.rect(hx, y - 10, 9, 3, K[1]); img.rect(hx + 1, y - 9, 7, 1, th.snow ? K[7] : ST[4]);
}
/* ---------- personnages : 16 × 20 ---------- */
const FRONT = ['.....kkkkkk.....', '...kkrrllrrkk...', '..krrllrrrrrrk..', '..krlrrrrrrrdk..', '.krrrrrrrrrrddk.', '.kwwwwwwwwwwwwk.', '.khhshhsshhshhk.', '.khssssssssssHk.', '.khsesssssseshk.', '..kseesssseesk..', '..ksssssssssSk..', '...kSssssssSk...', '...kccccccccCk..', '..kbbcCcccCbbk..', '.kbbbbbccbbbbBk.', '.kskbbbbbbbbksk.', '..kkbBbbbbBBkk..', '...knnnnnnnnk...', '...knnNkkNnnk...', '...kook..kook...'];
const SIDE = ['.....kkkkkk.....', '...kkrrrrrrkk...', '..krrrrrrrllrk..', '..krrrrrrrrlrk..', '.kdrrrrrrrrrrk..', '.kwwwwwwwwwwwwk.', '.kHhhhhhshhssk..', '.kHhhhhssssssk..', '.kHhhsssssessk..', '..kHhssssseesk..', '..kkSsssssssk...', '...kkSssssSk....', '...kccccccck....', '...kbcCccbbk....', '..kbbbbkbbbk....', '..kbbbskbbbk....', '...kBbbkbbBk....', '...knnnnnnnk....', '..kNNnkknnnk....', '..kook..kook....'];
const LOOK = {
  hero: { k: K[0], r: P.rouge[2], l: P.rouge[3], d: P.rouge[1], w: K[6], h: E[1], H: E[0], s: P.chair[3], S: P.chair[2], e: K[0], c: P.feu[2], C: P.feu[1], b: W[1], B: W[0], n: E[3], N: E[2], o: K[2] },
  pnj: { k: K[0], r: E[4], l: E[5], d: E[3], w: H[2], h: K[4], H: K[3], s: P.chair[2], S: P.chair[1], e: K[0], c: H[3], C: H[2], b: P.violet[2], B: P.violet[1], n: ST[1], N: ST[0], o: K[1] },
};
function person(img, tx, ty, look, view, flip) { const x = Math.round(tx * T), y = Math.round(ty * T) - 6; groundShadow(img, x + 8, y + 19, 6, 2); img.map(view, x, y, LOOK[look], flip); }
function sign(img, tx, ty) { const x = tx * T, y = ty * T; groundShadow(img, x + 9, y + 14, 6, 2); img.rect(x + 7, y + 9, 3, 6, E[0]); img.rect(x + 7, y + 9, 2, 5, E[2]); img.rect(x + 1, y + 1, 14, 9, E[0]); img.rect(x + 2, y + 2, 12, 7, E[3]); img.rect(x + 2, y + 2, 12, 1, E[5]); img.rect(x + 4, y + 4, 8, 1, E[1]); img.rect(x + 4, y + 6, 6, 1, E[1]); }
function fence(img, tx, ty) { const x = tx * T, y = ty * T; for (let i = 0; i < 16; i++) img.shade(x + i, y + 13); for (const j of [5, 9]) { img.rect(x, y + j, 16, 3, E[1]); img.rect(x, y + j, 16, 1, E[4]); img.rect(x, y + j + 1, 16, 1, E[3]); } for (const i of [2, 11]) { img.rect(x + i, y + 2, 4, 12, E[0]); img.rect(x + i + 1, y + 3, 2, 10, E[3]); img.px(x + i + 1, y + 3, E[5]); img.px(x + i + 2, y + 3, E[4]); } }
module.exports = { Img, T, THEMES, terrain, tree, house, person, sign, fence, FRONT, SIDE, P, hash };
