/**
 * Résumé d'un Pokémon, en trois pages :
 *   INFOS    : Codex, types, dresseur d'origine, nature, barre d'XP, Amitié, Gemme d'Éveil tenue ;
 *   STATS    : valeur, IV et EV des six stats, effet de la nature ;
 *   ATTAQUES : PP et détail ; A puis A sur une autre attaque : échanger leur place.
 * Gauche/Droite : page ; Haut/Bas : Pokémon suivant ; B : retour.
 */
import type Phaser from 'phaser';
import { PALETTE, VIEW_WIDTH } from '../../config';
import { getAwakening, getCreature, getItem, getMove, getNature, getType } from '../../data';
import { STAT_KEYS } from '../../data/schema';
import { computeStats, displayName, isFainted, type CreatureInstance } from '../../core/creature/instance';
import { MAX_MOVES, maxPp } from '../../core/creature/move-slot';
import { levelProgress } from '../../core/stats/experience';
import { AWAKENING_FRIENDSHIP, FRIENDSHIP_MAX } from '../../core/stats/friendship';
import { natureName } from '../../core/stats/natures';
import { EV_MAX_TOTAL, sumStats } from '../../core/stats/stats';
import { sfx, cryOf } from '../../systems/audio/player';
import { ensureCreatureTexture } from '../../systems/creature-sprites';
import type { Controls } from '../../systems/input';
import { FRIENDSHIP_TONE, STAT_TONE, XP_TONE, drawBar, drawHpBar } from '../bars';
import { drawHighlight, roundedBox } from '../frame';
import { addSprite } from '../sprites';
import { CATEGORY_LABELS, STAT_LABELS, dexNumber } from '../labels';
import type { TextOptions } from '../text';
import { STATUS_TAG_WIDTH, TYPE_TAG_WIDTH, addStatusTag, addTypeChip, addTypeTag } from '../type-tag';
import type { UiStack } from '../widget';
import { HEADER_H, ScreenView, drawGround } from './screen-view';

const PAGES = ['INFOS', 'STATS', 'ATTAQUES'] as const;
const LEFT_W = 90;
const X = LEFT_W + 8;
const RIGHT = VIEW_WIDTH - 8;
const MOVE_ROW = 14;
/** Largeur des textes du volet de droite (tests/ui.test.ts). */
export const SUMMARY_TEXT_WIDTH = RIGHT - X;

export interface SummaryOptions {
  initial?: number;
  /** Interdit de réordonner les attaques (en combat, l'ordre est celui du moteur). */
  readOnly?: boolean;
}

export class SummaryView extends ScreenView {
  private index: number;
  private pageIndex = 0;
  /** Curseur des attaques (page 3) ; null : on tourne les pages. */
  private moveCursor: number | null = null;
  /** Attaque prise, à poser à une autre place. */
  private movePicked: number | null = null;

  constructor(
    scene: Phaser.Scene,
    ui: UiStack,
    private readonly creatures: readonly CreatureInstance[],
    private readonly options: SummaryOptions = {},
  ) {
    super(scene, ui);
    this.index = Math.max(0, Math.min(options.initial ?? 0, creatures.length - 1));
  }

  /** Pokémon affiché à la fermeture (pour replacer le curseur de l'appelant). */
  get selected(): number {
    return this.index;
  }

  override open(): Promise<void> {
    cryOf(this.creature.species);
    return super.open();
  }

  private get creature(): CreatureInstance {
    return this.creatures[this.index]!;
  }

  handleInput(controls: Controls): void {
    if (this.moveCursor !== null) {
      this.handleMoves(controls, this.moveCursor);
      return;
    }
    if (controls.justPressed('b')) {
      this.close();
      return;
    }
    if (controls.justPressed('left')) this.turnPage(-1);
    else if (controls.justPressed('right')) this.turnPage(1);
    else if (controls.justPressed('up')) this.changeCreature(-1);
    else if (controls.justPressed('down')) this.changeCreature(1);
    else if (controls.justPressed('a')) {
      if (this.pageIndex === 2) {
        this.moveCursor = 0;
        sfx('confirm');
        this.render();
      } else this.turnPage(1);
    }
  }

  private turnPage(delta: number): void {
    this.pageIndex = (this.pageIndex + delta + PAGES.length) % PAGES.length;
    sfx('cursor');
    this.render();
  }

  private changeCreature(delta: number): void {
    if (this.creatures.length < 2) return;
    this.index = (this.index + delta + this.creatures.length) % this.creatures.length;
    cryOf(this.creature.species);
    this.render();
  }

