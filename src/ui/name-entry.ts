/**
 * Saisie du nom du joueur (phase 7) : grille de lettres comme sur console, ou clavier de l'ordinateur.
 *   Croix : déplacer le curseur ; A : écrire la lettre ou choisir ←, Maj/min, FIN ; B : effacer.
 *   Clavier : taper directement, Retour arrière pour effacer, Entrée pour valider.
 *   Z et X sont aussi les boutons A et B : ils écrivent leur lettre tant qu'on tape au clavier, et
 *   redeviennent des boutons dès qu'on déplace le curseur avec les flèches.
 * Le nom fait de 1 à NAME_MAX caractères ; vide, il reprend le nom proposé.
 */
import Phaser from 'phaser';
import { PALETTE, VIEW_HEIGHT, VIEW_WIDTH } from '../config';
import type { Controls } from '../systems/input';
import { isDrawable } from './font/metrics';
import { drawFrame, drawPattern, roundedBox } from './frame';
import { addText, type PixelText } from './text';
import type { UiStack, Widget } from './widget';
import { NAME_MAX, cleanName } from '../core/player-name';

export { NAME_MAX, cleanName };

const UPPER = ['ABCDEFGHI', 'JKLMNOPQR', 'STUVWXYZ-', 'ÉÈÊÀÇÔÏ.\''];
const LOWER = ['abcdefghi', 'jklmnopqr', 'stuvwxyz-', 'éèêàçôï.\''];
const ACTIONS = ['←', 'Maj/min', 'FIN'] as const;
const COLS = 9;
const CELL_W = 20;
const CELL_H = 14;
const GRID_X = 40;
/** Milieu du premier bouton d'action, et écart entre les boutons. */
const ACTION_X = 56;
const ACTION_W = 64;
const GRID_Y = 52;

export class NameEntry implements Widget {
  private readonly container: Phaser.GameObjects.Container;
  private readonly nameText: PixelText;
  private readonly cells: PixelText[] = [];
  private readonly cursor: Phaser.GameObjects.Graphics;
  private name = '';
  private lower = false;
  private col = 0;
  /** 0 à 3 : lettres ; 4 : actions. */
  private row = 0;
  private resolve: ((name: string) => void) | null = null;
  /** Vrai tant qu'on tape au clavier ; faux dès qu'on se déplace sur la grille. */
  private typing = true;
  /** Boutons A / B à ignorer cette image : la touche Z ou X vient d'écrire sa lettre. */
  private readonly swallowed = new Set<'a' | 'b'>();
  /** Phaser peut renvoyer deux fois la même frappe quand deux touches tombent dans la même image. */
  private readonly seen = new WeakSet<KeyboardEvent>();
  private readonly onKey: (event: KeyboardEvent) => void;

  constructor(
    private readonly scene: Phaser.Scene,
    private readonly ui: UiStack,
    private readonly prompt: string,
    private readonly fallback: string,
  ) {
    const bg = scene.add.graphics();
    drawPattern(bg);
    drawFrame(bg, 6, 3, VIEW_WIDTH - 12, 42);
    drawFrame(bg, 6, 46, VIEW_WIDTH - 12, VIEW_HEIGHT - 50);
    const title = addText(scene, 14, 7, prompt);
    this.nameText = addText(scene, 14, 25, '', { color: PALETTE.accentDark });
    const hint = addText(scene, VIEW_WIDTH - 14, 26, `${NAME_MAX} lettres max.`, { font: 'small', color: PALETTE.textMuted });
    hint.setOrigin(1, 0);
    this.cursor = scene.add.graphics();
    const parts: Phaser.GameObjects.GameObject[] = [bg, title, this.nameText, hint, this.cursor];
    for (let r = 0; r < UPPER.length; r++) {
      for (let c = 0; c < COLS; c++) {
        const t = addText(scene, GRID_X + c * CELL_W, GRID_Y + r * CELL_H, '');
        t.setOrigin(0.5, 0);
        this.cells.push(t);
        parts.push(t);
      }
    }
    ACTIONS.forEach((label, i) => {
      const t = addText(scene, ACTION_X + i * ACTION_W, GRID_Y + 4 * CELL_H + 6, label);
      t.setOrigin(0.5, 0);
      parts.push(t);
    });
    const help = addText(scene, VIEW_WIDTH / 2, VIEW_HEIGHT - 18, 'Tape au clavier ou choisis avec les flèches · Entrée : valider', {
      font: 'small',
      color: PALETTE.textMuted,
    });
    help.setOrigin(0.5, 0);
    parts.push(help);
    this.container = scene.add.container(0, 0, parts);
    this.container.setDepth(980);
    this.onKey = (event) => this.typed(event);
    this.render();
  }

