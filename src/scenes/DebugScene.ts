/**
 * Mode debug (phase 9). Il agit sur la vraie partie et permet de :
 * passer directement à un acte, se téléporter, lancer un combat (sauvage, ou n'importe quel dresseur du
 * jeu), donner un Pokémon, un objet ou de l'argent, régler niveau et Amitié, cocher badges et drapeaux,
 * couper les rencontres sauvages ou gagner les combats d'office.
 *
 * Il s'ouvre depuis le menu de la carte, seulement en développement ou avec « ?debug » dans l'adresse.
 * Les menus sont dans src/scenes/debug/.
 */
import Phaser from 'phaser';
import { PALETTE, SCENES, VIEW_WIDTH } from '../config';
import { getCreature, getItem } from '../data';
import type { Weather } from '../data/schema';
import { computeStats, displayName, isFainted, type CreatureInstance } from '../core/creature/instance';
import { gainExperience } from '../core/creature/progression';
import { ofName } from '../core/french';
import { takeHeldItem } from '../core/inventory/held';
import { formatMoney } from '../core/money';
import { expForLevel } from '../core/stats/experience';
import { AWAKENING_FRIENDSHIP, FRIENDSHIP_MAX } from '../core/stats/friendship';
import { LEVEL_MAX } from '../core/stats/stats';
import type { GameState } from '../state/game-state';
import { ableCreatures, faint, healParty, swapParty } from '../state/party';
import { currentSession, type GameSession } from '../state/session';
import { playMusic, setVolumes } from '../systems/audio/player';
import { ensureCreatureTexture, spriteScale } from '../systems/creature-sprites';
import type { Controls } from '../systems/input';
import { drawHpBar } from '../ui/bars';
import { drawFrame, drawHeader, drawPattern } from '../ui/frame';
import { addSprite } from '../ui/sprites';
import { UiKit } from '../ui/kit';
import { formatPlayTime } from '../ui/labels';
import { playProgressEvents } from '../ui/progress';
import { SummaryView } from '../ui/screens/summary-view';
import { addText, type PixelText } from '../ui/text';
import type { Widget } from '../ui/widget';
import { BaseScene } from './base-scene';
import { quickBattle } from './debug/battle-flows';
import { drawDefensePage, drawInfoPage, drawStatsPage } from './debug/creature-panels';
import type { DebugHost } from './debug/host';
import { editBadges, editFlags, fieldMovesReport, giveCreature, giveItem, jumpToAct, openShop, teleport } from './debug/world-flows';
import type { EvolutionData } from './EvolutionScene';

/** Ouvert depuis la carte : « Retour à la carte » ferme l'écran ; `moved` si la position a changé. */
export interface DebugSceneData {
  fromWorld?: boolean;
  onDone?: (moved: boolean) => void;
}

/** Panneau de droite : infos, stats, faiblesses. */
const PAGES = [drawInfoPage, drawStatsPage, drawDefensePage] as const;

const onOff = (on: boolean): string => (on ? 'oui' : 'non');

export class DebugScene extends BaseScene implements Widget, DebugHost {
  session!: GameSession;
  kit!: UiKit;
  weather: Weather | null = null;
  moved = false;
  private payload: DebugSceneData = {};
  private selected = 0;
  private page = 0;
  private busy = false;
  private cursor = 0;
  private partyLayer!: Phaser.GameObjects.Container;
  private detailLayer!: Phaser.GameObjects.Container;
  private clock!: PixelText;

  constructor() {
    super(SCENES.debug);
  }

  init(data: DebugSceneData | undefined): void {
    this.payload = data ?? {};
  }

  get state(): GameState {
    return this.session.state;
  }

  create(): void {
    this.setupView(PALETTE.background);
    this.session = currentSession();
    setVolumes(this.state.options);
    if (!this.payload.fromWorld) playMusic('lab');
    this.kit = new UiKit(this, () => this.session.textDelay());
    this.selected = 0;
    this.page = 0;
    this.cursor = 0;
    this.busy = false;
    this.moved = false;

    const bars = this.add.graphics();
    drawPattern(bars);
    drawHeader(bars, 13);
    bars.fillStyle(PALETTE.header, 1).fillRect(0, 148, VIEW_WIDTH, 12);
    addText(this, 4, 1, 'MODE DEBUG', { font: 'small', color: PALETTE.textLight });
    this.clock = addText(this, VIEW_WIDTH - 4, 1, '', { font: 'small', color: PALETTE.textLight }).setOrigin(1, 0);
    addText(this, 4, 149, 'Entrée : menu   Z : agir   ▲▼ : équipe   ◀▶ : page   X : retour', { font: 'small', color: PALETTE.textLight });

    this.partyLayer = this.add.container(0, 0);
    this.detailLayer = this.add.container(0, 0);
    this.refresh();
    this.ui.push(this);
  }

