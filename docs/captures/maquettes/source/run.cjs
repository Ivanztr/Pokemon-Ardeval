const { Img, THEMES, terrain, tree, house, person, sign, fence, FRONT, SIDE, P } = require('./scene.cjs');
const out = process.argv[2]; // dossier de sortie : node run.cjs .. 
function objects(img, rows, th) { rows.forEach((r, ty) => [...r].forEach((c, tx) => { if (c === 'T') tree(img, tx, ty, th); if (c === '!') sign(img, tx, ty); if (c === 'F') fence(img, tx, ty); })); }
// Grande scène : la prairie de Clairpré, 15 × 10 cases, comme à l'écran.
{
  const rows = ['TTTTTT.TTTTTTTT', 'T,,,,,.,,,,,,,T', 'T,hhhh.,,,"""",', ',,hhhh.,*,"""",', ',,hhhh.,,,"""",', ',,,.....,,,,*,,', '........!,~~~~~', ',FFF,,..,,~~~~~', ',*,,,,..,~~~~~~', 'TT,,,,..,~~~~~~'];
  const flat = rows.map((r) => r.replace(/[hT!F]/g, ',')); const img = new Img(240, 160), th = THEMES.prairie;
  terrain(img, flat, th); for (let r = 0; r < rows.length; r++) { objects(img, rows.map((q, i) => (i === r ? q : '')), th); if (r === 2) house(img, 1, 2, 5, th, 2); if (r === 5) person(img, 7, 5, 'pnj', SIDE, true); if (r === 6) person(img, 5, 6, 'hero', FRONT); }
  img.up(4).png(out + '/maquette-prairie.png');
}
// Six ambiances : la même petite scène, aux gammes de chaque biome.
{
  const rows = ['T,,,,.T', 'Thhhh.,', ',hhhh.,', ',hhhh."', '......"', ',~~~,.T', '~~~~,.,'];
  const names = ['prairie', 'foret', 'plage', 'desert', 'neige', 'volcan'], w = 112, h = 104, gap = 4, sheet = new Img(w * 3 + gap * 2, h * 2 + gap, P.encre[0]);
  names.forEach((n, i) => { const th = THEMES[n], img = new Img(w, h); terrain(img, rows.map((r) => r.replace(/[hT]/g, ',')), th); for (let r = 0; r < 7; r++) { rows[r].split('').forEach((c, x) => c === 'T' && tree(img, x, r, th)); if (r === 1) house(img, 1, 1, 4, th, 2); if (r === 4) person(img, 4, 4, 'hero', FRONT); } if (th.tint) img.tint(th.tint); sheet.blit(img, (i % 3) * (w + gap), (i / 3 | 0) * (h + gap)); });
  sheet.up(4).png(out + '/maquette-ambiances.png');
}
