/**
 * Écran de combat, lancé par-dessus l'écran courant.
 * Il pilote le moteur pur (src/core/battle) : menus Attaque / Sac / Équipe / Fuite, bouton ÉVEIL,
 * lecture des événements (messages, barres de PV, animations), remplacement après K.O.,
 * puis conséquences sur la partie (argent, capture, Codex) et évolutions après le combat.
 */
import Phaser from 'phaser';
import { PALETTE, SCENES, VIEW_WIDTH } from '../config';
import { getCreature, getMove } from '../data';
import type { BagPocket, ItemData, MajorStatus } from '../data/schema';
import { BattleEngine } from '../core/battle/engine';
import type { BattleEvent, BattlerView } from '../core/battle/events';
import { itemTarget } from '../core/battle/items';
import type { BattleAction, BattleRequest, BattleResult, SideId } from '../core/battle/types';
import { findLevelEvolution } from '../core/creature/evolution';
import { displayName, isFainted, type CreatureInstance } from '../core/creature/instance';
import { NOT_NOW, NO_EFFECT } from '../core/inventory/field-use';
import { needsMoveChoice } from '../core/inventory/item-effects';
import { formatMoney } from '../core/money';
import { applyBattleResult } from '../state/battle-outcome';
import { currentSession, type GameSession } from '../state/session';
import type { Controls } from '../systems/input';
import { battleMusic } from '../systems/audio/battle-music';
import { cryOf, currentMusic, playMusic, sfx } from '../systems/audio/player';
import { ensureAwakenedTexture, ensureCreatureTexture } from '../systems/creature-sprites';
import { PORTRAIT_FRAME, addPortrait, portraitOfTrainer } from '../systems/portraits';
import { lookImage } from '../systems/world-sprites';
import { WeatherLayer } from '../ui/ambience/weather';
import { amplifierShatter, awaken } from '../ui/battle/awakening';
import { Backdrop, FIELD_HEIGHT, HORIZON_Y } from '../ui/battle/backdrop';
import { captureWith, sendOut } from '../ui/battle/ball';
import { CREATURE_SPOTS, FieldCreature } from '../ui/battle/creature';
import { aimsAtFoe, drains, impactFx, statusFx } from '../ui/battle/fx/pick';
import { drawCast, drawHeal, drawStat, drawStatus } from '../ui/battle/fx/reactions';
import { DRAIN, type FxScene } from '../ui/battle/fx/styles';
import { animate, setAnimationRate, shakeScreen, tween, wait } from '../ui/battle/timing';
import { WeatherBadge } from '../ui/battle/weather-badge';
import { SideHud } from '../ui/battle/hud';
import { BagView } from '../ui/bag/bag-view';
import { chooseMoveFor } from '../ui/bag/move-picker';
import { ActionGrid, MoveGrid } from '../ui/battle/menus';
import { UiKit } from '../ui/kit';
import { PartyPanel } from '../ui/party-panel';
import { SummaryView } from '../ui/screens/summary-view';
import { playProgressEvents } from '../ui/progress';
import type { Widget } from '../ui/widget';
import { BaseScene } from './base-scene';
import type { EvolutionData } from './EvolutionScene';
import { openBattleCurtain, type TransitionKind } from './overworld/battle-transition';
import { ofName } from '../core/french';

export interface BattleSceneData {
  request: BattleRequest;
  /** Lieu de rencontre (pour les créatures capturées). */
  place?: string;
  /** Décor (biome de la carte ; la prairie par défaut). */
  biome?: string;
  /** Allure de l'adversaire sur la carte, montrée s'il n'a pas de portrait. */
  foeLook?: string;
  /** Combat en surf : l'eau remplace le sol. */
  water?: boolean;
  /** Motif du rideau qui s'ouvre (celui qui vient de se fermer sur la carte). */
  transition?: TransitionKind;
  /** Musique à reprendre ensuite (par défaut, celle qui jouait à l'ouverture). */
  resumeMusic?: string;
  onDone: (result: BattleResult) => void;
}

/** Couleur de la silhouette d'une créature sauvage, avant qu'elle ne se montre. */
const SILHOUETTE = 0x2e2a46;
/** Météo : devant les créatures, derrière les fenêtres. */
const WEATHER_DEPTH = 400;

/** Pause après un message de combat (A ou B pour passer). */
const MESSAGE_PAUSE_MS = { slow: 1100, normal: 750, fast: 380 } as const;