  protected override tick(_time: number, delta: number): void {
    this.state.player.playTimeMs += delta;
    this.clock.setText(`${this.state.party.length > 0 ? `Page ${this.page + 1}/${PAGES.length} · ` : ''}${formatPlayTime(this.state.player.playTimeMs)}`);
  }

  handleInput(controls: Controls): void {
    if (this.busy) return;
    if (controls.justPressed('start')) {
      void this.run(() => this.mainMenu());
      return;
    }
    if (controls.justPressed('b')) {
      void this.run(() => this.leave());
      return;
    }
    if (this.state.party.length === 0) {
      if (controls.justPressed('a')) void this.run(() => this.mainMenu());
      return;
    }
    if (controls.justPressed('up')) this.select(this.selected - 1);
    else if (controls.justPressed('down')) this.select(this.selected + 1);
    else if (controls.justPressed('left') || controls.justPressed('right')) {
      this.page = (this.page + (controls.justPressed('right') ? 1 : PAGES.length - 1)) % PAGES.length;
      this.refresh();
    } else if (controls.justPressed('a')) void this.run(() => this.creatureMenu());
  }

  /** Exécute une suite d'actions en bloquant l'écran, puis rafraîchit l'affichage. */
  private async run(task: () => Promise<void>): Promise<void> {
    if (this.busy) return;
    this.busy = true;
    try {
      await task();
    } finally {
      if (this.scene.isActive()) {
        this.kit.close();
        this.busy = false;
        this.refresh();
      }
    }
  }

  // --- Menus ------------------------------------------------------------------------------------

  private async mainMenu(): Promise<void> {
    const { debug } = this.session;
    for (;;) {
      this.refresh();
      const entries: Array<{ label: string; disabled?: boolean; run: () => Promise<void> | void; close?: boolean }> = [
        { label: 'Passer à un acte…', run: () => jumpToAct(this) },
        { label: 'Combat rapide…', run: () => quickBattle(this) },
        { label: 'Donner un Pokémon…', run: () => giveCreature(this) },
        { label: 'Donner un objet…', run: () => giveItem(this) },
        { label: 'Téléporter…', run: () => teleport(this) },
        { label: 'Badges…', run: () => editBadges(this) },
        { label: 'Drapeaux d’histoire…', run: () => editFlags(this) },
        { label: `Rencontres sauvages : ${onOff(debug.wildEncounters)}`, run: () => void (debug.wildEncounters = !debug.wildEncounters) },
        { label: `Combats gagnés d’office : ${onOff(debug.autoWin)}`, run: () => void (debug.autoWin = !debug.autoWin) },
        { label: 'Boutique…', run: () => openShop(this) },
        { label: 'Capacités de terrain', run: () => fieldMovesReport(this) },
        { label: 'Table des types', run: () => this.overlay(SCENES.typeChart, (onDone) => ({ onDone })) },
        { label: this.payload.onDone ? 'Retour à la carte' : 'Retour au titre', run: () => this.leave(), close: true },
      ];
      const choice = await this.kit.choose(entries, { x: 84, y: 0, width: 156, rows: 12, initial: this.cursor, title: `DEBUG · ${formatMoney(this.state.player.money)}`, closeOnStart: true });
      if (choice === null) return;
      this.cursor = choice;
      const entry = entries[choice]!;
      await entry.run();
      if (entry.close) return;
      this.kit.close();
    }
  }

  private async leave(): Promise<void> {
    const { onDone } = this.payload;
    if (onDone) {
      this.scene.stop();
      onDone(this.moved);
      return;
    }
    if (await this.kit.confirm('Retourner au titre ? Ce qui n’est pas sauvegardé sera perdu.')) this.scene.start(SCENES.title);
  }

