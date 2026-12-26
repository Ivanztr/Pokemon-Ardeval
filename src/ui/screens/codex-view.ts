/**
 * Codex : liste des 151 Pokémon, puis fiche d'une entrée connue.
 *   Liste : Haut/Bas (Gauche/Droite : page), A : ouvrir la fiche, B : retour.
 *   Fiche : Haut/Bas : entrée connue suivante, A : carte des habitats, B : retour à la liste.
 * Une entrée seulement vue montre le sprite, les types et les habitats ; la description, la taille
 * et le poids viennent avec la capture.
 */
import type Phaser from 'phaser';
import { PALETTE, VIEW_WIDTH } from '../../config';
import { CREATURES, REGION, getCreature } from '../../data';
import { METHOD_LABELS, codexCounts, codexStatus, habitatsOf, nextKnown, noHabitatHint, type CodexState } from '../../core/codex';
import { cryOf, sfx } from '../../systems/audio/player';
import { ensureCreatureTexture, spriteScale } from '../../systems/creature-sprites';
import type { Controls } from '../../systems/input';
import { dexNumber } from '../labels';
import { addPointer, addSprite } from '../sprites';
import { TYPE_TAG_WIDTH, addTypeTag } from '../type-tag';
import type { UiStack } from '../widget';
import { RegionMapView } from './region-map-view';
import { HEADER_H, ScreenView, drawGround } from './screen-view';
import { drawHighlight } from '../frame';

const ROWS = 12;
const ROW_H = 11;
const LIST_W = 136;
const HABITAT_LINES = 4;
const ENTRY_H = 80;
/** Largeur de la description (cinq lignes au plus, tests/ui.test.ts). */
export const CODEX_TEXT_WIDTH = VIEW_WIDTH - 106;

export class CodexView extends ScreenView {
  private index = 0;
  private scroll = 0;
  /** Fiche ouverte. */
  private entry = false;

  constructor(
    scene: Phaser.Scene,
    private readonly stack: UiStack,
    private readonly codex: CodexState,
    /** Fiche ouverte directement (Codex consulté depuis un autre écran). */
    species?: number,
  ) {
    super(scene, stack);
    if (species !== undefined) {
      this.index = species - 1;
      this.entry = codexStatus(codex, species) !== 'unknown';
    } else if (codex.seen.length > 0) {
      this.index = codex.seen[0]! - 1;
    }
    this.ensureVisible();
  }

  private get species(): number {
    return this.index + 1;
  }

  handleInput(controls: Controls): void {
    if (this.entry) this.handleEntry(controls);
    else this.handleList(controls);
  }

  private handleList(controls: Controls): void {
    if (controls.justPressed('b')) {
      this.close();
      return;
    }
    if (controls.justPressed('a')) {
      if (codexStatus(this.codex, this.species) === 'unknown') {
        sfx('denied');
        return;
      }
      this.entry = true;
      cryOf(this.species);
      this.render();
      return;
    }
    const total = CREATURES.length;
    let next = this.index;
    if (controls.justPressed('up')) next = (this.index - 1 + total) % total;
    else if (controls.justPressed('down')) next = (this.index + 1) % total;
    else if (controls.justPressed('left')) next = Math.max(0, this.index - ROWS);
    else if (controls.justPressed('right')) next = Math.min(total - 1, this.index + ROWS);
    if (next === this.index) return;
    this.index = next;
    sfx('cursor');
    this.ensureVisible();
    this.render();
  }

  private handleEntry(controls: Controls): void {
    if (controls.justPressed('b')) {
      this.entry = false;
      sfx('cancel');
      this.ensureVisible();
      this.render();
    } else if (controls.justPressed('up') || controls.justPressed('down')) {
      const next = nextKnown(this.codex, this.species, controls.justPressed('up') ? -1 : 1);
      if (next === this.species) return;
      this.index = next - 1;
      cryOf(next);
      this.render();
    } else if (controls.justPressed('a')) {
      void this.showHabitats();
    }
  }

  private async showHabitats(): Promise<void> {
    const spots = [...new Set(habitatsOf(this.species).flatMap((h) => REGION.zoneSpots[h.zone] ?? []))];
    if (spots.length === 0) {
      sfx('denied');
      return;
    }
    sfx('confirm');
    await new RegionMapView(this.scene, this.stack, {
      mode: 'habitat',
      here: null,
      visited: [],
      highlight: spots,
      title: `HABITATS · ${getCreature(this.species).name.fr}`,
    }).open();
  }

  private ensureVisible(): void {
    if (this.index < this.scroll) this.scroll = this.index;
    if (this.index >= this.scroll + ROWS) this.scroll = this.index - ROWS + 1;
    this.scroll = Math.max(0, Math.min(this.scroll, CREATURES.length - ROWS));
  }

  // --- Dessin -----------------------------------------------------------------------------------

  protected render(): void {
    this.clear();
    if (this.entry) this.renderEntry();
    else this.renderList();
  }

