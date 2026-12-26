/**
 * Options : vitesse du texte, vitesse des animations, volumes de la musique et des effets sonores.
 * Gauche/Droite change la valeur, aussitôt appliquée ; elles sont enregistrées avec la partie.
 */
import type Phaser from 'phaser';
import { PALETTE, VIEW_WIDTH } from '../../config';
import { VOLUME_MAX, type AnimationSpeed, type GameOptions, type TextSpeed } from '../../state/game-state';
import { setVolumes, sfx } from '../../systems/audio/player';
import type { Controls } from '../../systems/input';
import { drawHighlight, roundedBox } from '../frame';
import { addPointer } from '../sprites';
import type { UiStack } from '../widget';
import { HEADER_H, ScreenView } from './screen-view';

const TEXT_SPEEDS: ReadonlyArray<[TextSpeed, string]> = [['slow', 'Lente'], ['normal', 'Normale'], ['fast', 'Rapide']];
const ANIMATION_SPEEDS: ReadonlyArray<[AnimationSpeed, string]> = [['slow', 'Lente'], ['normal', 'Normale'], ['fast', 'Rapide'], ['off', 'Coupées']];

/** Valeur voisine dans une liste, sans boucler. */
export function shift<T>(list: ReadonlyArray<readonly [T, string]>, current: T, delta: number): T {
  const index = list.findIndex(([value]) => value === current);
  return list[Math.max(0, Math.min(list.length - 1, index + delta))]![0];
}

interface Row {
  label: string;
  help: string;
  change(options: GameOptions, delta: 1 | -1): void;
  draw(view: OptionsView, options: GameOptions, y: number): void;
}

const ROWS: readonly Row[] = [
  {
    label: 'Vitesse du texte',
    help: 'Vitesse à laquelle les dialogues s’écrivent.',
    change: (o, d) => (o.textSpeed = shift(TEXT_SPEEDS, o.textSpeed, d)),
    draw: (v, o, y) => v.drawChoices(TEXT_SPEEDS.map(([value, label]) => [label, value === o.textSpeed]), y),
  },
  {
    label: 'Animations',
    help: 'Combats, captures et évolutions. « Coupées » les fait passer d’un coup.',
    change: (o, d) => (o.animationSpeed = shift(ANIMATION_SPEEDS, o.animationSpeed, d)),
    draw: (v, o, y) => v.drawChoices(ANIMATION_SPEEDS.map(([value, label]) => [label, value === o.animationSpeed]), y),
  },
  {
    label: 'Musique',
    help: 'Un thème par biome, et des thèmes de combat.',
    change: (o, d) => (o.music = Math.max(0, Math.min(VOLUME_MAX, o.music + d))),
    draw: (v, o, y) => v.drawVolume(o.music, y),
  },
  {
    label: 'Effets sonores',
    help: 'Menus, coups, cris des Pokémon.',
    change: (o, d) => (o.sfx = Math.max(0, Math.min(VOLUME_MAX, o.sfx + d))),
    draw: (v, o, y) => v.drawVolume(o.sfx, y),
  },
];

const ROW_H = 28;

export class OptionsView extends ScreenView {
  private index = 0;

  constructor(
    scene: Phaser.Scene,
    ui: UiStack,
    private readonly options: GameOptions,
  ) {
    super(scene, ui);
  }

  handleInput(controls: Controls): void {
    if (controls.justPressed('b') || controls.justPressed('start')) {
      this.close();
      return;
    }
    if (controls.justPressed('up')) this.index = (this.index - 1 + ROWS.length) % ROWS.length;
    else if (controls.justPressed('down')) this.index = (this.index + 1) % ROWS.length;
    else if (controls.justPressed('left')) this.change(-1);
    else if (controls.justPressed('right')) this.change(1);
    else return;
    sfx('cursor');
    this.render();
  }

  private change(delta: 1 | -1): void {
    ROWS[this.index]!.change(this.options, delta);
    setVolumes(this.options);
  }

  protected render(): void {
    this.clear();
    this.header('OPTIONS', '◀▶ : changer   B : retour');
    this.frame(0, HEADER_H, VIEW_WIDTH, 120);
    this.frame(0, HEADER_H + 120, VIEW_WIDTH, 160 - HEADER_H - 120);
    drawHighlight(this.graphics(), 4, HEADER_H + 4 + this.index * ROW_H, VIEW_WIDTH - 8, ROW_H);
    ROWS.forEach((row, i) => {
      const y = HEADER_H + 5 + i * ROW_H;
      if (i === this.index) this.add(addPointer(this.scene, 7, y + 2));
      this.text(17, y, row.label);
      row.draw(this, this.options, y + 13);
    });
    this.text(8, HEADER_H + 127, ROWS[this.index]!.help, { font: 'small', color: PALETTE.textMuted });
  }

  drawChoices(choices: ReadonlyArray<[string, boolean]>, y: number): void {
    choices.forEach(([label, on], i) => {
      const x = 24 + i * 52;
      if (on) {
        const g = this.graphics();
        roundedBox(g, PALETTE.frameOuter, x - 4, y, 48, 11, 1);
        roundedBox(g, PALETTE.frameInner, x - 3, y + 1, 46, 9, 1);
      }
      this.text(x + 20, y, label, { font: 'small', color: on ? PALETTE.textLight : PALETTE.textMuted }).setOrigin(0.5, 0);
    });
  }

  drawVolume(value: number, y: number): void {
    const g = this.graphics();
    for (let i = 0; i < VOLUME_MAX; i++) {
      const x = 20 + i * 14;
      const on = i < value;
      roundedBox(g, on ? PALETTE.frameOuter : PALETTE.panelDark, x, y, 12, 10, 1);
      g.fillStyle(on ? PALETTE.hpHigh : PALETTE.panelShade, 1).fillRect(x + 1, y + 1, 10, 8);
      if (on) g.fillStyle(PALETTE.hpHighLight, 1).fillRect(x + 1, y + 1, 10, 2);
    }
    this.text(20 + VOLUME_MAX * 14 + 6, y, value === 0 ? 'Muet' : String(value), { font: 'small' });
  }
}
