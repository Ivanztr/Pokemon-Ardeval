/**
 * Corps des personnages, 16 × 20 pixels, vus de face, de dos et de profil (tourné vers la droite).
 * Trois images : à l'arrêt, un pied devant, l'autre pied devant.
 *
 * Lettres : k contour ; s, S peau et son ombre ; e œil ; t, T, u haut, son ombre, sa lumière ;
 * a, A accessoire et son ombre ; n, N bas et son ombre ; o chaussures ; w, W blanc et son ombre.
 */
export type View = 'front' | 'back' | 'side';
export type Rows = readonly string[];
export type Outfit = 'shirt' | 'jacket' | 'coat' | 'dress' | 'robe' | 'suit' | 'apron' | 'gi' | 'uniform' | 'swim' | 'overall' | 'vest' | 'parka';

/** Tête nue : lignes 0 à 11. */
export const HEADS: Record<View, Rows> = {
  front: [
    '................', '....kkkkkkkk....', '...kssssssssk...', '..kssssssssssk..', '..kssssssssssk..', '.kssssssssssssk.',
    '.kssssssssssssk.', '.kssssssssssssk.', '.ksssessssessSk.', '..kssesssseSsk..', '..kssssssssSSk..', '...kkSSSSSSkk...',
  ],
  back: [
    '................', '....kkkkkkkk....', '...kssssssssk...', '..kssssssssssk..', '..kssssssssssk..', '.kssssssssssssk.',
    '.kssssssssssssk.', '.kssssssssssssk.', '.kSssssssssssSk.', '..kSssssssssSk..', '..kSSssssssSSk..', '...kkSSSSSSkk...',
  ],
  side: [
    '................', '....kkkkkkkk....', '...kssssssssk...', '..kssssssssssk..', '..kssssssssssk..', '..kssssssssssk..',
    '..kssssssssssk..', '..kssssssssssk..', '..kSsssssssessk.', '..kSssssssessk..', '...kSssssssssk..', '....kkSSSSkkk...',
  ],
};

/** Corps : lignes 12 à 19, pour l'arrêt puis le pas gauche. Le pas droit est le miroir (face, dos). */
interface Body {
  front: readonly [Rows, Rows];
  back: readonly [Rows, Rows];
  /** De profil, les deux pas diffèrent. */
  side: readonly [Rows, Rows, Rows];
}

const LEGS_FRONT: readonly [Rows, Rows] = [
  ['...knnnnnnnnk...', '...knnNkkNnnk...', '...kook..kook...'],
  ['...knnnnnnnnk...', '...knnnkkook....', '...kook..kk.....'],
];
const LEGS_SIDE: readonly [Rows, Rows, Rows] = [
  ['....knnnnnnk....', '....kNNnnnk.....', '....kookook.....'],
  ['....knnnnnnk....', '...knnkkknnk....', '...kok...kook...'],
  ['....knnnnnnk....', '...kNNkknnnk....', '...kook..kok....'],
];

const SHIRT: Body = {
  front: [
    ['...kTttttttTk...', '..kuttttttttTk..', '.kutTttttttTtTk.', '.kssTttttttTssk.', '..kkTttttttTkk..', ...LEGS_FRONT[0]],
    ['...kTttttttTk...', '..kuttttttttTk..', '.kutTttttttTssk.', '.kssTttttttTkk..', '..kkTttttttTk...', ...LEGS_FRONT[1]],
  ],
  back: [
    ['...kttttttttk...', '..kuttttttttTk..', '.kutTttttttTtTk.', '.kssTttttttTssk.', '..kkTTTTTTTTkk..', ...LEGS_FRONT[0]],
    ['...kttttttttk...', '..kuttttttttTk..', '.kutTttttttTssk.', '.kssTttttttTkk..', '..kkTTTTTTTTk...', ...LEGS_FRONT[1]],
  ],
  side: [
    ['....kTtttttk....', '...kTtkuttkk....', '...kTtkuttktk...', '...kTtkssktTk...', '....kTTkkTTk....', ...LEGS_SIDE[0]],
    ['....kTtttttk....', '...kkutttttk....', '..kttkTttttk....', '..ksskTttttk....', '...kkTTTTTTk....', ...LEGS_SIDE[1]],
    ['....kTtttttk....', '...kTtttuttkk...', '...kTttttkttk...', '...kTttttkssk...', '....kTTTTTkk....', ...LEGS_SIDE[2]],
  ],
};

