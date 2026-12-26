/**
 * Moteur de combat : déroulement des tours.
 *
 * Tour : l'IA choisit, l'ordre est calculé (fuite, changements et objets d'abord, puis priorité,
 * puis Vitesse avec paralysie et stages, égalité tirée au sort), puis les Éveils ont lieu
 * (après le calcul de l'ordre : la nouvelle Vitesse compte au tour suivant), puis les actions,
 * puis la fin de tour, puis les remplacements après K.O.
 *
 * Usage : `start()`, puis `submitAction()` à chaque tour, `submitReplacement()` quand `pending`
 * vaut « replace », jusqu'à `pending.kind === 'over'`. Chaque appel retourne les événements à jouer.
 */
import { getCreature, getItem, getMove } from '../../data';
import { rewardDefeat } from '../creature/progression';
import { displayName, isFainted, type CreatureInstance } from '../creature/instance';
import { formatMoney } from '../money';
import { applyFriendship } from '../stats/friendship';
import type { Rng } from '../rng';
import { chooseFoeAction, chooseFoeReplacement } from './ai';
import {
  awaken,
  awakeningForAmplifier,
  awakenOption,
  notReadyMessage,
  revert,
  type AwakenOption,
} from './awakening';
import { battlerMaxHp, defenderAbility, effectiveSpeed } from './battler';
import { attemptCapture, escapeMessage } from './capture';
import { BattleCore } from './core';
import { endOfTurn } from './end-of-turn';
import type { BattleEvent } from './events';
import { attemptFlee } from './flee';
import { consumeItem } from '../inventory/bag';
import { applyItemToCreature } from '../inventory/item-effects';
import { battleItemHasEffect, itemHasEffect, itemTarget } from './items';
import { canAct } from './moves/checks';
import { STRUGGLE_ID, executeMove, forcedMoveId, usableSlots } from './moves/execute';
import type { BattleAction, BattleRequest, BattleResult, Battler, Pending, SideId } from './types';
import { WEATHER_CONTINUE } from './weather';
import { ofName } from '../french';

interface PlannedAction {
  side: SideId;
  battler: Battler;
  action: BattleAction;
  bracket: number;
  priority: number;
  speed: number;
  tiebreak: number;
}

export interface MoveOption {
  index: number;
  moveId: string;
  pp: number;
  maxPp: number;
  usable: boolean;
  disabled: boolean;
}

export class BattleEngine extends BattleCore {
  private pendingState: Pending = { kind: 'action' };
  /** Enveloppes dont le K.O. a déjà été traité (une nouvelle enveloppe est créée à chaque entrée). */
  private handledFaints = new WeakSet<Battler>();
  private prizeMoney = 0;

  constructor(request: BattleRequest, rng: Rng) {
    super(request, rng);
  }

  get pending(): Pending {
    return this.pendingState;
  }

  // --- Début du combat ----------------------------------------------------------------

  start(): BattleEvent[] {
    const foe = this.active('foe');
    const player = this.active('player');
    this.seen.add(foe.creature.species);
    this.participants.add(player.creature.uid);
    this.allParticipants.add(player.creature.uid);
    if (this.isWild) {
      this.emit({ kind: 'send', view: this.view(foe) });
      this.say(`Un ${displayName(foe.creature)} sauvage apparaît !`);
    } else {
      this.say(`${this.trainerLabel()} vous défie !`);
      this.say(`${this.trainerLabel()} envoie ${displayName(foe.creature)} !`);
      this.emit({ kind: 'send', view: this.view(foe) });
    }
    this.say(`En avant, ${displayName(player.creature)} !`);
    this.emit({ kind: 'send', view: this.view(player) });
    if (this.zoneWeather) {
      this.weather = { type: this.zoneWeather, turns: null, source: 'zone' };
      this.emit({ kind: 'weather', weather: this.zoneWeather });
      this.say(WEATHER_CONTINUE[this.zoneWeather]);
    }
    return this.flush();
  }

