/**
 * Petits dessins de l'interface : curseur, flèches, icônes des menus, Sphère du Codex, tête du joueur.
 * Écrits en texte (une lettre par pixel) et posés dans une seule texture au premier usage.
 */
import Phaser from 'phaser';

/** Lettre → couleur, prise dans la palette commune (vérifié par tests/ui.test.ts). */
export const SPRITE_COLORS: Readonly<Record<string, string>> = {
  k: '#1a1628', K: '#4a4a6a', g: '#9aa0b8', G: '#c2cad8', w: '#fcfcf4',
  r: '#de4c46', R: '#aa2c42', q: '#f4846a',
  y: '#f8b242', Y: '#fce87c', o: '#ec7a30', O: '#b0441e',
  b: '#3482ca', B: '#24529c', c: '#8cdaec', C: '#4eb2e2',
  v: '#439150', V: '#2a6a46', l: '#9ad068', L: '#6ab658',
  t: '#48906e', T: '#1c4c4a',
  p: '#7e52b6', P: '#523484', m: '#ae84de',
  e: '#885440', E: '#5e363a', s: '#d4a874', S: '#eed2a2',
  f: '#f8d2ae', F: '#dea27e',
};

export const SPRITES = {
  cursor: ['kk.....', 'krkk...', 'kqrrkk.', 'kqrrrrk', 'kRRRkk.', 'kRkk...', 'kk.....'],
  next: ['kkkkkkk', 'kqrrrrk', '.krrrk.', '..kRk..', '...k...'],
  up: ['...k...', '..kqk..', '.krrrk.', 'krrRRRk', 'kkkkkkk'],
  down: ['kkkkkkk', 'kqrrrrk', '.krrrk.', '..kRk..', '...k...'],
  left: ['...kk', '.kkrk', 'krrqk', '.kkRk', '...kk'],
  right: ['kk...', 'krkk.', 'kqrrk', 'kRkk.', 'kk...'],
  /** Pokémon capturé : la Sphère d'Ardéval, turquoise et or. */
  sphere: ['..kkk..', '.ktyTk.', 'kttytTk', 'kyyyyyk', 'kttyTTk', '.kTyTk.', '..kkk..'],
  sphereEmpty: ['..ggg..', '.g...g.', 'g.....g', 'g.....g', 'g.....g', '.g...g.', '..ggg..'],
  /** Éveil Prisme : losange à facettes. */
  gem: ['...k...', '..kcvk.', '.kcCvyk', 'kCCpyok', '.kbpok.', '..kPk..', '...k...'],
  gemRed: ['...k...', '..kqrk.', '.kqqrRk', 'kqqrRRk', '.krRRk.', '..kRk..', '...k...'],
  check: ['......k', '.....kl', 'k...kLk', 'lk.kLk.', 'kLkLk..', '.kLk...', '..k....'],
  /** Tête du joueur, pour la carte de la région. */
  hero: ['..kkkkk..', '.krqqrrk.', 'krrrrrrRk', 'kwwwwwwwk', 'kffffffFk', 'kfkfffkfk', 'kffffffFk', '.kyyyyok.', '..kbbbk..', '...kkk...'],
  // Icônes de 9 × 9 pixels.
  codex: ['.kkkkkkk.', 'krrrrrrRk', 'krkkkkrRk', 'krkcCkrRk', 'krkCbkrRk', 'krkkkkrRk', 'krrrrrrRk', 'kRyRlRRRk', '.kkkkkkk.'],
  team: ['..kkkkk..', '.kttyTTk.', 'kwttyTTTk', 'ktttyTTTk', 'kyyykyyyk', 'ktttyTTTk', 'kttTyTTTk', '.kTTyTTk.', '..kkkkk..'],
  bag: ['...kkk...', '..k...k..', '.kkkkkkk.', 'kseeeeeEk', 'keekyeeEk', 'kkkyYykkk', 'keekyeeEk', 'keeeeeeEk', '.kkkkkkk.'],
  profile: ['.kkkkkkk.', 'kwwwwwwwk', 'kwkkkwbbk', 'kwkfkwwwk', 'kwkfkwbbk', 'kwrrrwwwk', 'kwrrrwbbk', 'kwwwwwwwk', '.kkkkkkk.'],
  map: ['kkk...kkk', 'kllkkkllk', 'klvkLlvlk', 'kCvkLlrlk', 'kCCkLllLk', 'kbCkvlLLk', 'kbbkCvLvk', 'kkkkCCkkk', '...kkk...'],
  options: ['...kkk...', '.kkgGgkk.', 'kgGgggGgk', 'kkgkkkgkk', 'kGgk.kgGk', 'kkgkkkgkk', 'kgGgggGgk', '.kkgGgkk.', '...kkk...'],
  save: ['.kkkkkkk.', 'kbkwwwkbk', 'kbkwkwkbk', 'kbkwwwkbk', 'kbbbbbbbk', 'kbkkkkkbk', 'kbkwGwkbk', 'kbkwwwkBk', '.kkkkkkk.'],
  debug: ['.k.....k.', '..kkkkk..', '.klLLLvk.', 'kklLkLvkk', '.klLkLvk.', 'kklLkLvkk', '.klLLLvk.', '.kkLLvkk.', 'k..kkk..k'],
  exit: ['kkkkkk...', 'keeeek...', 'keeeek.k.', 'keeeekkrk', 'keeyekrrr', 'keeeekkrk', 'keeeek.k.', 'keeeek...', 'kkkkkk...'],
  fight: ['kk.....kk', 'kGk...kGk', '.kwk.kwk.', '..kwkwk..', '...kGk...', '..kGkwk..', 'kykk.kkyk', '.kek.kek.', 'kk.k.k.kk'],
  run: ['....kkkk.', '...kbbbBk', '...kbbBk.', '...kbbBk.', '...kbbBk.', '.kkkbbBk.', 'kCbbbbBBk', 'kwwwwwwwk', '.kkkkkkk.'],
  bait: ['...k.....', '..kvk.kk.', '.kvlkkvk.', '..kkkkk..', '.kqrrrRk.', 'kqrrrrrRk', 'krrrrrRRk', '.krrrRRk.', '..kkkkk..'],
  // Météo.
  sun: ['....y....', '.y..y..y.', '..kkkkk..', '..kYYyk..', 'yykYyyoyy', '..kyyok..', '..kkkkk..', '.y..y..y.', '....y....'],
  rain: ['..kkkkk..', '.kwwwwgk.', 'kwwwwwwgk', 'kgwwwggGk', '.kkkkkkk.', '.C..C..C.', 'C..C..C..', '..b..b...', '.b..b....'],
  sand: ['.........', '.kkkkkkk.', 'kSSSSSssk', '.kkkkkkk.', '..kkkkkkk', '.kSSSsssk', '..kkkkkk.', '.ksss.sk.', '..kkk.k..'],
  hail: ['..kkkkk..', '.kwwwwGk.', 'kwwwwwwGk', 'kGwwwGGgk', '.kkkkkkk.', '.cc..cc..', '.cw..cw..', '...cc..cc', '...cw..cw'],
  stone: ['.........', '...kkkk..', '.kkGGggk.', 'kGwGgggKk', 'kGGggggKk', 'kGgggKKKk', 'kggKKKKKk', '.kkkkkkk.', '.........'],
} as const;