export class BattleScene extends BaseScene {
  private payload!: BattleSceneData;
  private session!: GameSession;
  private engine!: BattleEngine;
  private kit!: UiKit;
  private field!: Record<SideId, FieldCreature>;
  private backdrop!: Backdrop;
  private huds!: Record<SideId, SideHud>;
  private views: Record<SideId, BattlerView | null> = { player: null, foe: null };
  private weather!: WeatherLayer;
  private weatherBadge!: WeatherBadge;
  /** Fin du glissement d'ouverture du décor. */
  private entered: Promise<void> = Promise.resolve();
  /** Coups déjà portés par l'attaque en cours : les suivants sont plus brefs. */
  private hits = 0;
  private actionGrid!: ActionGrid;
  private moveGrid!: MoveGrid;
  private awakenArmed = false;
  /** Poche du sac ouverte en dernier pendant ce combat. */
  private bagPocket: BagPocket = 'items';
  /** Musique à reprendre après le combat. */
  private previousMusic: string | null = null;
  /** Dresseur adverse à l'écran, jusqu'à l'envoi de sa première créature. */
  private trainerCard: Phaser.GameObjects.Container | null = null;

  constructor() {
    super(SCENES.battle);
  }

  create(data: BattleSceneData): void {
    this.payload = data;
    this.setupView(PALETTE.dark);
    this.session = currentSession();
    this.kit = new UiKit(this, () => this.session.textDelay());
    this.views = { player: null, foe: null };
    this.trainerCard = null;
    this.awakenArmed = false;
    this.bagPocket = 'items';
    this.previousMusic = data.resumeMusic ?? currentMusic();
    playMusic(battleMusic(data.request));
    setAnimationRate(this, this.session.animationRate());
    this.backdrop = new Backdrop(this, data.biome ?? 'prairie', { water: data.water });
    this.field = {
      foe: new FieldCreature(this, 'foe', ensureCreatureTexture(this, 1)),
      player: new FieldCreature(this, 'player', ensureCreatureTexture(this, 1, true)),
    };
    this.huds = {
      foe: new SideHud(this, { x: 4, y: 4, width: 112, detailed: false }),
      player: new SideHud(this, { x: 124, y: 74, width: 112, detailed: true }),
    };
    this.weather = new WeatherLayer(this, { width: VIEW_WIDTH, height: FIELD_HEIGHT, horizon: HORIZON_Y }, WEATHER_DEPTH);
    this.weatherBadge = new WeatherBadge(this, 4, 34);
    this.actionGrid = new ActionGrid(this, this.ui);
    this.moveGrid = new MoveGrid(this, this.ui);
    this.engine = new BattleEngine(data.request, this.session.rng);
    void openBattleCurtain(this, data.transition ?? 'slats');
    // Une créature sauvage arrive avec son socle, en silhouette.
    this.entered = this.backdrop.enter(() => this.field.foe.sprite.setX(CREATURE_SPOTS.foe.x + this.backdrop.shift('foe')));
    void this.runBattle();
  }

  protected override tick(_time: number, delta: number): void {
    this.backdrop.update(delta);
    this.weather.update(delta);
    this.field.foe.update();
    this.field.player.update();
  }

  /** L'adversaire se présente sur son socle : portrait des personnages importants, sinon son allure de la carte. */
  private async showTrainer(): Promise<void> {
    const trainer = this.payload.request.trainer;
    if (!trainer) return;
    const portrait = portraitOfTrainer(trainer);
    const look = this.payload.foeLook;
    if (!portrait && !look) return;
    const { x, ground } = CREATURE_SPOTS.foe;
    await wait(this, 260);
    const card = portrait ? addPortrait(this, portrait, 0, 14) : this.addWalker(look ?? 'man', ground);
    const rest = portrait ? x - PORTRAIT_FRAME / 2 : x;
    card.setDepth(310).setX(VIEW_WIDTH + 30);
    this.trainerCard = card;
    await tween(this, { targets: card, x: rest, duration: 420, ease: 'Quad.easeOut' });
    await this.entered;
  }

  /** Personnage de la carte agrandi deux fois, avec son ombre. */
  private addWalker(look: string, ground: number): Phaser.GameObjects.Container {
    const image = lookImage(this, look, 'down');
    const shadow = this.add.graphics().fillStyle(PALETTE.dark, 0.32);
    for (const [j, w] of [9, 13, 15, 13, 9].entries()) shadow.fillRect(-w, j - 2, w * 2, 1);
    const body = this.add.image(0, 0, image.key, image.frame).setOrigin(0.5, 1).setScale(2);
    return this.add.container(0, ground, [shadow, body]);
  }