  // --- Informations pour l'interface ----------------------------------------------------

  /** Attaques de la créature du joueur, avec leur disponibilité. */
  moveOptions(): MoveOption[] {
    const b = this.active('player');
    const usable = new Set(usableSlots(b));
    return b.moves.map((slot, index) => ({
      index,
      moveId: slot.id,
      pp: slot.pp,
      maxPp: Math.max(slot.pp, getMove(slot.id).pp + Math.floor((getMove(slot.id).pp * slot.ppUps) / 5)),
      usable: usable.has(index),
      disabled: b.volatile.disabled?.moveId === slot.id,
    }));
  }

  /** Action imposée au joueur (préparation, déchaînement, recharge, Lutte Désespérée), sinon null. */
  playerForcedAction(): BattleAction | null {
    const b = this.active('player');
    const forced = forcedMoveId(b);
    if (forced) return { kind: 'forced', moveId: forced };
    return null;
  }

  /** Vrai si plus aucune attaque n'est utilisable : seule Lutte Désespérée reste. */
  playerMustStruggle(): boolean {
    return usableSlots(this.active('player')).length === 0;
  }

  playerAwakenOption(): AwakenOption {
    return awakenOption(this, this.active('player'));
  }

  playerAwakenRefusal(): string {
    return notReadyMessage(this.active('player'));
  }

  /** Raison qui empêche de rappeler la créature active (null : possible). */
  switchBlock(): string | null {
    const b = this.active('player');
    const foe = this.active('foe');
    if (b.volatile.trap) return `${this.name(b)} est pris au piège et ne peut pas être rappelé !`;
    if (!this.isFainted(foe) && defenderAbility(foe, b, 'trapFoe'))
      return `${this.name(b)} ne peut pas s'échapper de l'emprise ${ofName(this.name(foe))} !`;
    return null;
  }

  /** Raison qui empêche de fuir (null : on peut tenter). */
  fleeBlock(): string | null {
    if (!this.isWild) return 'Impossible ! On ne fuit pas un combat de dresseur !';
    if (!this.rules.canFlee) return 'Impossible de fuir ce combat !';
    return this.switchBlock() ? 'Impossible de fuir !' : null;
  }

  /** Raison qui empêche de lancer cette Sphère (null : possible). */
  ballBlock(itemId: string): string | null {
    if (!this.isWild || !this.rules.canCapture) return "On ne capture pas la créature d'un autre dresseur !";
    const effect = getItem(itemId).effect;
    if (effect?.kind === 'ball' && effect.guaranteed && !this.rules.allowMasterSphere)
      return 'La Sphère Maîtresse ne réagit pas ici…';
    return null;
  }

  /** Le soin peut-il être utilisé sur cette créature de l'équipe (et sur cette attaque, pour une Huile) ? */
  canUseItemOn(itemId: string, creature: CreatureInstance, moveIndex?: number): boolean {
    const active = this.active('player');
    const confused = active.creature === creature && active.volatile.confusion > 0;
    return itemHasEffect(itemId, creature, confused, moveIndex);
  }

  /** L'objet de combat (Attaque +…) aurait-il un effet sur la créature active du joueur ? */
  canUseBattleItem(itemId: string): boolean {
    return battleItemHasEffect(itemId, this.active('player'), this.side('player'));
  }

  // --- Tour ------------------------------------------------------------------------

  submitAction(action: BattleAction): BattleEvent[] {
    if (this.pendingState.kind !== 'action') throw new Error("Le moteur n'attend pas d'action.");
    this.runTurn(action);
    return this.flush();
  }

  submitReplacement(partyIndex: number): BattleEvent[] {
    if (this.pendingState.kind !== 'replace') throw new Error("Le moteur n'attend pas de remplacement.");
    const creature = this.side('player').party[partyIndex];
    if (!creature || isFainted(creature) || partyIndex === this.side('player').activeIndex)
      throw new Error('Remplacement invalide.');
    this.sendOut('player', partyIndex);
    this.pendingState = { kind: 'action' };
    return this.flush();
  }

