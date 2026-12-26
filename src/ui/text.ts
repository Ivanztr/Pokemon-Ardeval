/**
 * Texte de l'interface, avec la police pixel du jeu (font/glyphs.ts). Tout passe par `addText`.
 * Un pixel de la police vaut toujours un nombre entier de pixels du jeu.
 */
import Phaser from 'phaser';
import { PALETTE, css } from '../config';
import { FONTS, type FontName } from './font/glyphs';
import { drawn, wrapText } from './font/metrics';

/** Hauteur d'une ligne de la police normale, interligne compris. */
export const LINE_HEIGHT = 12;

export interface TextOptions {
  /** « normal » par défaut ; « small » pour les listes serrées et les aides. */
  font?: FontName;
  /** Agrandissement entier (titres). */
  scale?: number;
  color?: number;
  wrapWidth?: number;
  align?: 'left' | 'center' | 'right';
  lineSpacing?: number;
  /** Ombre portée d'un pixel (oui par défaut pour la police normale). */
  shadow?: boolean;
  /** Lettres cernées de sombre : pour un texte posé sur le décor, sans fenêtre. */
  outline?: boolean;
}

/** Dessine les lettres en blanc (la couleur vient ensuite) et les déclare à Phaser. */
function ensureFont(scene: Phaser.Scene, name: FontName, outline: boolean): string {
  const key = `font-${name}${outline ? '-outline' : ''}`;
  if (scene.cache.bitmapFont.has(key)) return key;
  const font = FONTS[name];
  /** Marge du cerne autour de chaque lettre. */
  const margin = outline ? 1 : 0;
  const cell = 9 + margin * 2;
  const rowHeight = font.height + 1 + margin * 2;
  const columns = 24;
  const canvasWidth = columns * cell;
  const canvasHeight = Math.ceil((font.glyphs.size + 1) / columns) * rowHeight;
  const texture = scene.textures.createCanvas(key, canvasWidth, canvasHeight);
  if (!texture) throw new Error(`Police ${name} impossible à créer`);
  const ctx = texture.getContext();
  const chars: Record<number, Phaser.Types.GameObjects.BitmapText.BitmapFontCharacterData> = {};
  const add = (char: string, x: number, y: number, width: number, height: number, yOffset: number, xAdvance: number) => {
    chars[char.charCodeAt(0)] = {
      x, y, width, height, centerX: Math.floor(width / 2), centerY: Math.floor(height / 2), xOffset: -margin, yOffset: yOffset - margin, xAdvance, data: {}, kerning: {},
      u0: x / canvasWidth, v0: y / canvasHeight, u1: (x + width) / canvasWidth, v1: (y + height) / canvasHeight,
    } as Phaser.Types.GameObjects.BitmapText.BitmapFontCharacterData;
  };
  let index = 0;
  for (const [char, glyph] of font.glyphs) {
    const x = (index % columns) * cell;
    const y = Math.floor(index / columns) * rowHeight;
    const dots = (color: string, grow: number) => {
      ctx.fillStyle = color;
      glyph.rows.forEach((row, j) => [...row].forEach((p, i) => p === '#' && ctx.fillRect(x + margin + i - grow, y + margin + j - grow, 1 + grow * 2, 1 + grow * 2)));
    };
    if (outline) dots(css(PALETTE.dark), 1);
    dots('#ffffff', 0);
    add(char, x, y, glyph.width + margin * 2, glyph.rows.length + margin * 2, glyph.top, glyph.width + 1);
    index++;
  }
  for (const space of [' ', '\u00a0']) add(space, 0, 0, 0, 0, 0, font.space + 1);
  texture.refresh();
  texture.setFilter(Phaser.Textures.FilterMode.NEAREST);
  scene.cache.bitmapFont.add(key, { data: { font: key, size: font.height, lineHeight: font.height, retroFont: false, chars }, texture: key, frame: null });
  return key;
}

/** Clarté d'une couleur, de 0 à 255 (choix de l'ombre portée et du texte posé dessus). */
export const luminance = (color: number) => ((color >> 16) & 0xff) * 0.3 + ((color >> 8) & 0xff) * 0.59 + (color & 0xff) * 0.11;

export class PixelText extends Phaser.GameObjects.BitmapText {
  private readonly fontName: FontName;
  private readonly wrapWidth: number;
  private readonly hasShadow: boolean;
  private readonly unit: number;

  constructor(scene: Phaser.Scene, x: number, y: number, text: string, options: TextOptions = {}) {
    const fontName = options.font ?? 'normal';
    const outline = options.outline ?? false;
    const key = ensureFont(scene, fontName, outline);
    const unit = options.scale ?? 1;
    super(scene, Math.round(x), Math.round(y), key, '', FONTS[fontName].height * unit, { left: 0, center: 1, right: 2 }[options.align ?? 'left']);
    this.fontName = fontName;
    this.unit = unit;
    this.wrapWidth = options.wrapWidth ?? 0;
    this.hasShadow = !outline && (options.shadow ?? fontName === 'normal');
    this.setLineSpacing(options.lineSpacing ?? 0);
    this.setColor(options.color ?? PALETTE.text);
    this.setText(text);
  }

  override setText(value: string | string[]): this {
    // Le constructeur de Phaser appelle setText avant que la police soit connue.
    if (this.fontName === undefined) return super.setText(value);
    const text = frenchSpacing(Array.isArray(value) ? value.join('\n') : value);
    const lines = this.wrapWidth > 0 ? wrapText(this.fontName, text, this.wrapWidth / this.unit).join('\n') : text;
    return super.setText([...lines].map((c) => drawn(this.fontName, c)).join(''));
  }

  /** Couleur du texte : nombre, ou « #rrggbb ». */
  setColor(color: number | string): this {
    const value = typeof color === 'number' ? color : Number.parseInt(color.slice(1), 16);
    this.setTint(value);
    if (this.hasShadow) {
      this.setDropShadow(this.unit, this.unit, PALETTE.dark, luminance(value) > 150 ? 0.55 : 0.18);
    }
    return this;
  }

  /** Coupe un texte comme le fera l'affichage (pour l'écrire ensuite lettre à lettre). */
  wrap(text: string): string[] {
    return wrapText(this.fontName, frenchSpacing(text), this.wrapWidth / this.unit);
  }

  /** Le point d'accroche tombe toujours sur un pixel entier (texte centré ou aligné à droite). */
  override getTextBounds(round?: boolean): Phaser.Types.GameObjects.BitmapText.BitmapTextSize {
    const bounds = super.getTextBounds(round);
    const self = this as unknown as { _displayOriginX: number; _displayOriginY: number; unit?: number };
    const unit = self.unit ?? 1;
    self._displayOriginX = Math.round((this.originX * (bounds.local.width - unit)) / unit) * unit;
    self._displayOriginY = Math.round((this.originY * bounds.local.height) / unit) * unit;
    return bounds;
  }
}

export function addText(scene: Phaser.Scene, x: number, y: number, text: string, options: TextOptions = {}): PixelText {
  const object = new PixelText(scene, x, y, text, options);
  scene.add.existing(object);
  return object;
}

/**
 * Typographie française : espace insécable avant « ? ! : ; » et à l'intérieur des guillemets,
 * pour qu'un signe ne se retrouve jamais seul en début de ligne. Appliquée à tous les textes affichés.
 */
export function frenchSpacing(text: string): string {
  return text
    .replace(/ ([?!:;»])/g, '\u00a0$1')
    .replace(/« /g, '«\u00a0');
}