  private async hideTrainer(): Promise<void> {
    const card = this.trainerCard;
    if (!card) return;
    this.trainerCard = null;
    await tween(this, { targets: card, x: VIEW_WIDTH + 30, duration: 260, ease: 'Quad.easeIn' });
    card.destroy();
  }

  // --- Boucle du combat -------------------------------------------------------------

  private async runBattle(): Promise<void> {
    await this.showTrainer();
    await this.play(this.engine.start());
    while (this.engine.pending.kind !== 'over') {
      if (this.engine.pending.kind === 'replace') {
        const index = await this.chooseReplacement();
        await this.play(this.engine.submitReplacement(index));
        continue;
      }
      const action = await this.chooseAction();
      this.awakenArmed = false;
      await this.play(this.engine.submitAction(action));
    }
    await this.finish(this.engine.pending.result);
  }

  private async chooseAction(): Promise<BattleAction> {
    const forced = this.engine.playerForcedAction();
    if (forced) return forced;
    const active = this.engine.active('player');
    for (;;) {
      this.kit.close();
      const choice = await this.actionGrid.choose(`Que doit faire ${displayName(active.creature)} ?`);
      if (choice === 0) {
        if (this.engine.playerMustStruggle()) {
          await this.info(`${displayName(active.creature)} n'a plus d'attaque utilisable !`);
          return { kind: 'forced', moveId: 'desperate_struggle' };
        }
        const move = await this.chooseMove();
        if (move) return move;
      } else if (choice === 1) {
        const item = await this.chooseItem();
        if (item) return item;
      } else if (choice === 2) {
        const sw = await this.chooseSwitch();
        if (sw) return sw;
      } else {
        const block = this.engine.fleeBlock();
        if (!block) {
          sfx('flee');
          return { kind: 'flee' };
        }
        await this.kit.say(block);
      }
    }
  }

  private async chooseMove(): Promise<BattleAction | null> {
    let focusButton = false;
    for (;;) {
      const option = this.engine.playerAwakenOption();
      const choice = await this.moveGrid.choose(this.engine.moveOptions(), option.visible ? this.awakenArmed : null, focusButton);
      focusButton = false;
      if (!choice) return null;
      if (choice.kind === 'awaken') {
        focusButton = true;
        if (!this.awakenArmed && !option.ready) {
          await this.kit.say(this.engine.playerAwakenRefusal());
          continue;
        }
        this.awakenArmed = !this.awakenArmed;
        continue;
      }
      const move = this.engine.moveOptions()[choice.index];
      if (!move) continue;
      if (move.disabled) {
        await this.kit.say(`${displayName(this.engine.active('player').creature)} ne peut pas utiliser cette attaque : elle est bloquée !`);
        continue;
      }
      if (move.pp <= 0) {
        await this.kit.say("Il n'y a plus de PP pour cette attaque !");
        continue;
      }
      return { kind: 'move', index: choice.index, awaken: this.awakenArmed && option.visible };
    }
  }

  /**
   * Sac de combat : poches Objets (soins et objets de combat) et Sphères.
   * Sphère : sur l'adversaire ; objet de combat : sur la créature active ; soin : sur une créature
   * de l'équipe (et sur une attaque pour une Huile).
   */
  private async chooseItem(): Promise<BattleAction | null> {
    const bag = this.payload.request.bag;
    this.kit.close();
    const view = new BagView(this, this.ui, { bag, mode: 'battle', pocket: this.bagPocket });
    try {
      for (;;) {
        const choice = await view.choose();
        if (!choice) return null;
        this.bagPocket = choice.pocket;
        const action = await this.itemAction(choice.item);
        this.kit.close();
        if (action) return action;
        view.refresh();
      }
    } finally {
      view.destroy();
    }
  }