  private plan(side: SideId, action: BattleAction): PlannedAction {
    const battler = this.active(side);
    let bracket = 0;
    let priority = 0;
    if (action.kind === 'flee') bracket = 3;
    else if (action.kind === 'switch' || action.kind === 'item') bracket = 2;
    else {
      const moveId = action.kind === 'forced' ? action.moveId : battler.moves[action.index]?.id ?? STRUGGLE_ID;
      priority = getMove(moveId).priority;
    }
    return { side, battler, action, bracket, priority, speed: effectiveSpeed(battler), tiebreak: this.rng.next() };
  }

  /** Ordre d'action : catégorie (fuite, changement/objet, attaque), priorité, Vitesse, hasard. */
  static compare(a: PlannedAction, b: PlannedAction): number {
    return b.bracket - a.bracket || b.priority - a.priority || b.speed - a.speed || a.tiebreak - b.tiebreak;
  }

  private runTurn(playerAction: BattleAction): void {
    this.turn += 1;
    const foeAction = chooseFoeAction(this);
    const order = [this.plan('player', playerAction), this.plan('foe', foeAction)].sort(BattleEngine.compare);

    // Éveils au début du tour (l'ordre est déjà fixé avec l'ancienne Vitesse).
    for (const planned of order) {
      if (planned.action.kind === 'move' && planned.action.awaken) this.tryAwaken(planned.battler);
    }

    for (const planned of order) {
      if (this.isOver) break;
      const b = this.active(planned.side);
      if (b !== planned.battler || this.isFainted(b)) continue;
      this.perform(b, planned.action);
      b.actedThisTurn = true;
      this.checkFaints();
    }

    if (!this.isOver) {
      endOfTurn(this);
      this.checkFaints();
    }
    if (!this.isOver) this.resolveReplacements();
    if (this.isOver) this.finish();
  }

  private tryAwaken(b: Battler): void {
    const side = this.side(b.side);
    if (side.awakeningUsed || b.awakening) return;
    if (b.side === 'foe' && side.hasAmplifier) {
      const form = awakeningForAmplifier(b.creature);
      if (form) awaken(this, b, form, true);
      return;
    }
    const option = awakenOption(this, b);
    if (!option.visible || !option.form) return;
    if (!option.ready) {
      this.say(notReadyMessage(b));
      return;
    }
    awaken(this, b, option.form, false);
  }

  private perform(b: Battler, action: BattleAction): void {
    switch (action.kind) {
      case 'move': {
        if (!canAct(this, b)) return;
        const slot = b.moves[action.index];
        if (!slot || slot.pp <= 0 || usableSlots(b).length === 0) {
          this.say(`${this.name(b)} n'a plus d'attaque utilisable !`);
          executeMove(this, b, { moveId: STRUGGLE_ID, slotIndex: null, forced: true });
          return;
        }
        executeMove(this, b, { moveId: slot.id, slotIndex: action.index, forced: false });
        return;
      }
      case 'forced':
        if (!canAct(this, b)) return;
        executeMove(this, b, { moveId: action.moveId, slotIndex: null, forced: true });
        return;
      case 'switch': {
        const name = this.name(b);
        this.say(b.side === 'player' ? `${name}, reviens !` : `${this.trainerLabel()} rappelle ${name} !`);
        this.emit({ kind: 'withdraw', side: b.side });
        this.sendOut(b.side, action.partyIndex);
        return;
      }
      case 'item':
        if (b.side === 'player') this.usePlayerItem(action.itemId, action.targetUid, action.moveIndex);
        else this.useFoeItem(action.itemId);
        return;
      case 'flee': {
        this.fleeAttempts += 1;
        const foe = this.active('foe');
        if (attemptFlee(effectiveSpeed(b), effectiveSpeed(foe), this.fleeAttempts, this.rng)) {
          this.say('Vous prenez la fuite !');
          this.end('flee');
        } else {
          this.say('Impossible de fuir !');
        }
        return;
      }
    }
  }