export type SpriteName = keyof typeof SPRITES;

const TEXTURE = 'ui-sprites';

function ensureSprites(scene: Phaser.Scene): void {
  if (scene.textures.exists(TEXTURE)) return;
  const names = Object.keys(SPRITES) as SpriteName[];
  const cell = 12;
  const texture = scene.textures.createCanvas(TEXTURE, names.length * cell, cell);
  if (!texture) throw new Error('Dessins de l’interface impossibles à créer');
  const ctx = texture.getContext();
  names.forEach((name, i) => {
    const rows: readonly string[] = SPRITES[name];
    rows.forEach((row, y) =>
      [...row].forEach((letter, x) => {
        const color = SPRITE_COLORS[letter];
        if (!color) return;
        ctx.fillStyle = color;
        ctx.fillRect(i * cell + x, y, 1, 1);
      }),
    );
    texture.add(name, 0, i * cell, 0, rows[0]!.length, rows.length);
  });
  texture.refresh();
  texture.setFilter(Phaser.Textures.FilterMode.NEAREST);
}

/** Dessin posé par son coin en haut à gauche. */
export function addSprite(scene: Phaser.Scene, x: number, y: number, name: SpriteName): Phaser.GameObjects.Image {
  ensureSprites(scene);
  return scene.add.image(Math.round(x), Math.round(y), TEXTURE, name).setOrigin(0, 0);
}

/** Flèche qui va et vient d'un pixel : curseur de menu, « suite » d'un message, défilement. */
export class Pointer extends Phaser.GameObjects.Image {
  constructor(scene: Phaser.Scene, x: number, y: number, name: SpriteName, private readonly vertical: boolean) {
    ensureSprites(scene);
    super(scene, Math.round(x), Math.round(y), TEXTURE, name);
    this.setOrigin(0, 0);
  }

  override addedToScene(): void {
    super.addedToScene();
    this.addToUpdateList();
  }

  override removedFromScene(): void {
    super.removedFromScene();
    this.removeFromUpdateList();
  }

  preUpdate(time: number): void {
    const shift = Math.floor(time / 320) % 2;
    this.setDisplayOrigin(this.vertical ? 0 : -shift, this.vertical ? -shift : 0);
  }
}

export function addPointer(scene: Phaser.Scene, x: number, y: number, name: SpriteName = 'cursor'): Pointer {
  const pointer = new Pointer(scene, x, y, name, name === 'next' || name === 'up' || name === 'down');
  scene.add.existing(pointer);
  return pointer;
}