  /** Cible de l'objet choisi ; null : retour au sac. */
  private async itemAction(item: ItemData): Promise<BattleAction | null> {
    const itemId = item.id;
    const active = this.engine.active('player').creature;
    switch (itemTarget(item)) {
      case 'foe': {
        const block = this.engine.ballBlock(itemId);
        if (block) {
          await this.kit.say(block);
          return null;
        }
        return { kind: 'item', itemId, targetUid: this.engine.active('foe').creature.uid };
      }
      case 'active':
        if (!this.engine.canUseBattleItem(itemId)) {
          await this.kit.say(NO_EFFECT);
          return null;
        }
        return { kind: 'item', itemId, targetUid: active.uid };
      case 'party': {
        const party = this.payload.request.party;
        for (;;) {
          const panel = new PartyPanel(this, this.ui, party, `${item.name} : sur quelle créature ?`, true, party.indexOf(active));
          const target = await panel.choose();
          panel.destroy();
          if (target === null) return null;
          const creature = party[target];
          if (!creature) return null;
          if (!this.engine.canUseItemOn(itemId, creature)) {
            await this.kit.say(NO_EFFECT);
            continue;
          }
          let moveIndex: number | undefined;
          if (needsMoveChoice(itemId)) {
            const chosen = await chooseMoveFor(this, creature, itemId, 'Quelle attaque ?');
            if (chosen === null) continue;
            moveIndex = chosen;
          }
          return { kind: 'item', itemId, targetUid: creature.uid, moveIndex };
        }
      }
      case 'none':
        await this.kit.say(NOT_NOW);
        return null;
    }
  }

  private async chooseSwitch(): Promise<BattleAction | null> {
    const party = this.payload.request.party;
    const activeIndex = this.engine.side('player').activeIndex;
    for (;;) {
      const index = await this.pickMember('Quelle créature envoyer ?', true, activeIndex);
      if (index === null) return null;
      const creature = party[index];
      if (!creature) continue;
      if (index === activeIndex) {
        await this.kit.say(`${displayName(creature)} est déjà au combat !`);
        continue;
      }
      if (isFainted(creature)) {
        await this.kit.say(`${displayName(creature)} est K.O. et ne peut pas se battre !`);
        continue;
      }
      const block = this.engine.switchBlock();
      if (block) {
        await this.kit.say(block);
        return null;
      }
      return { kind: 'switch', partyIndex: index };
    }
  }

  /** Choix dans l'équipe : A sur un Pokémon propose de l'envoyer ou de lire son résumé. */
  private async pickMember(title: string, cancelable: boolean, initial: number): Promise<number | null> {
    const party = this.payload.request.party;
    let cursor = initial;
    for (;;) {
      const panel = new PartyPanel(this, this.ui, party, title, cancelable, cursor);
      try {
        const index = await panel.choose();
        if (index === null) return null;
        cursor = index;
        const action = await this.kit.choose(['Envoyer', 'Résumé', 'Retour'], { x: 170, y: 114, width: 70, depth: 970 });
        if (action === 0) return index;
        if (action === 1) {
          panel.setVisible(false);
          const view = new SummaryView(this, this.ui, party, { initial: index, readOnly: true });
          await view.open();
          cursor = view.selected;
        }
      } finally {
        panel.destroy();
      }
    }
  }

  private async chooseReplacement(): Promise<number> {
    const party = this.payload.request.party;
    for (;;) {
      const index = (await this.pickMember('Qui envoyer au combat ?', false, this.engine.side('player').activeIndex)) ?? 0;
      const creature = party[index];
      if (creature && !isFainted(creature)) return index;
      if (creature) await this.kit.say(`${displayName(creature)} est K.O. et ne peut pas se battre !`);
    }
  }

  // --- Lecture des événements ----------------------------------------------------------

  private async play(events: readonly BattleEvent[]): Promise<void> {
    for (const [i, event] of events.entries()) await this.playEvent(event, events[i - 1]);
  }

  /** `before` : événement précédent (le statut infligé précède son animation). */
  private async playEvent(e: BattleEvent, before?: BattleEvent): Promise<void> {
    switch (e.kind) {
      case 'message':
        await this.info(e.text);
        return;
      case 'send':
        await this.showSend(e.view);
        return;
      case 'withdraw': {
        await this.field[e.side].withdraw();
        this.huds[e.side].setVisible(false);
        return;
      }
      case 'hp':
        await this.huds[e.side].animateHp(e.hp, e.maxHp);
        return;
      case 'status':
        this.huds[e.side].setStatus(e.status);
        return;
      case 'faint':
        // Dernière créature adverse à terre : le combat est gagné.
        if (e.side === 'foe' && this.engine.pending.kind === 'over' && this.engine.pending.result.outcome === 'win') playMusic('victory');
        await this.field[e.side].faint();
        this.huds[e.side].setVisible(false);
        return;
      case 'anim':
        await this.playAnim(e, before?.kind === 'status' && before.side === e.side ? before.status : null);
        return;
      case 'awaken': {
        const creature = this.field[e.view.side];
        await awaken(this, creature, e.forced, () => this.setSprite(e.view));
        this.huds[e.view.side].setView(e.view);
        cryOf(e.view.species);
        await creature.hop();
        return;
      }
      case 'revert':
        this.setSprite(e.view);
        return;
      case 'transform':
        await this.playTransform(e.view);
        return;
      case 'weather':
        this.weather.set(e.weather);
        this.weatherBadge.set(e.weather);
        if (e.weather) await wait(this, 300);
        return;
      case 'capture':
        await captureWith(this, this.field.foe, e.shakes, e.caught, () => playMusic('victory'));
        return;
      case 'exp':
        await this.playExp(e);
        return;
      case 'amplifierBreak':
        await this.playRelief(e.view);
        return;
    }
  }