  private usePlayerItem(itemId: string, targetUid: number, moveIndex?: number): void {
    const item = getItem(itemId);
    const effect = item.effect;
    if (itemTarget(item) === 'active') {
      this.useBattleItem(itemId);
      return;
    }
    if (effect?.kind === 'ball') {
      const block = this.ballBlock(itemId);
      if (block) {
        this.say(block);
        return;
      }
      if (!consumeItem(this.bag, itemId)) return;
      const foe = this.active('foe');
      this.say(`Vous lancez une ${item.name} !`);
      const result = attemptCapture(
        {
          maxHp: battlerMaxHp(foe),
          hp: foe.creature.hp,
          catchRate: getCreature(foe.creature.species).catchRate,
          ballMultiplier: effect.catchMultiplier,
          status: foe.creature.status,
          guaranteed: effect.guaranteed,
        },
        this.rng,
      );
      this.emit({ kind: 'capture', itemId, shakes: result.shakes, caught: result.caught });
      if (result.caught) {
        this.say(`Et hop ! ${displayName(foe.creature)} est capturé !`);
        this.caught = foe.creature;
        this.end('caught');
      } else {
        this.say(escapeMessage(result.shakes, displayName(foe.creature)));
      }
      return;
    }
    const party = this.side('player').party;
    const creature = party.find((c) => c.uid === targetUid);
    if (!creature || !this.canUseItemOn(itemId, creature, moveIndex) || !consumeItem(this.bag, itemId)) {
      this.say("Ça n'aura aucun effet.");
      return;
    }
    this.say(`Vous utilisez ${item.name} sur ${displayName(creature)} !`);
    this.applyMedicine(itemId, creature, moveIndex);
  }

  /** Objet de combat sur la créature active du joueur. */
  private useBattleItem(itemId: string): void {
    const b = this.active('player');
    const effect = getItem(itemId).effect;
    if (!this.canUseBattleItem(itemId) || !consumeItem(this.bag, itemId)) {
      this.say("Ça n'aura aucun effet.");
      return;
    }
    this.say(`Vous utilisez ${getItem(itemId).name} !`);
    const name = this.name(b);
    switch (effect?.kind) {
      case 'battleStat':
        this.changeStages(b, { [effect.stat]: effect.stages }, false);
        return;
      case 'critBoost':
        b.volatile.focusEnergy = true;
        this.emit({ kind: 'anim', side: 'player', anim: 'statUp' });
        this.say(`${name} se concentre profondément !`);
        return;
      case 'guard':
        this.side('player').mist = effect.turns;
        this.emit({ kind: 'anim', side: 'player', anim: 'statUp' });
        this.say(`Un voile givré enveloppe l'équipe ${ofName(name)} !`);
        return;
      default:
        return;
    }
  }

  private useFoeItem(itemId: string): void {
    const count = this.foeItems.get(itemId) ?? 0;
    const b = this.active('foe');
    if (count <= 0) return;
    this.foeItems.set(itemId, count - 1);
    this.say(`${this.trainerLabel()} utilise ${getItem(itemId).name} !`);
    this.applyMedicine(itemId, b.creature);
  }

  /** Soin d'un objet (créature active ou sur le banc), avec ses événements et ses messages. */
  private applyMedicine(itemId: string, creature: CreatureInstance, moveIndex?: number): void {
    const sideId: SideId = this.side('player').party.includes(creature) ? 'player' : 'foe';
    const active = this.active(sideId);
    const isActive = active.creature === creature;
    const name = isActive ? this.name(active) : displayName(creature);
    const outcome = applyItemToCreature(itemId, creature, name, {
      confused: isActive && active.volatile.confusion > 0,
      moveIndex,
    });
    if (isActive) {
      if (outcome.hpGained > 0) {
        this.emit({ kind: 'hp', side: sideId, hp: creature.hp, maxHp: battlerMaxHp(active) });
      }
      this.emit({ kind: 'anim', side: sideId, anim: 'heal' });
      if (outcome.curedStatus) {
        this.setStatusView(active);
        active.volatile.toxicCounter = 0;
      }
      if (outcome.curedConfusion) active.volatile.confusion = 0;
    }
    for (const message of outcome.messages) this.say(message);
  }