  /** Attend la validation et renvoie le nom choisi. */
  ask(): Promise<string> {
    this.ui.push(this);
    this.scene.input.keyboard?.on('keydown', this.onKey);
    return new Promise((resolve) => {
      this.resolve = resolve;
    });
  }

  handleInput(controls: Controls): void {
    if (controls.justPressed('up')) this.move(0, -1);
    else if (controls.justPressed('down')) this.move(0, 1);
    else if (controls.justPressed('left')) this.move(-1, 0);
    else if (controls.justPressed('right')) this.move(1, 0);
    else if (controls.justPressed('a') && !this.swallowed.has('a')) this.pressCell();
    else if (controls.justPressed('b') && !this.swallowed.has('b')) this.erase();
    else if (controls.justPressed('start')) this.finish();
    this.swallowed.clear();
  }

  /** Clavier de l'ordinateur : lettres tapées directement. */
  private typed(event: KeyboardEvent): void {
    if (this.ui.top() !== this || this.seen.has(event)) return;
    this.seen.add(event);
    if (event.key === 'Backspace') {
      this.erase();
      return;
    }
    if (event.key.length !== 1 || event.ctrlKey || event.metaKey || event.repeat) return;
    const button = /^z$/i.test(event.key) ? 'a' : /^x$/i.test(event.key) ? 'b' : null;
    if (button) {
      if (!this.typing) return;
      this.swallowed.add(button);
    }
    if (!/^[\p{L}\p{N} .'-]$/u.test(event.key) || !isDrawable(event.key)) return;
    this.typing = true;
    this.append(event.key);
  }

  private move(dx: number, dy: number): void {
    this.typing = false;
    const rows = UPPER.length + 1;
    this.row = (this.row + dy + rows) % rows;
    const cols = this.row === UPPER.length ? ACTIONS.length : COLS;
    if (dy !== 0) this.col = Math.min(this.col, cols - 1);
    this.col = (this.col + dx + cols) % cols;
    this.render();
  }

  private pressCell(): void {
    if (this.row === UPPER.length) {
      const action = ACTIONS[this.col];
      if (action === '←') this.erase();
      else if (action === 'Maj/min') {
        this.lower = !this.lower;
        this.render();
      } else this.finish();
      return;
    }
    const letter = (this.lower ? LOWER : UPPER)[this.row]![this.col];
    if (letter) this.append(letter);
    // Après la première lettre, on passe en minuscules (comme sur console).
    if (this.name.length === 1 && !this.lower) {
      this.lower = true;
      this.render();
    }
  }

  private append(letter: string): void {
    if (this.name.length >= NAME_MAX) return;
    this.name += letter;
    this.render();
  }

  private erase(): void {
    this.name = this.name.slice(0, -1);
    this.render();
  }

  private render(): void {
    const shown = this.name.padEnd(NAME_MAX, '_').split('').join(' ');
    this.nameText.setText(shown);
    const grid = this.lower ? LOWER : UPPER;
    this.cells.forEach((cell, i) => {
      const r = Math.floor(i / COLS);
      cell.setText(grid[r]![i % COLS] ?? '');
    });
    this.cursor.clear();
    const box = (x: number, y: number, w: number, h: number, chosen: boolean) => {
      roundedBox(this.cursor, chosen ? PALETTE.accent : PALETTE.panelShade, x, y, w, h, 1);
      if (chosen) roundedBox(this.cursor, PALETTE.highlight, x + 1, y + 1, w - 2, h - 2);
    };
    this.cells.forEach((_, i) => {
      const [r, c] = [Math.floor(i / COLS), i % COLS];
      box(GRID_X + c * CELL_W - 8, GRID_Y + r * CELL_H - 1, 16, CELL_H - 1, r === this.row && c === this.col);
    });
    ACTIONS.forEach((_, i) => box(ACTION_X + i * ACTION_W - 26, GRID_Y + 4 * CELL_H + 4, 52, 14, this.row === UPPER.length && i === this.col));
  }

  private finish(): void {
    this.scene.input.keyboard?.off('keydown', this.onKey);
    this.ui.remove(this);
    this.container.destroy();
    const resolve = this.resolve;
    this.resolve = null;
    resolve?.(cleanName(this.name, this.fallback));
  }
}