  private handleMoves(controls: Controls, cursor: number): void {
    const moves = this.creature.moves;
    if (controls.justPressed('b')) {
      if (this.movePicked !== null) this.movePicked = null;
      else this.moveCursor = null;
      sfx('cancel');
    } else if (controls.justPressed('up')) {
      this.moveCursor = (cursor - 1 + moves.length) % moves.length;
      sfx('cursor');
    } else if (controls.justPressed('down')) {
      this.moveCursor = (cursor + 1) % moves.length;
      sfx('cursor');
    } else if (controls.justPressed('a') && !this.options.readOnly) {
      if (this.movePicked === null) this.movePicked = cursor;
      else {
        const [a, b] = [moves[this.movePicked]!, moves[cursor]!];
        moves[this.movePicked] = b;
        moves[cursor] = a;
        this.movePicked = null;
      }
      sfx('confirm');
    } else return;
    this.render();
  }

  // --- Dessin -----------------------------------------------------------------------------------

  protected render(): void {
    this.clear();
    this.header(`RÉSUMÉ · ${PAGES[this.pageIndex]}`, this.help());
    this.frame(0, HEADER_H, LEFT_W, 160 - HEADER_H);
    this.frame(LEFT_W, HEADER_H, VIEW_WIDTH - LEFT_W, 160 - HEADER_H);
    this.renderIdentity();
    if (this.pageIndex === 0) this.renderInfos();
    else if (this.pageIndex === 1) this.renderStats();
    else this.renderMoves();
  }

  private help(): string {
    if (this.moveCursor !== null) {
      if (this.options.readOnly) return 'B : retour';
      return this.movePicked === null ? 'A : prendre   B : retour' : 'A : échanger   B : annuler';
    }
    return this.pageIndex === 2 ? 'A : détails   ◀▶ : page' : '◀▶ : page';
  }

  /** Volet de gauche, commun aux trois pages. */
  private renderIdentity(): void {
    const c = this.creature;
    const species = getCreature(c.species);
    const g = this.graphics();
    drawGround(g, LEFT_W / 2, 76, 66);
    this.add(this.scene.add.image(LEFT_W / 2, 47, ensureCreatureTexture(this.scene, c.species)));
    this.text(LEFT_W / 2, 83, displayName(c)).setOrigin(0.5, 0);
    this.text(LEFT_W / 2, 95, `N.${c.level}${c.nickname ? ` · ${species.name.fr}` : ''}`, { font: 'small', color: PALETTE.textMuted }).setOrigin(0.5, 0);
    const width = species.types.length * (TYPE_TAG_WIDTH + 1) - 1;
    species.types.forEach((t, i) => this.add(addTypeTag(this.scene, Math.round((LEFT_W - width) / 2) + i * (TYPE_TAG_WIDTH + 1), 107, t)));

    const stats = computeStats(c);
    roundedBox(g, PALETTE.frameOuter, 6, 121, 14, 8, 1);
    this.text(8, 120, 'PV', { font: 'small', color: PALETTE.gold });
    drawHpBar(g, 19, 122, LEFT_W - 26, c.hp, stats.hp, { height: 6 });
    this.textRight(LEFT_W - 8, 130, `${c.hp} / ${stats.hp}`);
    const fainted = isFainted(c);
    this.text(7, 144, 'Statut', { font: 'small', color: PALETTE.textMuted });
    if (fainted || c.status) {
      this.add(addStatusTag(this.scene, LEFT_W - 8 - STATUS_TAG_WIDTH, 145, fainted ? 'fainted' : c.status!));
    } else {
      this.textRight(LEFT_W - 8, 144, 'Normal', { font: 'small' });
    }
  }

  private line(y: number, label: string, value: string, color: number = PALETTE.text): void {
    this.text(X, y, label, { font: 'small', color: PALETTE.textMuted });
    this.textRight(RIGHT, y, value, { font: 'small', color });
  }

  private renderInfos(): void {
    const c = this.creature;
    const species = getCreature(c.species);
    this.line(19, 'Codex', `n° ${dexNumber(c.species)}`);
    this.line(29, 'Dresseur d’origine', c.ot.name ? `${c.ot.name} (${c.ot.id})` : '—');
    this.line(39, 'Rencontre', `${c.met.place || 'Lieu inconnu'}, N.${c.met.level}`);
    this.line(49, 'Nature', natureName(c.nature));

    const g = this.graphics();
    const xp = levelProgress(species.growthRate, c.level, c.exp);
    this.line(62, 'Points d’XP', String(c.exp));
    drawBar(g, X, 73, RIGHT - X, 6, xp.ratio, XP_TONE);
    this.textRight(RIGHT, 80, xp.needed > 0 ? `encore ${xp.needed - xp.current} avant le niveau ${c.level + 1}` : 'niveau maximal', {
      font: 'small',
      color: PALETTE.textMuted,
    });

    this.line(92, 'Amitié', `${c.friendship} / ${FRIENDSHIP_MAX}`);
    drawBar(g, X, 103, RIGHT - X, 6, c.friendship / FRIENDSHIP_MAX, FRIENDSHIP_TONE);
    // Repère du seuil de l'Éveil Prisme.
    const mark = X + 1 + Math.round((RIGHT - X - 2) * (AWAKENING_FRIENDSHIP / FRIENDSHIP_MAX));
    g.fillStyle(PALETTE.panel, 1);
    g.fillRect(mark, 102, 1, 8);

    const held = c.heldItem ? getItem(c.heldItem) : null;
    this.line(114, 'Gemme d’Éveil tenue', held ? '' : 'aucune');
    if (held) {
      this.add(addSprite(this.scene, X, 125, 'gem'));
      this.text(X + 10, 123, held.name);
    }
    this.text(X, held ? 135 : 126, this.awakeningNote(c), { font: 'small', color: PALETTE.textMuted, wrapWidth: RIGHT - X });
  }