/** Remplace des lignes entières du corps (index 0 = ligne 12). */
function withRows(base: Body, rows: { front?: Record<number, string>; back?: Record<number, string>; side?: Record<number, string> }): Body {
  const patch = (body: Rows, changes: Record<number, string> | undefined): Rows => body.map((r, i) => changes?.[i] ?? r);
  return {
    front: [patch(base.front[0], rows.front), patch(base.front[1], rows.front)],
    back: [patch(base.back[0], rows.back), patch(base.back[1], rows.back)],
    side: [patch(base.side[0], rows.side), patch(base.side[1], rows.side), patch(base.side[2], rows.side)],
  };
}

/** Pose des pixels par-dessus le corps (« . » : inchangé), sans toucher au vide autour. */
function withOverlay(base: Body, over: { front?: Record<number, string>; back?: Record<number, string>; side?: Record<number, string> }): Body {
  const lay = (body: Rows, changes: Record<number, string> | undefined): Rows =>
    body.map((r, i) => {
      const o = changes?.[i];
      return o ? [...r].map((c, x) => (o[x] !== '.' && c !== '.' && c !== 'k' && c !== 's' ? o[x] : c)).join('') : r;
    });
  return {
    front: [lay(base.front[0], over.front), lay(base.front[1], over.front)],
    back: [lay(base.back[0], over.back), lay(base.back[1], over.back)],
    side: [lay(base.side[0], over.side), lay(base.side[1], over.side), lay(base.side[2], over.side)],
  };
}

const COAT_SHAPE = withRows(SHIRT, {
  front: { 4: '..kkTttttttTkk..', 5: '..kuttttttttTk..', 6: '..kTttTkkTttTk..' },
  back: { 4: '..kkTttttttTkk..', 5: '..kuttttttttTk..', 6: '..kTTtttttTTTk..' },
  side: { 4: '....kTttttTk....', 5: '...kTttttttTk...', 6: '...kTTTTTTTk....' },
});

const SKIRT = withRows(SHIRT, {
  front: { 4: '..kknnnnnnnnkk..', 5: '..knnnnnnnnNNk..', 6: '..kkkSskkSskkk..' },
  back: { 4: '..kknnnnnnnnkk..', 5: '..knnnnnnnnNNk..', 6: '..kkkSskkSskkk..' },
  side: { 4: '....knnnnnnk....', 5: '...knnnnnnnNk...' },
});

const ROBE = withRows(SHIRT, {
  front: { 5: '..kuttttttttTk..', 6: '..kuttttttttTk..', 7: '..kkkookkookkk..' },
  back: { 5: '..kuttttttttTk..', 6: '..kuttttttttTk..', 7: '..kkkkkkkkkkkk..' },
  side: { 5: '...kTttttttTk...', 6: '...kTttttttTk...' },
});

