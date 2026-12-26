/**
 * Écran titre : « Appuyez sur Entrée », puis Continuer (si une sauvegarde valide existe), Nouvelle partie
 * ou Supprimer la partie. Une sauvegarde abîmée est signalée sans bloquer le jeu.
 */
import Phaser from 'phaser';
import { PALETTE, SCENES, VIEW_HEIGHT, VIEW_WIDTH } from '../config';
import { getCreature } from '../data';
import { defaultOptions } from '../state/game-state';
import type { LoadResult } from '../state/save';
import { DEFAULT_TEXT_DELAY, peekSave, removeSave, startNewSession, startSessionFrom } from '../state/session';
import { creatureTextureKey } from '../systems/creature-sprites';
import { playMusic, setVolumes, sfx } from '../systems/audio/player';
import type { Controls } from '../systems/input';
import { drawFrame } from '../ui/frame';
import { UiKit } from '../ui/kit';
import { addText } from '../ui/text';
import { deleteQuestion, titleEntries } from '../ui/title-menu';
import type { Widget } from '../ui/widget';
import { BaseScene } from './base-scene';
import { LOGO_TEXTURE, TITLE_CREATURES, TITLE_TEXTURE } from './PreloadScene';

/** Éclats de lumière qui montent de la prairie, aux couleurs du prisme. */
const SPARKS = [0xf4846a, 0xf8b242, 0xfce87c, 0x9ad068, 0x8cdaec, 0x4eb2e2, 0xdec0f4] as const;
const SPARK_COUNT = 14;

interface Spark {
  dot: Phaser.GameObjects.Rectangle;
  x: number;
  y: number;
  speed: number;
  phase: number;
}

export class TitleScene extends BaseScene implements Widget {
  private kit!: UiKit;
  private pressStart!: Phaser.GameObjects.Container;
  private sparks: Spark[] = [];
  private waitingStart = true;

  constructor() {
    super(SCENES.title);
  }

  create(): void {
    this.setupView(PALETTE.background);
    this.waitingStart = true;
    this.kit = new UiKit(this, () => DEFAULT_TEXT_DELAY);

    this.add.image(0, 0, TITLE_TEXTURE).setOrigin(0, 0);
    this.add.image(VIEW_WIDTH / 2, 3, LOGO_TEXTURE).setOrigin(0.5, 0);
    this.drawRibbon('Le lien contre le contrôle', 50);

    this.sparks = Array.from({ length: SPARK_COUNT }, (_, i) => ({
      dot: this.add.rectangle(0, 0, 1, 1, SPARKS[i % SPARKS.length]).setOrigin(0, 0),
      x: 14 + ((i * 53) % (VIEW_WIDTH - 28)),
      y: 96 + ((i * 29) % 52),
      speed: 0.004 + (i % 4) * 0.0018,
      phase: i * 1.7,
    }));

    TITLE_CREATURES.forEach((species, i) => {
      const x = 58 + i * 62;
      const feet = i === 1 ? 124 : 118;
      const shadow = this.add.graphics();
      for (const [y, half] of [[-3, 12], [-2, 16], [-1, 18], [0, 18], [1, 16], [2, 12]] as const) {
        shadow.fillStyle(PALETTE.dark, 0.22).fillRect(x - half, feet + y, half * 2, 1);
      }
      const sprite = this.add.image(x, feet - 31, creatureTextureKey(species));
      // Respiration : un pixel de haut en bas, chacun à son rythme.
      this.time.addEvent({ delay: 520 + i * 110, loop: true, callback: () => sprite.setY(sprite.y === feet - 31 ? feet - 32 : feet - 31) });
      addText(this, x, feet + 5, getCreature(species).name.fr, { color: PALETTE.textLight, outline: true }).setOrigin(0.5, 0);
    });

    const label = addText(this, 0, 4, 'Appuyez sur Entrée').setOrigin(0.5, 0);
    const plate = this.add.graphics();
    const half = Math.ceil(label.width / 2) + 9;
    drawFrame(plate, -half, 0, half * 2, 18);
    this.pressStart = this.add.container(VIEW_WIDTH / 2, 140, [plate, label]);
    addText(this, VIEW_WIDTH - 4, VIEW_HEIGHT - 10, 'Version 1.0', { font: 'small', color: PALETTE.textLight, outline: true }).setOrigin(1, 0);
    const save = peekSave();
    if (save?.ok) setVolumes(save.save.state.options);
    playMusic('title');
    this.ui.push(this);
  }

