/**
 * Profil du dresseur : nom, numéro, argent, temps de jeu, Codex, et les badges.
 * Les huit badges sont dessinés comme les éclats d'un même prisme (bible : le Prisme Originel),
 * sans que le jeu l'explique ici ; le neuvième (Zénith) n'apparaît qu'une fois gagné.
 */
import type Phaser from 'phaser';
import { PALETTE, VIEW_WIDTH } from '../../config';
import { BADGE_NAMES, hasBadge } from '../../core/world/badges';
import { LEGEND_FLAG, LEGEND_TITLE } from '../../core/world/rematch';
import { codexCounts } from '../../core/codex';
import { formatMoney } from '../../core/money';
import type { GameState } from '../../state/game-state';
import { addPortrait } from '../../systems/portraits';
import type { Controls } from '../../systems/input';
import { formatPlayTime } from '../labels';
import { drawBadge } from '../badges';
import type { UiStack } from '../widget';
import { HEADER_H, ScreenView } from './screen-view';

export class ProfileView extends ScreenView {
  constructor(
    scene: Phaser.Scene,
    ui: UiStack,
    private readonly state: GameState,
  ) {
    super(scene, ui);
  }

  handleInput(controls: Controls): void {
    if (controls.justPressed('b') || controls.justPressed('a')) this.close();
  }

  protected render(): void {
    this.clear();
    const { player, codex } = this.state;
    this.header('PROFIL DU DRESSEUR', `N° ${String(player.trainerId).padStart(5, '0')}`);
    this.frame(0, HEADER_H, VIEW_WIDTH, 74);
    this.add(addPortrait(this.scene, 'player', VIEW_WIDTH - 60, HEADER_H + 11));

    const counts = codexCounts(codex);
    const lines: Array<[string, string]> = [
      ['Nom', player.name],
      ['Argent', formatMoney(player.money)],
      ['Temps de jeu', formatPlayTime(player.playTimeMs)],
      ['Codex', `${counts.caught} capturés, ${counts.seen} vus`],
      ['Pas', this.state.counters.steps.toLocaleString('fr-FR')],
    ];
    if (this.state.flags[LEGEND_FLAG]) lines.splice(1, 0, ['Titre', LEGEND_TITLE]);
    const pitch = lines.length > 5 ? 11 : 13;
    lines.forEach(([label, value], i) => {
      const y = HEADER_H + 5 + i * pitch;
      this.text(8, y, label, { color: PALETTE.textMuted });
      this.textRight(170, y, value);
    });

    this.frame(0, HEADER_H + 74, VIEW_WIDTH, 160 - HEADER_H - 74);
    const main = player.badges.filter((b) => b <= 8).length;
    this.text(8, 93, 'Badges', { color: PALETTE.textMuted });
    this.textRight(VIEW_WIDTH - 8, 93, `${main} / 8`);
    const g = this.graphics();
    const slots = hasBadge(player.badges, 9) ? 9 : 8;
    const step = (VIEW_WIDTH - 16) / slots;
    for (let b = 1; b <= slots; b++) {
      const x = Math.round(8 + step * (b - 0.5));
      const owned = hasBadge(player.badges, b);
      drawBadge(g, x, 112, b, owned);
      this.text(x, 142, owned ? (BADGE_NAMES[b] ?? '') : '?', { font: 'small', color: owned ? PALETTE.text : PALETTE.textDisabled }).setOrigin(0.5, 0);
    }
  }
}