  // --- K.O. et remplacements -------------------------------------------------------------

  private checkFaints(): void {
    for (const id of ['foe', 'player'] as SideId[]) {
      const b = this.active(id);
      if (!this.isFainted(b) || this.handledFaints.has(b)) continue;
      this.handledFaints.add(b);
      this.emit({ kind: 'faint', side: id });
      this.say(`${this.name(b)} est K.O. !`);
      revert(this, b);
      b.creature.hp = 0;
      b.creature.status = null;
      b.creature.sleepTurns = 0;
      if (id === 'player') {
        b.creature.friendship = applyFriendship(b.creature.friendship, 'faint');
      } else {
        this.awardExp(b.creature);
      }
    }
    if (this.ableIndices('player').length === 0) {
      this.say("Vous n'avez plus de créature en état de se battre !");
      this.end('lose');
    }
  }

  private awardExp(foe: CreatureInstance): void {
    if (this.rules.exhibition) return;
    const party = this.side('player').party;
    const participants = party.filter((c) => this.participants.has(c.uid) && !isFainted(c));
    if (participants.length === 0) return;
    const rewards = rewardDefeat(participants, { species: foe.species, level: foe.level }, !this.isWild);
    const active = this.active('player');
    for (const reward of rewards) {
      const creature = party.find((c) => c.uid === reward.uid);
      if (!creature) continue;
      if (reward.exp.gained > 0) {
        this.say(`${displayName(creature)} gagne ${reward.exp.gained} points d'expérience !`);
      }
      if (reward.exp.levelsGained > 0) this.levelledUp.add(creature.uid);
      this.emit({
        kind: 'exp',
        uid: creature.uid,
        amount: reward.exp.gained,
        progress: reward.exp.events,
        view: active.creature === creature ? this.view(active) : null,
      });
    }
  }

  private resolveReplacements(): void {
    const foe = this.active('foe');
    const player = this.active('player');
    if (this.isFainted(foe)) {
      if (this.isWild) {
        this.end('win');
        return;
      }
      const next = chooseFoeReplacement(this);
      if (next === null) {
        this.end('win');
        return;
      }
      this.sendOut('foe', next);
    }
    if (this.isFainted(player)) {
      this.pendingState = { kind: 'replace' };
    }
  }

  // --- Fin du combat ------------------------------------------------------------------

  private finish(): void {
    const outcome = this.outcome;
    if (!outcome) return;
    if (outcome === 'win') {
      if (!this.rules.exhibition) this.rewardFriendship();
      if (this.trainer) {
        const lastLevel = this.active('foe').creature.level;
        this.prizeMoney = this.trainer.payout * lastLevel;
        this.say(`Vous avez battu ${this.trainerLabel()} !`);
        if (this.prizeMoney > 0) this.say(`Vous recevez ${formatMoney(this.prizeMoney)} pour la victoire.`);
      }
    }
    if (outcome !== 'lose' && this.payDay > 0) this.say(`Vous ramassez ${formatMoney(this.payDay)} !`);
    this.pendingState = { kind: 'over', result: this.result() };
  }

  result(): BattleResult {
    return {
      outcome: this.outcome ?? 'flee',
      prizeMoney: this.prizeMoney,
      payDay: this.outcome === 'lose' ? 0 : this.payDay,
      caught: this.caught,
      levelledUp: [...this.levelledUp],
      seen: [...this.seen],
    };
  }
}