  /** Attaque de `side` vue de l'écran : du lanceur vers la cible (ou sur lui-même). */
  private aim(side: SideId, onSelf = false): FxScene {
    const other: SideId = side === 'player' ? 'foe' : 'player';
    return { from: this.field[side].center, to: this.field[onSelf ? side : other].center, dir: side === 'player' ? 1 : -1 };
  }

  private async playAnim(e: Extract<BattleEvent, { kind: 'anim' }>, status: MajorStatus | null): Promise<void> {
    const creature = this.field[e.side];
    if (e.anim === 'attack') this.hits = 0;
    if (!creature.sprite.visible) return;
    const at = creature.center;
    switch (e.anim) {
      case 'attack':
        await this.playAttack(e.side, e.move);
        return;
      case 'hit':
        await this.playHit(e.side, e);
        return;
      case 'statUp':
      case 'statDown': {
        const up = e.anim === 'statUp';
        sfx(e.anim);
        await creature.fx.draw(560, (p, t) => drawStat(p, t, at, up));
        return;
      }
      case 'status':
        sfx('status');
        await creature.fx.draw(720, (p, t) => drawStatus(p, t, at, status));
        return;
      case 'heal':
        sfx('recover');
        await creature.fx.draw(720, (p, t) => drawHeal(p, t, at));
        return;
    }
  }

  /** Le lanceur : élan (physique), lumière qui afflue (à distance) ou effet complet (statut). */
  private async playAttack(side: SideId, moveId: string | undefined): Promise<void> {
    const user = this.field[side];
    const move = moveId ? getMove(moveId) : null;
    if (move?.category === 'status') {
      await user.fx.play(statusFx(move.id), this.aim(side, !aimsAtFoe(move)));
      return;
    }
    if (move?.category === 'special') {
      await Promise.all([user.brace(360), user.fx.draw(360, (p, t) => drawCast(p, t, user.center, move.type))]);
      return;
    }
    await user.lunge();
  }

  /** La cible : effet du type, puis elle encaisse au moment du contact. */
  private async playHit(side: SideId, e: Extract<BattleEvent, { kind: 'anim' }>): Promise<void> {
    const target = this.field[side];
    const other: SideId = side === 'player' ? 'foe' : 'player';
    const script = impactFx(e.move, e.type);
    // Sans attaque (confusion), la créature se frappe elle-même.
    const where = this.aim(e.move ? other : side, !e.move);
    this.hits += 1;
    let recoil: Promise<void> = Promise.resolve();
    await target.fx.play(
      script,
      where,
      () => {
        if (script.shake) void shakeScreen(this, script.shake);
        recoil = target.struck();
      },
      this.hits > 1 ? 1.8 : 1,
    );
    await recoil;
    if (drains(e.move)) await target.fx.play(DRAIN, where);
  }

  /** Reflet Vivant : la créature se dissout en lumière et en ressort changée. */
  private async playTransform(view: BattlerView): Promise<void> {
    const creature = this.field[view.side];
    creature.sprite.setTintFill(0xfcfcf4);
    await animate(this, 260, (t) => creature.sprite.setX(creature.spot.x + (t < 1 ? Math.round(Math.sin(t * 40) * 3) : 0)));
    this.setSprite(view);
    await creature.settle();
  }

  private setSprite(view: BattlerView): void {
    const key = view.awakening
      ? ensureAwakenedTexture(this, view.awakening, view.forced, view.side === 'player')
      : ensureCreatureTexture(this, view.species, view.side === 'player');
    this.field[view.side].sprite.setTexture(key);
    this.views[view.side] = view;
  }