  /** Où en est ce Pokémon vis-à-vis de l'Éveil Prisme. */
  private awakeningNote(c: CreatureInstance): string {
    const forms = getCreature(c.species).awakenings.map(getAwakening);
    if (forms.length === 0) return 'Ce Pokémon n’a pas de forme Éveillée.';
    const form = forms.find((f) => f.gem.itemId === c.heldItem);
    if (!form) return 'Il peut s’Éveiller avec la bonne Gemme.';
    if (c.friendship < AWAKENING_FRIENDSHIP) return `Amitié de ${AWAKENING_FRIENDSHIP} requise pour ${form.name}.`;
    return `Prêt pour l’Éveil Prisme : ${form.name}.`;
  }

  private renderStats(): void {
    const c = this.creature;
    const stats = computeStats(c);
    const nature = getNature(c.nature);
    const cols = { value: X + 78, iv: X + 102, ev: RIGHT };
    const head: TextOptions = { font: 'small', color: PALETTE.textMuted };
    this.textRight(cols.value, 19, 'Valeur', head);
    this.textRight(cols.iv, 19, 'IV', head);
    this.textRight(cols.ev, 19, 'EV', head);
    const g = this.graphics();
    STAT_KEYS.forEach((key, i) => {
      const y = 30 + i * 15;
      const up = nature.up !== nature.down && nature.up === key;
      const down = nature.up !== nature.down && nature.down === key;
      const color = up ? PALETTE.accentDark : down ? PALETTE.xp : PALETTE.text;
      this.text(X, y, `${STAT_LABELS[key]}${up ? ' ▲' : down ? ' ▼' : ''}`, { font: 'small', color });
      this.textRight(cols.value, y, String(stats[key]), { font: 'small' });
      this.textRight(cols.iv, y, String(c.ivs[key]), { font: 'small' });
      this.textRight(cols.ev, y, String(c.evs[key]), { font: 'small' });
      // Base de l'espèce sur 255 : la forme générale du Pokémon.
      drawBar(g, X, y + 10, RIGHT - X, 4, getCreature(c.species).baseStats[key] / 255, STAT_TONE);
    });
    this.line(123, 'Total des EV', `${sumStats(c.evs)} / ${EV_MAX_TOTAL}`);
    const effect = nature.up && nature.down && nature.up !== nature.down;
    this.line(134, 'Nature', nature.name);
    this.text(X, 144, effect ? `+10 % ${STAT_LABELS[nature.up!]}, −10 % ${STAT_LABELS[nature.down!]}` : 'Sans effet sur les stats.', {
      font: 'small',
      color: PALETTE.textMuted,
    });
  }

  private renderMoves(): void {
    const c = this.creature;
    for (let i = 0; i < MAX_MOVES; i++) {
      const slot = c.moves[i];
      const y = 19 + i * MOVE_ROW;
      if (!slot) {
        this.text(X + 24, y + 2, '—', { font: 'small', color: PALETTE.textMuted });
        continue;
      }
      const move = getMove(slot.id);
      if (this.movePicked === i) roundedBox(this.graphics(), PALETTE.hpMidLight, X - 3, y, RIGHT - X + 6, MOVE_ROW - 1, 1);
      if (this.moveCursor === i) drawHighlight(this.graphics(), X - 3, y, RIGHT - X + 6, MOVE_ROW - 1);
      this.add(addTypeChip(this.scene, X, y + 2, move.type));
      this.text(X + 22, y + 2, move.name, { font: 'small' });
      const max = maxPp(slot.id, slot.ppUps);
      this.textRight(RIGHT, y + 2, `${slot.pp}/${max}`, { font: 'small' }).setColor(slot.pp === 0 ? PALETTE.accent : PALETTE.textMuted);
    }
    const g = this.graphics();
    g.fillStyle(PALETTE.panelDark, 1);
    g.fillRect(X, 78, RIGHT - X, 1);
    const shown = c.moves[this.moveCursor ?? 0];
    if (!shown) return;
    const move = getMove(shown.id);
    this.text(X, 81, move.name);
    this.text(X, 93, `${getType(move.type).name} · ${CATEGORY_LABELS[move.category]}`, { font: 'small', color: PALETTE.textMuted });
    this.text(X, 103, `Puissance ${move.power ?? '—'}   Précision ${move.accuracy ?? '—'}`, { font: 'small' });
    this.text(X, 116, move.description, { font: 'small', wrapWidth: SUMMARY_TEXT_WIDTH, lineSpacing: 1 });
  }
}