export const BODIES: Record<Outfit, Body> = {
  shirt: SHIRT,
  /** Blouson ouvert sur un tee-shirt clair. */
  jacket: withOverlay(SHIRT, { front: { 0: '......wwww......', 1: '......wwwW......', 2: '......wwwW......', 3: '......wwwW......', 4: '......wWWW......' } }),
  /** Blouse longue, chemise et pantalon visibles au milieu. */
  coat: withOverlay(COAT_SHAPE, { front: { 0: '......aaaa......', 1: '.......aa.......', 2: '.......aA.......', 3: '.......TT.......', 4: '.......TT.......' } }),
  dress: SKIRT,
  robe: withOverlay(ROBE, { front: { 0: '.....aaaaaa.....', 1: '.......aa.......', 4: '....aaaaaaaa....' }, back: { 4: '....aaaaaaaa....' }, side: { 0: '.....aaaaaa.....', 4: '....aaaaaaa.....' } }),
  suit: withOverlay(SHIRT, { front: { 0: '.....wwaaww.....', 1: '......waaw......', 2: '.......aA.......', 3: '.......aA.......' } }),
  apron: withOverlay(COAT_SHAPE, { front: { 1: '.....wwwwww.....', 2: '.....wwwwww.....', 3: '.....wwwwwW.....', 4: '.....wwwwwW.....', 5: '....wwwwwwWW....', 6: '....WWWWWWWW....' }, side: { 2: '.......wwww.....', 3: '........www.....', 4: '......wwwww.....', 5: '......wwwwww....' } }),
  /** Kimono de combat, ceinture nouée. */
  gi: withOverlay(SHIRT, { front: { 0: '......ssss......', 1: '.....TtssT......', 2: '......TtT.......', 4: '....aaaaaaaa....', 5: '......aA........' }, back: { 4: '....aaaaaaaa....', 5: '.......aA.......' }, side: { 4: '....aaaaaaa.....' } }),
  /** Uniforme : col, boutons, ceinturon. */
  uniform: withOverlay(SHIRT, { front: { 0: '.....aawwaa.....', 1: '.......a........', 2: '.......a........', 3: '.......a........', 4: '....AAAaaAAA....' }, back: { 4: '....AAAAAAAA....' }, side: { 0: '.....aaaaaa.....', 4: '....AAAAAAA.....' } }),
  /** Maillot : bras et jambes nus. */
  swim: withRows(SHIRT, {
    front: { 0: '...ksttttttsk...', 1: '..ksttttttttSk..', 2: '.kssTttttttTsSk.', 5: '...kttttttttk...', 6: '...kssSkkSssk...', 7: '...kssk..kssk...' },
    back: { 0: '...ksttttttsk...', 1: '..ksttttttttSk..', 2: '.kssTttttttTsSk.', 5: '...kttttttttk...', 6: '...kssSkkSssk...', 7: '...kssk..kssk...' },
    side: { 5: '....kttttttk....' },
  }),
  /** Salopette sur une chemise. */
  overall: withOverlay(SHIRT, { front: { 1: '.....n....n.....', 2: '.....nnnnnn.....', 3: '.....naanNN.....', 4: '....nnnnnnNN....' }, back: { 1: '.....n....n.....', 2: '......nnnn......', 3: '.....nnnnnN.....', 4: '....nnnnnnNN....' }, side: { 2: '........nnn.....', 3: '........nnn.....', 4: '.....nnnnnn.....' } }),
  /** Gilet à poches. */
  vest: withOverlay(SHIRT, { front: { 0: '....aa....aa....', 1: '....aaa..aaA....', 2: '....aaa..aaA....', 3: '....aAa..aAA....', 4: '....aaa..aaA....' }, back: { 0: '....aaaaaaaa....', 1: '....aaaaaaaA....', 2: '....aaaaaaaA....', 3: '....aaaaaaaA....', 4: '....AAAAAAAA....' }, side: { 0: '.....aaaaaa.....', 1: '....aa...aa.....', 2: '....aa...aa.....', 4: '....aAAAAAA.....' } }),
  /** Manteau d'hiver à col de fourrure. */
  parka: withOverlay(SHIRT, { front: { 0: '....wwwwwwww....', 1: '.......A........', 2: '.......A........', 3: '.......A........', 4: '....WwwwwwwW....' }, back: { 0: '....wwwwwwww....', 4: '....WwwwwwwW....' }, side: { 0: '.....wwwwww.....', 4: '....WwwwwwW.....' } }),
};
