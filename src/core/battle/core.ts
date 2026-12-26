/**
 * Cœur du moteur : état du combat et opérations de base (dégâts, soins, K.O., météo, messages).
 * Le déroulement des tours est dans engine.ts ; les attaques dans moves/*.ts.
 */
import type { BoostableStat, MajorStatus, TypeId, Weather } from '../../data/schema';
import { MOVES, getCreature, getType } from '../../data';
import { expForLevel } from '../stats/experience';
import { LEVEL_MAX } from '../stats/stats';
import { applyFriendship } from '../stats/friendship';
import type { CreatureInstance } from '../creature/instance';
import { displayName, isFainted } from '../creature/instance';
import type { Rng } from '../rng';
import {
  battlerMaxHp,
  battlerName,
  battlerSpecies,
  createBattler,
  resetOnLeave,
} from './battler';
import { applyForm, onAbilityEntry } from './awakening';
import type { BattleEvent, BattlerView } from './events';
import { changeStage, stageMessage } from './stages';
import { STATUS_INFLICTED, inflictStatus } from './status';
import type {
  BattleOutcome,
  BattleRequest,
  BattleRules,
  Battler,
  SideId,
  SideState,
  TrainerInfo,
  WeatherState,
} from './types';
import { WEATHER_MOVE_TURNS, WEATHER_START } from './weather';

export class BattleCore {
  readonly rules: BattleRules;
  readonly trainer: TrainerInfo | null;
  readonly sides: Record<SideId, SideState>;
  readonly battlers: Record<SideId, Battler>;
  weather: WeatherState | null = null;
  /** Météo de zone, rétablie quand une météo d'attaque prend fin. */
  readonly zoneWeather: Weather | null;
  /** Sac du joueur (modifié directement : Sphères et soins consommés). */
  readonly bag: Record<string, number>;
  /** Objets de soin restants de l'IA. */
  readonly foeItems: Map<string, number>;
  turn = 0;
  fleeAttempts = 0;
  payDay = 0;
  outcome: BattleOutcome | null = null;
  caught: CreatureInstance | null = null;
  /** uid des créatures du joueur qui ont affronté l'adversaire actuel (partage d'XP). */
  participants = new Set<number>();
  /** uid de toutes les créatures du joueur qui ont combattu (Amitié de fin de combat). */
  allParticipants = new Set<number>();
  levelledUp = new Set<number>();
  seen = new Set<number>();
  private events: BattleEvent[] = [];

  constructor(
    request: BattleRequest,
    readonly rng: Rng,
  ) {
    this.rules = request.rules;
    this.trainer = request.trainer;
    this.zoneWeather = request.rules.zoneWeather;
    this.bag = request.bag;
    this.foeItems = new Map((request.trainer?.items ?? []).map((i) => [i.itemId, i.count]));
    const playerIndex = request.party.findIndex((c) => !isFainted(c));
    if (playerIndex < 0) throw new Error('Combat impossible : aucune créature en état de combattre.');
    const foeIndex = request.foes.findIndex((c) => !isFainted(c));
    if (foeIndex < 0) throw new Error('Combat impossible : aucun adversaire.');
    this.sides = {
      player: {
        id: 'player',
        party: request.party,
        activeIndex: playerIndex,
        screens: { reflect: 0, light: 0 },
        mist: 0,
        awakeningUsed: false,
        awakened: null,
        hasBracelet: request.playerHasBracelet,
        hasAmplifier: false,
      },
      foe: {
        id: 'foe',
        party: request.foes,
        activeIndex: foeIndex,
        screens: { reflect: 0, light: 0 },
        mist: 0,
        awakeningUsed: false,
        awakened: null,
        hasBracelet: request.trainer?.hasBracelet ?? false,
        hasAmplifier: request.trainer?.hasAmplifier ?? false,
      },
    };
    this.battlers = {
      player: createBattler('player', request.party[playerIndex] as CreatureInstance),
      foe: createBattler('foe', request.foes[foeIndex] as CreatureInstance),
    };
  }