  private async showSend(view: BattlerView): Promise<void> {
    if (view.side === 'foe') await this.hideTrainer();
    this.setSprite(view);
    const creature = this.field[view.side];
    if (view.side === 'foe' && !this.payload.request.trainer) {
      // Sauvage : elle était déjà là, dans l'ombre.
      creature.sprite.setVisible(true).setTintFill(SILHOUETTE);
      await this.entered;
      creature.reset();
      cryOf(view.species);
      await creature.hop();
    } else {
      await this.entered;
      await sendOut(this, creature);
      cryOf(view.species);
    }
    this.huds[view.side].setView(view);
  }

  private async playExp(e: Extract<BattleEvent, { kind: 'exp' }>): Promise<void> {
    const creature = this.session.state.party.find((c) => c.uid === e.uid);
    if (!creature) return;
    const levels = e.progress.filter((p) => p.kind === 'levelUp').length;
    if (e.view) await this.huds.player.animateExp(e.view.expFraction, levels);
    if (e.progress.length === 0) return;
    await playProgressEvents(this, this.kit, creature, e.progress, () => {
      if (e.view) this.huds.player.setView(e.view);
    });
  }

  private async playRelief(view: BattlerView): Promise<void> {
    const creature = this.field[view.side];
    this.setSprite(view);
    creature.reset();
    creature.sprite.setAlpha(0).setVisible(true);
    await tween(this, { targets: creature.sprite, alpha: 1, duration: 300 });
    await amplifierShatter(this, creature);
    await creature.hop();
  }

  /** Message de combat : il défile, puis passe seul après une courte pause (A ou B pour accélérer). */
  private async info(text: string): Promise<void> {
    await this.kit.msg.show(text, { waitForInput: false });
    await this.pause(MESSAGE_PAUSE_MS[this.session.state.options.textSpeed]);
  }

  private pause(ms: number): Promise<void> {
    return new Promise((resolve) => {
      let done = false;
      const finish = () => {
        if (done) return;
        done = true;
        timer.remove();
        this.ui.remove(widget);
        resolve();
      };
      const widget: Widget = {
        handleInput: (controls: Controls) => {
          if (controls.justPressed('a') || controls.justPressed('b')) finish();
        },
      };
      const timer = this.time.delayedCall(ms, finish);
      this.ui.push(widget);
    });
  }

  // --- Fin du combat ------------------------------------------------------------------

  private async finish(result: BattleResult): Promise<void> {
    const state = this.session.state;
    const caughtSpecies = result.caught?.species ?? null;
    const newEntry = caughtSpecies !== null && !state.codex.caught.includes(caughtSpecies);
    const summary = applyBattleResult(state, result, this.engine.rules, this.payload.place ?? '');

    if (result.outcome === 'lose' && summary.returnTo !== null) {
      if (summary.moneyLost > 0) await this.kit.say(`Vous perdez ${formatMoney(summary.moneyLost)}…`);
      await this.kit.say(
        summary.returnTo === 'refuge'
          ? 'Vous vous réfugiez au refuge du Mont Zénith pour soigner votre équipe…'
          : 'Vous vous précipitez au Centre de Soins le plus proche…',
      );
    }
    if (result.caught) {
      const name = displayName(result.caught);
      if (newEntry) await this.kit.say(`Les données ${ofName(getCreature(result.caught.species).name.fr)} sont ajoutées au Codex !`);
      if (summary.caughtTo?.to === 'pc') await this.kit.say(`L'équipe est complète : ${name} est envoyé au PC.`);
      if (summary.caughtTo?.to === 'none') await this.kit.say(`L'équipe et le PC sont pleins : ${name} retourne à la nature.`);
    }
    if (result.outcome !== 'lose') {
      for (const uid of result.levelledUp) {
        const creature = state.party.find((c) => c.uid === uid);
        if (!creature || isFainted(creature)) continue;
        const evolution = findLevelEvolution(creature);
        if (evolution) await this.evolve(creature, evolution.to);
      }
    }
    this.kit.close();
    this.cameras.main.fadeOut(300, 0, 0, 0);
    await wait(this, 320);
    if (this.previousMusic) playMusic(this.previousMusic);
    const done = this.payload.onDone;
    this.scene.stop();
    done(result);
  }

  private evolve(creature: CreatureInstance, to: number): Promise<boolean> {
    this.kit.close();
    return new Promise((resolve) => {
      const payload: EvolutionData = { uid: creature.uid, to, cancellable: true, onDone: resolve };
      this.scene.launch(SCENES.evolution, payload);
    });
  }
}
