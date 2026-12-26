/**
 * Table des types (écran de test de la phase 3, lancé par-dessus le labo).
 * Lignes : type de l'attaque. Colonnes : type du défenseur (cases à la couleur des types, noms en bas).
 * Vert « + » : ×2 ; orange « − » : ×0,5 ; noir « × » : aucun effet.
 * Le curseur montre le multiplicateur et le message de la case. Z fixe la colonne choisie
 * comme second type défenseur : on lit alors l'efficacité contre un double type (×4, ×0,25…).
 */
import Phaser from 'phaser';
import { PALETTE, SCENES, VIEW_WIDTH } from '../config';
import { TYPES } from '../data';
import { TYPE_IDS, type TypeId } from '../data/schema';
import { formatMultiplier, typeEffectiveness, typeFactor } from '../core/types/chart';
import { effectivenessKind, effectivenessMessage } from '../core/types/messages';
import type { Controls } from '../systems/input';
import { drawFrame, drawPattern } from '../ui/frame';
import { addText, type PixelText } from '../ui/text';
import { TYPE_TAG_WIDTH, addTypeTag, hexColor } from '../ui/type-tag';
import type { Widget } from '../ui/widget';
import { BaseScene } from './base-scene';

export interface TypeChartData {
  onDone: () => void;
}

const LEFT = 30;
const TOP = 12;
const CELL_W = 11;
const CELL_H = 6;
const INFO_Y = 121;

/** Signes de 3 × 3 pixels, une chaîne par ligne. */
const SIGNS = { plus: ['.#.', '###', '.#.'], minus: ['...', '###', '...'], cross: ['#.#', '.#.', '#.#'] } as const;

/** Couleur de fond et symbole d'une case, selon le multiplicateur. */
const CELL_STYLE: Record<number, { fill: number; sign: keyof typeof SIGNS }> = {
  2: { fill: 0x439150, sign: 'plus' },
  0.5: { fill: 0xec7a30, sign: 'minus' },
  0: { fill: 0x2e2a46, sign: 'cross' },
};

/** Couleur du multiplicateur affiché en bas, selon son effet. */
const KIND_COLOR = {
  superEffective: PALETTE.good,
  notVeryEffective: 0xb0441e,
  immune: PALETTE.dark,
  neutral: PALETTE.text,
} as const;

export class TypeChartScene extends BaseScene implements Widget {
  private payload!: TypeChartData;
  private row = 1;
  private col = 3;
  private pinned: TypeId | null = null;
  private cursor!: Phaser.GameObjects.Graphics;
  private multiplier!: PixelText;
  private message!: PixelText;
  /** Étiquettes des types comparés, redessinées à chaque case. */
  private tags!: Phaser.GameObjects.Container;

  constructor() {
    super(SCENES.typeChart);
  }

  init(data: TypeChartData): void {
    this.payload = data;
    this.row = TYPE_IDS.indexOf('fire');
    this.col = TYPE_IDS.indexOf('grass');
    this.pinned = null;
  }

  create(): void {
    this.setupView(PALETTE.background);
    this.drawGrid();
    this.cursor = this.add.graphics();

    const g = this.add.graphics();
    drawFrame(g, 0, INFO_Y, VIEW_WIDTH, 160 - INFO_Y);
    this.tags = this.add.container(0, 0);
    this.multiplier = addText(this, VIEW_WIDTH - 7, INFO_Y + 2, '', { scale: 2 }).setOrigin(1, 0);
    this.message = addText(this, 7, INFO_Y + 15, '', { font: 'small' });
    addText(this, 7, INFO_Y + 26, 'Z : fixer ou retirer un second type défenseur   X : retour', {
      font: 'small',
      color: PALETTE.textMuted,
    });
    this.render();
    this.ui.push(this);
  }

  handleInput(controls: Controls): void {
    const n = TYPE_IDS.length;
    if (controls.justPressed('up')) this.row = (this.row + n - 1) % n;
    else if (controls.justPressed('down')) this.row = (this.row + 1) % n;
    else if (controls.justPressed('left')) this.col = (this.col + n - 1) % n;
    else if (controls.justPressed('right')) this.col = (this.col + 1) % n;
    else if (controls.justPressed('a')) {
      const type = TYPE_IDS[this.col] as TypeId;
      this.pinned = this.pinned === type ? null : type;
    } else if (controls.justPressed('b') || controls.justPressed('start')) {
      this.close();
      return;
    } else return;
    this.render();
  }