  private async creatureMenu(): Promise<void> {
    const creature = this.state.party[this.selected];
    if (!creature) return;
    const name = displayName(creature);
    const ko = isFainted(creature);
    const choice = await this.kit.choose(
      [
        'Résumé',
        { label: 'Régler le niveau…', disabled: creature.level >= LEVEL_MAX || ko },
        'Régler l’Amitié…',
        'Soigner l’équipe',
        { label: 'Mettre K.O.', disabled: ko },
        { label: 'Reprendre l’objet tenu', disabled: creature.heldItem === null },
        'Relâcher',
      ],
      { x: 112, y: 14, width: 128, title: name },
    );
    switch (choice) {
      case 0: {
        const view = new SummaryView(this, this.ui, this.state.party, { initial: this.selected });
        await view.open();
        this.selected = view.selected;
        break;
      }
      case 1: {
        const level = await this.kit.pickNumber({ label: `Niveau ${ofName(name)}`, min: creature.level + 1, max: LEVEL_MAX, initial: creature.level + 1 });
        if (level !== null) await this.levelUp(creature, level);
        break;
      }
      case 2: {
        const value = await this.kit.pickNumber({ label: `Amitié (Éveil : ${AWAKENING_FRIENDSHIP})`, min: 0, max: FRIENDSHIP_MAX, initial: creature.friendship, step: 5 });
        if (value !== null) creature.friendship = value;
        break;
      }
      case 3:
        healParty(this.state);
        await this.kit.say('L’équipe est en pleine forme.');
        break;
      case 4:
        faint(creature);
        break;
      case 5: {
        const held = takeHeldItem(this.state.bag, creature);
        if (held) await this.kit.say(`${getItem(held).name} retourne dans le sac.`);
        break;
      }
      case 6:
        if (await this.kit.confirm(`Relâcher ${name} ? C’est définitif.`)) {
          this.state.party.splice(this.selected, 1);
          this.selected = Math.max(0, Math.min(this.selected, this.state.party.length - 1));
        }
        break;
      default:
        break;
    }
  }

  private async levelUp(creature: CreatureInstance, level: number): Promise<void> {
    const result = gainExperience(creature, expForLevel(getCreature(creature.species).growthRate, level) - creature.exp);
    this.refresh();
    await playProgressEvents(this, this.kit, creature, result.events, () => this.refresh());
    if (result.evolution) {
      const { to } = result.evolution;
      await this.overlay<EvolutionData>(SCENES.evolution, (onDone) => ({ uid: creature.uid, to, cancellable: true, onDone: () => onDone() }));
    }
  }

  // --- DebugHost ----------------------------------------------------------------------------------

  leader(): CreatureInstance {
    const chosen = this.state.party[this.selected];
    if (chosen && !isFainted(chosen) && this.selected !== 0) {
      swapParty(this.state, 0, this.selected);
      this.selected = 0;
    }
    return ableCreatures(this.state)[0]!;
  }

  overlay<T>(key: string, payload: (onDone: () => void) => T): Promise<void> {
    this.kit.close();
    return new Promise((resolve) => {
      this.scene.launch(
        key,
        payload(() => {
          this.refresh();
          resolve();
        }) as object,
      );
    });
  }

  tiledMap(id: string): unknown {
    return this.cache.tilemap.get(`map:${id}`);
  }

  // --- Affichage --------------------------------------------------------------------------------------

  private select(index: number): void {
    const count = this.state.party.length;
    if (count === 0) return;
    this.selected = (index + count) % count;
    this.refresh();
  }

  private refresh(): void {
    this.partyLayer.removeAll(true);
    this.detailLayer.removeAll(true);
    this.drawParty();
    this.selected = Math.min(this.selected, Math.max(0, this.state.party.length - 1));
    const creature = this.state.party[this.selected];
    if (creature) {
      PAGES[this.page]!(this, this.detailLayer, creature);
      return;
    }
    const g = this.add.graphics();
    drawFrame(g, 100, 13, 140, 135);
    this.detailLayer.add([g, addText(this, 108, 60, 'Équipe vide.\nEntrée : donner un Pokémon\nou passer à un acte.', { font: 'small', lineSpacing: 3 })]);
  }

  private drawParty(): void {
    const g = this.add.graphics();
    drawFrame(g, 0, 13, 100, 135);
    this.partyLayer.add(g);
    this.state.party.forEach((creature, i) => {
      const y = 15 + i * 22;
      if (i === this.selected) {
        g.fillStyle(PALETTE.highlight, 1);
        g.fillRect(3, y, 94, 21);
      }
      const ko = isFainted(creature);
      const sprite = this.add.image(13, y + 10, ensureCreatureTexture(this, creature.species)).setScale(spriteScale(0.5));
      const name = addText(this, 25, y + 1, displayName(creature), { font: 'small', color: ko ? PALETTE.hpLow : PALETTE.text });
      const level = addText(this, 96, y + 1, ko ? 'K.O.' : `N.${creature.level}`, { font: 'small' }).setOrigin(1, 0);
      drawHpBar(g, 25, y + 13, 50, creature.hp, computeStats(creature).hp);
      if (creature.heldItem) {
        // Objet tenu (Gemme d'Éveil) : petit losange sous le sprite.
        this.partyLayer.add(addSprite(this, 4, y + 13, 'gem'));
      }
      const hp = addText(this, 96, y + 11, `${creature.hp}`, { font: 'small', color: PALETTE.textMuted }).setOrigin(1, 0);
      this.partyLayer.add([sprite, name, level, hp]);
    });
    if (this.state.party.length === 0) this.partyLayer.add(addText(this, 10, 70, 'Équipe vide', { color: PALETTE.textMuted }));
  }
}