  // --- Événements ----------------------------------------------------------------

  emit(event: BattleEvent): void {
    this.events.push(event);
  }

  say(text: string): void {
    this.emit({ kind: 'message', text });
  }

  /** Retire et retourne les événements accumulés. */
  flush(): BattleEvent[] {
    const out = this.events;
    this.events = [];
    return out;
  }

  get isOver(): boolean {
    return this.outcome !== null;
  }

  get isWild(): boolean {
    return this.rules.kind === 'wild';
  }

  // --- Accès -----------------------------------------------------------------------

  side(id: SideId): SideState {
    return this.sides[id];
  }

  active(id: SideId): Battler {
    return this.battlers[id];
  }

  foeOf(b: Battler): Battler {
    return this.battlers[b.side === 'player' ? 'foe' : 'player'];
  }

  otherSide(id: SideId): SideId {
    return id === 'player' ? 'foe' : 'player';
  }

  /** Nom dans les messages : « X », « X sauvage » ou « X ennemi ». */
  name(b: Battler): string {
    const base = battlerName(b);
    if (b.side === 'player') return base;
    return this.isWild ? `${base} sauvage` : `${base} ennemi`;
  }

  typeName(type: TypeId): string {
    return getType(type).name;
  }

  /** Attaques que Caprice peut tirer (toutes sauf Caprice et Lutte Désespérée). */
  metronomePool(): string[] {
    return MOVES.filter((m) => m.id !== 'whim' && m.effect?.kind !== 'struggle').map((m) => m.id);
  }

  trainerLabel(): string {
    return this.trainer ? `${this.trainer.title} ${this.trainer.name}`.trim() : '';
  }

  currentWeather(): Weather | null {
    return this.weather?.type ?? null;
  }

  view(b: Battler): BattlerView {
    const c = b.creature;
    let expFraction = 0;
    if (b.side === 'player' && c.level < LEVEL_MAX) {
      const rate = getCreature(c.species).growthRate;
      const low = expForLevel(rate, c.level);
      const high = expForLevel(rate, c.level + 1);
      expFraction = high > low ? Math.max(0, Math.min(1, (c.exp - low) / (high - low))) : 0;
    }
    return {
      uid: c.uid,
      side: b.side,
      name: battlerName(b),
      species: battlerSpecies(b),
      level: c.level,
      hp: c.hp,
      maxHp: battlerMaxHp(b),
      status: c.status,
      types: [...b.types],
      awakening: b.awakening?.id ?? null,
      forced: b.forced,
      expFraction,
    };
  }

  // --- PV ------------------------------------------------------------------------

  /** Retire des PV (sans passer par le Leurre). Retourne les PV réellement perdus. */
  loseHp(b: Battler, amount: number): number {
    const lost = Math.max(0, Math.min(Math.floor(amount), b.creature.hp));
    if (lost === 0) return 0;
    b.creature.hp -= lost;
    this.emit({ kind: 'hp', side: b.side, hp: b.creature.hp, maxHp: battlerMaxHp(b) });
    return lost;
  }

  /** Rend des PV. Retourne les PV réellement rendus. */
  gainHp(b: Battler, amount: number): number {
    const max = battlerMaxHp(b);
    const gained = Math.max(0, Math.min(Math.floor(amount), max - b.creature.hp));
    if (gained === 0) return 0;
    b.creature.hp += gained;
    this.emit({ kind: 'hp', side: b.side, hp: b.creature.hp, maxHp: max });
    this.emit({ kind: 'anim', side: b.side, anim: 'heal' });
    return gained;
  }

  isFainted(b: Battler): boolean {
    return b.creature.hp <= 0;
  }

  // --- Statuts et stats ---------------------------------------------------------------

  /** Inflige un statut (déjà vérifié) avec son message. */
  applyStatus(target: Battler, status: MajorStatus): void {
    inflictStatus(target, status, this.rng);
    this.emit({ kind: 'status', side: target.side, status });
    this.emit({ kind: 'anim', side: target.side, anim: 'status' });
    this.say(STATUS_INFLICTED[status](this.name(target)));
  }