  /** Grille fixe : en-têtes colorés et 324 cases. */
  private drawGrid(): void {
    const g = this.add.graphics();
    drawPattern(g);
    g.fillStyle(PALETTE.frameOuter, 1).fillRect(0, 0, LEFT + TYPE_IDS.length * CELL_W, TOP + TYPE_IDS.length * CELL_H);
    addText(this, 3, 1, 'Attaq.', { font: 'small', color: PALETTE.textLight });
    TYPES.forEach((type, i) => {
      g.fillStyle(hexColor(type.color), 1);
      g.fillRect(LEFT + i * CELL_W, 1, CELL_W - 1, 10);
      g.fillRect(1, TOP + i * CELL_H, LEFT - 3, CELL_H - 1);
    });
    TYPE_IDS.forEach((attack, r) => {
      TYPE_IDS.forEach((defender, c) => {
        const x = LEFT + c * CELL_W;
        const y = TOP + r * CELL_H;
        const style = CELL_STYLE[typeFactor(attack, defender)];
        g.fillStyle(style ? style.fill : (r + c) % 2 === 0 ? PALETTE.panel : PALETTE.panelShade, 1);
        g.fillRect(x, y, CELL_W - 1, CELL_H - 1);
        if (style) {
          g.fillStyle(PALETTE.panel, 1);
          SIGNS[style.sign].forEach((line, j) => [...line].forEach((p, i) => p === '#' && g.fillRect(x + 3 + i, y + 1 + j, 1, 1)));
        }
      });
    });
  }

  private render(): void {
    const attack = TYPE_IDS[this.row] as TypeId;
    const column = TYPE_IDS[this.col] as TypeId;
    const defenders: TypeId[] = this.pinned && this.pinned !== column ? [column, this.pinned] : [column];

    const c = this.cursor;
    c.clear();
    // Bandes de la ligne et de la colonne.
    c.fillStyle(0xffffff, 0.35);
    c.fillRect(LEFT, TOP + this.row * CELL_H, TYPE_IDS.length * CELL_W - 1, CELL_H - 1);
    c.fillRect(LEFT + this.col * CELL_W, TOP, CELL_W - 1, TYPE_IDS.length * CELL_H - 1);
    // Second type fixé : cadre sur toute la colonne.
    if (this.pinned) {
      const p = TYPE_IDS.indexOf(this.pinned);
      c.lineStyle(1, PALETTE.accent, 1);
      c.strokeRect(LEFT + p * CELL_W - 0.5, 0.5, CELL_W, TOP + TYPE_IDS.length * CELL_H - 0.5);
    }
    // Case et en-têtes sous le curseur.
    c.lineStyle(1, PALETTE.dark, 1);
    c.strokeRect(LEFT + this.col * CELL_W - 0.5, TOP + this.row * CELL_H - 0.5, CELL_W, CELL_H);
    c.strokeRect(0.5, TOP + this.row * CELL_H - 0.5, LEFT - 2, CELL_H);
    c.strokeRect(LEFT + this.col * CELL_W - 0.5, 0.5, CELL_W, 11);

    const multiplier = typeEffectiveness(attack, defenders);
    const kind = effectivenessKind(multiplier);
    this.tags.removeAll(true);
    this.tags.add(addTypeTag(this, 7, INFO_Y + 5, attack));
    this.tags.add(addText(this, 7 + TYPE_TAG_WIDTH + 4, INFO_Y + 4, 'contre', { font: 'small', color: PALETTE.textMuted }));
    defenders.forEach((type, i) => this.tags.add(addTypeTag(this, 84 + i * (TYPE_TAG_WIDTH + 1), INFO_Y + 5, type)));
    this.multiplier.setText(formatMultiplier(multiplier)).setColor(KIND_COLOR[kind]);
    this.message.setText(effectivenessMessage(multiplier) ?? 'Efficacité normale : aucun message.');
  }

  private close(): void {
    const onDone = this.payload.onDone;
    this.scene.stop();
    onDone();
  }
}