  /** Ruban sombre bordé d'or, aux bouts pliés. */
  private drawRibbon(text: string, y: number): void {
    const g = this.add.graphics();
    const label = addText(this, VIEW_WIDTH / 2, y + 1, text, { color: PALETTE.textLight }).setOrigin(0.5, 0);
    const half = Math.ceil(label.width / 2) + 8;
    const middle = VIEW_WIDTH / 2;
    for (const side of [-1, 1]) {
      const x = middle + side * half + (side < 0 ? -8 : -2);
      g.fillStyle(PALETTE.dark, 1).fillRect(x, y + 3, 10, 13);
      g.fillStyle(PALETTE.accentDark, 1).fillRect(x + 1, y + 4, 8, 11);
    }
    g.fillStyle(PALETTE.dark, 1).fillRect(middle - half, y - 1, half * 2, 15);
    g.fillStyle(PALETTE.accent, 1).fillRect(middle - half + 1, y, half * 2 - 2, 13);
    g.fillStyle(PALETTE.gold, 1).fillRect(middle - half + 1, y, half * 2 - 2, 1).fillRect(middle - half + 1, y + 12, half * 2 - 2, 1);
  }

  protected override tick(time: number, delta: number): void {
    for (const s of this.sparks) {
      s.y -= delta * s.speed;
      if (s.y < 70) s.y = 150;
      const drift = Math.round(Math.sin(time / 900 + s.phase) * 3);
      s.dot.setPosition(s.x + drift, Math.round(s.y)).setAlpha(Math.floor(time / 180 + s.phase * 3) % 4 === 0 ? 0.35 : 1);
    }
    if (this.waitingStart) this.pressStart.setY(140 - (Math.floor(time / 520) % 2));
  }

  handleInput(controls: Controls): void {
    if (!this.waitingStart) return;
    if (controls.justPressed('start') || controls.justPressed('a')) {
      this.waitingStart = false;
      sfx('confirm');
      this.pressStart.setVisible(false);
      void this.openMenu();
    }
  }

  private async openMenu(): Promise<void> {
    let save = peekSave();
    if (save && !save.ok) {
      await this.kit.say(save.error);
      await this.kit.say('Vous pouvez commencer une nouvelle partie.');
      this.kit.close();
    }

    for (;;) {
      const entries = titleEntries(save);
      const choice = await this.kit.choose(entries.map((e) => e.label), { x: 40, y: 126, width: 160, cancelable: true });
      if (choice === null) {
        this.waitingStart = true;
        this.pressStart.setVisible(true);
        return;
      }
      switch (entries[choice]!.action) {
        case 'continue':
          if (!save?.ok) break;
          startSessionFrom(save.save.state);
          this.scene.start(SCENES.overworld);
          return;
        case 'delete':
          if (save && (await this.askDelete(save))) save = null;
          this.kit.close();
          break;
        case 'new':
          if (save?.ok && !(await this.kit.confirm('Une sauvegarde existe. Elle sera remplacée à la prochaine sauvegarde. Continuer ?'))) {
            this.kit.close();
            break;
          }
          startNewSession();
          this.scene.start(SCENES.overworld);
          return;
      }
    }
  }

  /** Efface la sauvegarde après confirmation. Vrai si elle n'existe plus. */
  private async askDelete(save: LoadResult): Promise<boolean> {
    if (!(await this.kit.confirm(deleteQuestion(save), '', true))) return false;
    const removed = removeSave();
    sfx(removed ? 'confirm' : 'denied');
    // Les volumes venaient de la partie effacée.
    if (removed) setVolumes(defaultOptions());
    await this.kit.say(removed ? 'La partie a été supprimée.' : 'Impossible de supprimer la partie : stockage indisponible.');
    return removed;
  }
}