  setStatusView(b: Battler): void {
    this.emit({ kind: 'status', side: b.side, status: b.creature.status });
  }

  /** Change des stages avec les messages. `fromFoe` : baisse infligée par l'adversaire (Voile Givré). */
  changeStages(
    target: Battler,
    changes: Partial<Record<BoostableStat, number>>,
    fromFoe: boolean,
    silentOnMist = false,
  ): boolean {
    if (fromFoe && this.side(target.side).mist > 0 && Object.values(changes).some((v) => (v ?? 0) < 0)) {
      if (!silentOnMist) this.say(`Le voile givré protège ${this.name(target)} !`);
      return false;
    }
    let any = false;
    for (const [stat, delta] of Object.entries(changes) as Array<[BoostableStat, number]>) {
      const applied = changeStage(target.stages, stat, delta);
      if (applied !== 0) {
        any = true;
        this.emit({ kind: 'anim', side: target.side, anim: applied > 0 ? 'statUp' : 'statDown' });
      }
      this.say(stageMessage(stat, this.name(target), delta, applied));
    }
    return any;
  }

  // --- Météo -----------------------------------------------------------------------

  setWeather(type: Weather, source: WeatherState['source']): boolean {
    if (source === 'move' && this.weather?.type === type) return false;
    this.weather = { type, turns: source === 'move' ? WEATHER_MOVE_TURNS : null, source };
    this.emit({ kind: 'weather', weather: type });
    this.say(WEATHER_START[type]);
    return true;
  }

  // --- Terrain -------------------------------------------------------------------------

  /**
   * Envoie une créature (index dans l'équipe du camp) : remplace l'enveloppe active.
   * L'annonce (« En avant, X ! », « … envoie X ! ») précède son apparition ; aucune pour une créature sauvage.
   */
  sendOut(sideId: SideId, partyIndex: number): Battler {
    const side = this.side(sideId);
    const creature = side.party[partyIndex];
    if (!creature) throw new Error(`Créature ${partyIndex} absente.`);
    const previous = this.battlers[sideId];
    resetOnLeave(previous);
    // Un piège tenu par la créature qui part prend fin.
    const opponent = this.battlers[this.otherSide(sideId)];
    if (opponent.volatile.trap && opponent.volatile.trap.sourceUid === previous.creature.uid) {
      opponent.volatile.trap = null;
    }
    side.activeIndex = partyIndex;
    const b = createBattler(sideId, creature);
    if (side.awakened?.uid === creature.uid) applyForm(b, side.awakened.form, side.awakened.forced);
    this.battlers[sideId] = b;
    this.seen.add(creature.species);
    if (sideId === 'player') {
      this.participants.add(creature.uid);
      this.allParticipants.add(creature.uid);
    } else {
      this.participants = new Set([this.battlers.player.creature.uid]);
      if (this.isFainted(this.battlers.player)) this.participants.clear();
    }
    if (creature.status === 'tox') b.volatile.toxicCounter = 1;
    if (sideId === 'player') this.say(`En avant, ${displayName(creature)} !`);
    else if (!this.isWild) this.say(`${this.trainerLabel()} envoie ${displayName(creature)} !`);
    this.emit({ kind: 'send', view: this.view(b) });
    onAbilityEntry(this, b);
    return b;
  }

  ableIndices(sideId: SideId): number[] {
    return this.side(sideId)
      .party.map((c, i) => (isFainted(c) ? -1 : i))
      .filter((i) => i >= 0);
  }

  /** Termine le combat. */
  end(outcome: BattleOutcome): void {
    if (this.outcome) return;
    this.outcome = outcome;
  }

  /** Amitié de fin de combat (victoire) pour les participants encore debout. */
  rewardFriendship(): void {
    for (const c of this.side('player').party) {
      if (this.allParticipants.has(c.uid) && !isFainted(c)) c.friendship = applyFriendship(c.friendship, 'battle');
    }
  }
}