  private renderList(): void {
    const counts = codexCounts(this.codex);
    this.header('CODEX', `Vus ${counts.seen} · Capturés ${counts.caught} / ${counts.total}`);
    this.frame(0, HEADER_H, LIST_W, 160 - HEADER_H);
    this.frame(LIST_W, HEADER_H, VIEW_WIDTH - LIST_W, 160 - HEADER_H);
    drawHighlight(this.graphics(), 3, HEADER_H + 5 + (this.index - this.scroll) * ROW_H, LIST_W - 6, ROW_H + 1);
    for (let r = 0; r < ROWS; r++) {
      const id = this.scroll + r + 1;
      const y = HEADER_H + 5 + r * ROW_H;
      const status = codexStatus(this.codex, id);
      const color = status === 'unknown' ? PALETTE.textDisabled : PALETTE.text;
      if (id === this.species) this.add(addPointer(this.scene, 6, y + 2));
      this.text(16, y + 1, dexNumber(id), { font: 'small', color: PALETTE.textMuted });
      if (status !== 'unknown') this.add(addSprite(this.scene, 32, y + 2, status === 'caught' ? 'sphere' : 'sphereEmpty'));
      this.text(43, y, status === 'unknown' ? '— — — — —' : getCreature(id).name.fr, { color });
    }
    if (this.scroll > 0) this.add(addPointer(this.scene, LIST_W / 2 - 3, HEADER_H, 'up'));
    if (this.scroll + ROWS < CREATURES.length) this.add(addPointer(this.scene, LIST_W / 2 - 3, 155, 'down'));

    const cx = LIST_W + (VIEW_WIDTH - LIST_W) / 2;
    const status = codexStatus(this.codex, this.species);
    if (status === 'unknown') {
      this.text(cx, 50, '?', { scale: 4, color: PALETTE.panelDark }).setOrigin(0.5, 0);
      this.text(cx, 108, 'Pas encore vu', { color: PALETTE.textMuted }).setOrigin(0.5, 0);
      return;
    }
    const data = getCreature(this.species);
    drawGround(this.graphics(), cx, 84, 62);
    this.add(this.scene.add.image(cx, 60, ensureCreatureTexture(this.scene, this.species)).setScale(spriteScale(2)));
    this.text(cx, 100, data.name.fr).setOrigin(0.5, 0);
    const width = data.types.length * (TYPE_TAG_WIDTH + 1) - 1;
    data.types.forEach((t, i) => this.add(addTypeTag(this.scene, Math.round(cx - width / 2) + i * (TYPE_TAG_WIDTH + 1), 114, t)));
    this.text(cx, 129, status === 'caught' ? 'Capturé' : 'Vu', { font: 'small', color: status === 'caught' ? PALETTE.good : PALETTE.textMuted }).setOrigin(0.5, 0);
    this.text(cx, 145, 'A : ouvrir la fiche', { font: 'small', color: PALETTE.textMuted }).setOrigin(0.5, 0);
  }

  private renderEntry(): void {
    const id = this.species;
    const data = getCreature(id);
    const caught = codexStatus(this.codex, id) === 'caught';
    this.header(`N° ${dexNumber(id)} · ${data.name.fr}`, habitatsOf(id).length > 0 ? 'A : habitats   ▲▼ : suivant' : '▲▼ : suivant');
    this.frame(0, HEADER_H, 92, ENTRY_H);
    this.frame(92, HEADER_H, VIEW_WIDTH - 92, ENTRY_H);
    this.frame(0, HEADER_H + ENTRY_H, VIEW_WIDTH, 160 - HEADER_H - ENTRY_H);
    drawGround(this.graphics(), 46, 78, 66);
    this.add(this.scene.add.image(46, 52, ensureCreatureTexture(this.scene, id)).setScale(spriteScale(2)));

    data.types.forEach((t, i) => this.add(addTypeTag(this.scene, 99 + i * (TYPE_TAG_WIDTH + 1), 19, t)));
    if (caught) this.add(addSprite(this.scene, VIEW_WIDTH - 14, 20, 'sphere'));
    this.text(99, 30, `Taille ${caught ? `${String(data.dex.heightM).replace('.', ',')} m` : '???'}`, { font: 'small' });
    this.text(168, 30, `Poids ${caught ? `${String(data.dex.weightKg).replace('.', ',')} kg` : '???'}`, { font: 'small' });
    this.text(99, 41, caught ? data.dex.text : 'Capturez-le pour en savoir plus.', {
      font: 'small',
      wrapWidth: CODEX_TEXT_WIDTH,
      color: caught ? PALETTE.text : PALETTE.textMuted,
    });

    this.text(7, 97, 'Habitats', { font: 'small', color: PALETTE.textMuted });
    const habitats = habitatsOf(id);
    if (habitats.length === 0) {
      this.text(7, 107, noHabitatHint(id), { font: 'small' });
      return;
    }
    habitats.slice(0, HABITAT_LINES).forEach((h, i) => {
      const y = 107 + i * 10;
      this.text(7, y, h.name, { font: 'small' });
      this.textRight(VIEW_WIDTH - 7, y, `${METHOD_LABELS[h.method]} · N.${h.min === h.max ? h.min : `${h.min}-${h.max}`}`, { font: 'small', color: PALETTE.textMuted });
    });
    const more = habitats.length - HABITAT_LINES;
    if (more > 0) this.textRight(VIEW_WIDTH - 7, 147, `et ${more} autre${more > 1 ? 's' : ''}`, { font: 'small', color: PALETTE.textMuted });
  }
}
