/**
 * Simulateur d'aventure (phase 9) : joue toute l'histoire sans écran, sur les vraies données.
 *
 * Il part d'une nouvelle partie et répète : chercher la chose utile la plus proche (planner.ts),
 * y aller pas à pas, la faire. Chaque pas peut déclencher une scène ou le regard d'un dresseur,
 * comme en jeu. Les combats sont supposés gagnés : l'équilibrage est vérifié à part (balance.ts).
 *
 * Il répond à trois questions : l'histoire va-t-elle au bout, que reste-t-il d'inaccessible, et
 * dans quel ordre naturel rencontre-t-on les combats ? Il fournit aussi les points de passage du
 * mode debug (début de chaque acte).
 */
import { CREATURES, ENCOUNTERS, STORY, WORLD, getCreature, getItem, getTrainer, getZone } from '../../../src/data';
import type { EncounterTableMethod } from '../../../src/data/schema';
import { createCreature } from '../../../src/core/creature/instance';
import { addItem, removeItem } from '../../../src/core/inventory/bag';
import { FIELD_MACHINES } from '../../../src/core/world/field-moves';
import { DELTA, type Dir, type Point } from '../../../src/core/world/geometry';
import { behaviorAt, type MapObject, type WorldMapData } from '../../../src/core/world/map-model';
import { encounterMethodAt, type TravelMode } from '../../../src/core/world/movement';
import { STEP_ENCOUNTER_PERCENT } from '../../../src/core/world/encounters';
import { PENSION_GEM_STEPS, depositInPension, pensionStep, withdrawFromPension } from '../../../src/core/world/pension';
import { puzzleFlag } from '../../../src/core/world/puzzles';
import { recordLeagueFight, startLeagueRun } from '../../../src/core/world/league';
import { LEGEND_FLAG, ORION_OPEN_FLAG, TOWER_MASTER_ID, recordRematchWin } from '../../../src/core/world/rematch';
import { TOWER_MASTER_FIGHT, recordTowerWin } from '../../../src/core/world/tower';
import { CALM_FLAG, eventById, eventFlag, eventsFor, isStarter, parsePath, rivalTrainerId, type StarterId, type StoryEvent, type StoryStep } from '../../../src/core/world/story';
import { spotDistance } from '../../../src/core/world/trainer-sight';
import { Rng } from '../../../src/core/rng';
import { createNewGame, registerCaught, takeUid, type GameState } from '../../../src/state/game-state';
import { addCreature } from '../../../src/state/party';
import { worldFlag, type MapPoint } from '../../../src/state/world';
import { obtainable } from './obtain';
import { PENSION_GEM_FLAG, Planner, emptyVisit, targetKey, type Move, type Node, type PlannerOptions, type PlannerWorld, type Target, type Visit } from './planner';

/** Gemmes des trois starters, fossiles et cadeau de la pension : mêmes valeurs que le jeu. */
export const STARTER_GEMS: Record<number, string> = { 1: 'gem_moundbrock', 4: 'gem_pyroram_forge', 7: 'gem_diveropus' };
export const FOSSILS: Record<string, number> = { dome_fossil: 140, jaw_fossil: 138, old_amber: 142 };
export const PENSION_GEM = 'gem_mopossum';

export interface FightLog {
  trainer: string;
  map: string;
  badges: number;
  /** Pas faits depuis le début. */
  steps: number;
}

export interface ActionLog {
  target: Target;
  map: string;
  steps: number;
}

/** Ce que rencontre un joueur, dans l'ordre : combats de dresseurs et hautes herbes traversées. */
export type JourneyStep =
  | { kind: 'trainer'; id: string; map: string; badges: number; gems: string[]; friendly: boolean }
  | { kind: 'wild'; zone: string; method: EncounterTableMethod; map: string };

export interface Checkpoint {
  id: string;
  label: string;
  state: GameState;
}

export interface SimulationOptions {
  starter?: StarterId;
  /** Faux : l'histoire seule (ni dresseurs facultatifs, ni objets au sol). */
  optional?: boolean;
  /** S'arrête au générique. */
  stopAtCredits?: boolean;
  /** Vérifie, à chaque étape importante, qu'aucune case accessible n'est un piège. */
  checkTraps?: boolean;
  /** Note, à chaque étape importante, quelles cartes viennent de s'ouvrir. */
  trackMaps?: boolean;
}

export interface SimulationResult {
  state: GameState;
  /** Le générique est passé. */
  credits: boolean;
  steps: number;
  fights: FightLog[];
  actions: ActionLog[];
  events: string[];
  hunted: Set<string>;
  /** Pokémon uniques reçus ou capturés une seule fois (cadeaux, échanges, statiques, fossiles). */
  uniques: number[];
  traps: string[];
  problems: string[];
  checkpoints: Checkpoint[];
  /** Déroulé des combats, pour l'équilibrage. */
  journey: JourneyStep[];
  /** Carte → étape (badge ou scène) après laquelle on peut y aller (avec `trackMaps`). */
  opened: Map<string, { after: string; badges: number; act3: boolean; postgame: boolean }>;
  /** Où l'on en est resté. */
  end: { map: string } & Point;
}

const MAX_ACTIONS = 4000;

export class Simulator implements PlannerWorld {
  readonly story = STORY;
  readonly state: GameState;
  private readonly rng = new Rng(20260909);
  private pos: Point;
  private mapId: string;
  private facing: Dir = 'down';
  private visit: Visit = emptyVisit();
  private enterPending = true;
  private steps = 0;
  private credits = false;
  private readonly hunted = new Set<string>();
  private readonly skip = new Set<string>();
  private readonly fights: FightLog[] = [];
  private readonly actions: ActionLog[] = [];
  private readonly events: string[] = [];
  private readonly uniques: number[] = [];
  private readonly traps = new Set<string>();
  private readonly problems: string[] = [];
  private readonly checkpoints: Checkpoint[] = [];
  private readonly journey: JourneyStep[] = [];
  /** Pas faits dans les hautes herbes, une grotte ou en surf depuis la dernière rencontre. */
  private wildSteps = 0;
  private readonly opened: SimulationResult['opened'] = new Map();

  constructor(
    private readonly maps: ReadonlyMap<string, WorldMapData>,
    private readonly options: SimulationOptions = {},
  ) {
    this.state = createNewGame('Test', new Rng(1));
    this.mapId = WORLD.start.map;
    this.pos = { x: WORLD.start.x, y: WORLD.start.y };
  }

  map(id: string): WorldMapData {
    const map = this.maps.get(id);
    if (!map) throw new Error(`Carte inconnue : ${id}`);
    return map;
  }

  zone(id: string) {
    return getZone(id);
  }

  private get mode(): TravelMode {
    return this.state.world.mode;
  }

  private planner(): Planner {
    const options: PlannerOptions = { optional: this.options.optional, hunted: this.hunted, skip: this.skip };
    return new Planner(this, this.state, this.visit, options);
  }

  private node(planner: Planner): Node {
    return planner.start(this.mapId, this.pos, this.mode);
  }

  // --- Déroulement ----------------------------------------------------------------------------------

  run(): SimulationResult {
    // Acte 1 : tout début de partie, avant le choix du nom.
    this.checkpoint('acte1', 'Acte 1 — Le départ');
    this.settle();
    for (let i = 0; i < MAX_ACTIONS; i++) {
      if (this.credits && this.options.stopAtCredits) break;
      const planner = this.planner();
      const plan = planner.next(this.node(planner));
      if (!plan) {
        // Il manque des pas pour la Gemme de la pension : on marche sur place.
        if (this.state.world.pension.creature && !this.state.flags[PENSION_GEM_FLAG]) {
          this.walkInPlace(PENSION_GEM_STEPS);
          continue;
        }
        if (this.completeCodex()) continue;
        break;
      }
      const interrupted = this.follow(plan.moves, plan.target);
      if (!interrupted) this.act(plan.target);
    }
    if (this.actions.length >= MAX_ACTIONS) this.problems.push('Trop d’actions : boucle ?');
    return {
      state: this.state,
      credits: this.credits,
      steps: this.steps,
      fights: this.fights,
      actions: this.actions,
      events: this.events,
      hunted: this.hunted,
      uniques: this.uniques,
      traps: [...this.traps],
      problems: this.problems,
      checkpoints: this.checkpoints,
      opened: this.opened,
      journey: this.journey,
      end: { map: this.mapId, ...this.pos },
    };
  }

  /** Il ne reste rien à faire : le joueur fait évoluer ce qu'il a. Vrai si le Codex a grandi. */
  private completeCodex(): boolean {
    const { codex } = this.state;
    const { missing } = obtainable({ hunted: this.hunted, uniques: this.uniques, state: this.state });
    const lost = new Set(missing.map((m) => m.species));
    const before = codex.caught.length;
    for (const c of CREATURES) if (!lost.has(c.id)) registerCaught(this.state, c.id);
    return codex.caught.length > before;
  }

  private walkInPlace(steps: number): void {
    this.steps += steps;
    pensionStep(this.state.world.pension, steps);
  }

  /** Suit un chemin ; vrai si une scène, un combat ou un changement a interrompu le trajet. */
  private follow(moves: readonly Move[], target: Target): boolean {
    for (const [i, move] of moves.entries()) {
      const last = i === moves.length - 1;
      const planner = this.planner();
      const found = planner.successors(this.node(planner)).find((s) => s.move.kind === move.kind && s.move.dir === move.dir);
      if (!found) {
        this.problems.push(`Mouvement ${move.kind} ${move.dir} impossible en ${this.mapId} (${this.pos.x}, ${this.pos.y})`);
        return true;
      }
      this.moveTo(found.next, move);
      if (this.afterMove()) return !(last && target.kind === 'event') || true;
    }
    return false;
  }

  /** Une rencontre tous les 10 pas là où il y en a (la chance par pas du jeu, sans hasard). */
  private wildStep(): void {
    const map = this.map(this.mapId);
    const zone = map.encounters ? getZone(map.encounters) : undefined;
    const method = encounterMethodAt(map, this.pos, this.mode);
    if (!zone || !method || !zone.tables[method]?.length || this.state.party.length === 0) return;
    this.wildSteps += STEP_ENCOUNTER_PERCENT;
    if (this.wildSteps < 100) return;
    this.wildSteps -= 100;
    this.journey.push({ kind: 'wild', zone: zone.id, method, map: map.id });
  }

  private moveTo(next: Node, move: Move): void {
    this.facing = move.dir;
    this.steps += 1;
    pensionStep(this.state.world.pension);
    this.wildStep();
    if (!next.here) {
      this.enterMap(next.map, next, next.ret);
      return;
    }
    this.pos = { x: next.x, y: next.y };
    this.state.world.mode = next.mode;
    if (next.room) {
      this.visit.boulders = next.room.boulders;
      this.visit.plates = next.room.plates;
      const map = this.map(this.mapId);
      for (const o of map.objects) {
        if (o.type !== 'switch' && o.type !== 'plate') continue;
        const flag = puzzleFlag(map.id, o.group);
        if (next.room.on.includes(o.group)) this.state.flags[flag] = true;
        else delete this.state.flags[flag];
      }
    }
  }

  private enterMap(id: string, at: Point, ret: MapPoint | null): void {
    const map = this.map(id);
    const world = this.state.world;
    this.mapId = id;
    this.pos = { x: at.x, y: at.y };
    this.visit = emptyVisit();
    world.returnTo = ret;
    world.mode = behaviorAt(map, at.x, at.y) === 'water' ? 'surf' : 'walk';
    if (map.kind === 'city' && !world.visited.includes(id)) world.visited.push(id);
    this.enterPending = true;
  }

  /** Après un pas : déclencheur, regard d'un dresseur, scènes. Vrai si quelque chose s'est passé. */
  private afterMove(): boolean {
    const map = this.map(this.mapId);
    const planner = this.planner();
    const { x, y } = this.pos;
    for (const o of map.objects) {
      if (o.type !== 'trigger' || x < o.x || x >= o.x + o.w || y < o.y || y >= o.y + o.h) continue;
      const event = eventById(STORY, o.event);
      if (event && planner.holds(o.showIf) && planner.eventReady(event)) {
        this.play(event);
        this.settle();
        return true;
      }
    }
    if (this.spotted()) {
      this.settle();
      return true;
    }
    return this.settle();
  }

  private spotted(): boolean {
    const map = this.map(this.mapId);
    const planner = this.planner();
    const occupied = new Set(
      map.objects.flatMap((o) => {
        if (['warp', 'hidden', 'trigger', 'plate'].includes(o.type) || !this.visible(o, planner)) return [];
        const p = this.visit.moved[o.id] ?? this.visit.boulders[o.id] ?? o;
        return [`${p.x},${p.y}`];
      }),
    );
    for (const o of map.objects) {
      if (o.type !== 'trainer' || o.sight <= 0 || this.state.flags[worldFlag.beaten(o.trainer)] || !this.visible(o, planner)) continue;
      if (this.visit.moved[o.id]) continue;
      const distance = spotDistance(o, this.pos, (cx, cy) => {
        const b = behaviorAt(map, cx, cy);
        return b === null || b === 'solid' || b === 'counter' || b === 'cut' || occupied.has(`${cx},${cy}`);
      });
      if (distance === null) continue;
      if (distance > 1) this.visit.moved[o.id] = { x: o.x + DELTA[o.facing].dx * (distance - 1), y: o.y + DELTA[o.facing].dy * (distance - 1) };
      if (!getTrainer(o.trainer).requires.every((r) => this.state.flags[worldFlag.beaten(r)])) continue;
      this.fight(o.trainer);
      return true;
    }
    return false;
  }

  private visible(o: MapObject, planner: Planner): boolean {
    if (!planner.holds(o.showIf)) return false;
    if (o.type === 'item') return !this.state.flags[worldFlag.picked(this.mapId, o.id)];
    if (o.type === 'static') return !this.state.flags[worldFlag.statique(this.mapId, o.id)];
    if (o.type === 'blocker') return !planner.holds(o.unless);
    if (o.type === 'starter') return this.state.flags.starter === undefined;
    return true;
  }

  /** Scènes d'arrivée puis automatiques, comme StoryRunner.onAuto. */
  private settle(): boolean {
    let played = false;
    for (let guard = 0; guard < 20; guard++) {
      const planner = this.planner();
      let event: StoryEvent | undefined;
      if (this.enterPending) {
        this.enterPending = false;
        event = eventsFor(STORY, 'enter', this.mapId).find((e) => planner.eventReady(e));
      }
      event ??= eventsFor(STORY, 'auto', this.mapId).find((e) => planner.eventReady(e));
      if (!event) return played;
      this.play(event);
      played = true;
    }
    this.problems.push(`Scènes en boucle sur ${this.mapId}`);
    return played;
  }

  // --- Actions ----------------------------------------------------------------------------------------

  private act(target: Target): void {
    const { state } = this;
    const map = this.mapId;
    this.actions.push({ target, map, steps: this.steps });
    const keys = this.keyItems();
    if (target.dir) this.facing = target.dir;
    const o = target.obj;
    switch (target.kind) {
      case 'hunt':
        this.hunt(target.id);
        break;
      case 'item':
      case 'hidden':
        if (o?.type === 'item' || o?.type === 'hidden') {
          state.flags[worldFlag.picked(map, o.id)] = true;
          addItem(state.bag, o.item, o.count);
        }
        break;
      case 'trainer':
        this.fight(target.id);
        break;
      case 'static':
        if (o?.type === 'static') {
          state.flags[worldFlag.statique(map, o.id)] = true;
          this.receive(o.species, o.level, true);
        }
        break;
      case 'starter':
        if (o?.type === 'starter') this.chooseStarter();
        break;
      case 'npc':
        if (o?.type === 'npc') this.talk(o);
        break;
      default:
        // Scènes et déclencheurs : déjà joués à l'arrivée. S'ils sont encore là, c'est une anomalie.
        this.problems.push(`${targetKey(target)} atteint, mais rien ne s’est passé`);
        this.skip.add(targetKey(target));
    }
    this.settle();
    // Un objet clé ou une DE ouvre parfois une route.
    if (this.options.trackMaps && this.keyItems() !== keys) this.noteMaps(targetKey(target));
  }

  private chooseStarter(): void {
    const starter = this.options.starter ?? 4;
    this.receive(starter, 5, true);
    this.state.flags.starter = starter;
  }

  /** Un Pokémon reçu ou capturé, et toutes ses formes évoluées atteignables avec les objets du moment. */
  private receive(species: number, level: number, unique: boolean): void {
    if (unique) this.uniques.push(species);
    const { state } = this;
    if (state.party.length < 6) {
      addCreature(state, createCreature({ species, level, uid: takeUid(state), rng: this.rng, ot: { name: state.player.name, id: state.player.trainerId }, place: this.map(this.mapId).name }));
    }
    registerCaught(state, species);
  }

  private hunt(id: string): void {
    this.hunted.add(id);
    const [zoneId, method] = id.split(':') as [string, EncounterTableMethod];
    const zone = ENCOUNTERS.find((z) => z.id === zoneId);
    for (const slot of zone?.tables[method] ?? []) if (!this.state.codex.caught.includes(slot.species)) this.receive(slot.species, slot.max, false);
  }

  private give(item: string, count = 1): void {
    const data = getItem(item);
    if ((data.category === 'key' || data.category === 'awakening_gem') && (this.state.bag[item] ?? 0) > 0) return;
    addItem(this.state.bag, item, count);
  }

  private talk(npc: Extract<MapObject, { type: 'npc' }>): void {
    const { state } = this;
    const script = npc.script;
    if (!script) return;
    const flag = worldFlag.gift(this.mapId, npc.id);
    switch (script.kind) {
      case 'gift':
        state.flags[flag] = true;
        for (const g of [{ item: script.item, count: script.count }, ...script.more]) addItem(state.bag, g.item, g.count);
        break;
      case 'giftCreature':
        state.flags[flag] = true;
        this.receive(script.species[0]!, script.level, true);
        break;
      case 'trade':
        state.flags[flag] = true;
        this.receive(script.gives, Math.max(5, script.level), true);
        break;
      case 'sellCreature':
        state.flags[flag] = true;
        this.receive(script.species, script.level, true);
        break;
      case 'questGift':
        state.flags[flag] = true;
        addItem(state.bag, script.item, 1);
        break;
      case 'fossil': {
        const fossil = Object.keys(FOSSILS).find((id) => (state.bag[id] ?? 0) > 0);
        if (fossil) {
          removeItem(state.bag, fossil, 1);
          this.receive(FOSSILS[fossil]!, 30, true);
        }
        break;
      }
      case 'pension':
        if (state.world.pension.creature) {
          state.flags[PENSION_GEM_FLAG] = true;
          addItem(state.bag, PENSION_GEM, 1);
          const back = withdrawFromPension(state.world.pension);
          if (back) state.party.push(back.creature);
        } else depositInPension(state.world.pension, state.party.pop()!);
        break;
      case 'bikeShop':
        removeItem(state.bag, 'bike_voucher', 1);
        addItem(state.bag, 'bicycle', 1);
        break;
      case 'event': {
        const event = eventById(STORY, script.event);
        if (event) this.play(event);
        break;
      }
      case 'rematch':
        this.fight(script.rival ? rivalTrainerId(script.trainer, Number(state.flags.starter ?? 1)) : script.trainer);
        break;
      case 'league':
        startLeagueRun(state.flags);
        break;
      case 'tower':
        // Sept séries d'affilée, jusqu'au Maître de la Tour.
        for (let n = 1; n <= TOWER_MASTER_FIGHT; n++) recordTowerWin(state.flags);
        state.flags[worldFlag.beaten(TOWER_MASTER_ID)] = true;
        this.milestone('tour-aurore');
        break;
      default:
        this.problems.push(`PNJ ${npc.id} (${this.mapId}) : script ${script.kind} non simulé`);
        this.skip.add(`npc|${this.mapId}|${npc.id}`);
    }
  }

  // --- Combats et scènes --------------------------------------------------------------------------------

  private fight(id: string, friendly = false): void {
    const { state } = this;
    if (state.flags[worldFlag.beaten(id)]) return;
    const data = getTrainer(id);
    this.journey.push({ kind: 'trainer', id, map: this.mapId, badges: state.player.badges.length, gems: (state.bag['prism_bracelet'] ?? 0) > 0 ? Object.keys(state.bag).filter((i) => i.startsWith('gem_')) : [], friendly });
    this.fights.push({ trainer: id, map: this.mapId, badges: state.player.badges.length, steps: this.steps });
    state.flags[worldFlag.beaten(id)] = true;
    if (data.period) recordRematchWin(state.flags, id, data.period, new Date(2026, 0, 5));
    if (recordLeagueFight(state.flags, id, true) === 'won') this.milestone('ligue revanche');
    const reward = data.reward;
    if (!reward) return;
    if (reward.badge !== null) this.badge(reward.badge);
    for (const r of reward.items) addItem(state.bag, r.item, r.count);
  }

  private badge(badge: number): void {
    const { badges } = this.state.player;
    if (badges.includes(badge)) return;
    badges.push(badge);
    badges.sort((a, b) => a - b);
    this.milestone(`badge ${badge}`);
  }

  private play(event: StoryEvent): void {
    this.events.push(event.id);
    this.runSteps(event.steps, event.id);
    if (!event.repeat) this.state.flags[eventFlag(event.id)] = true;
    if (event.id === 'a1-port-azur') this.checkpoint('acte2', 'Acte 2 — La fausse piste');
    if (event.id === 'a2-kael') this.checkpoint('acte3', 'Acte 3 — Vérités cachées');
    if (event.id === 'a3-leo6') this.checkpoint('acte4', 'Acte 4 — La Ligue');
    if (event.id === 'a4-sanctuaire') this.checkpoint('postgame', 'Après le générique');
    if (event.id === 'pg-gardien' && this.state.flags[ORION_OPEN_FLAG] === true && !this.state.flags[LEGEND_FLAG]) this.checkpoint('zenith', 'Vers le Mont Zénith');
    this.milestone(event.id);
  }

  private runSteps(list: readonly StoryStep[], event: string): void {
    const { state } = this;
    for (const s of list) {
      if ('walk' in s && s.walk === 'player') {
        for (const dir of parsePath(s.path)) {
          this.pos = { x: this.pos.x + DELTA[dir].dx, y: this.pos.y + DELTA[dir].dy };
          this.facing = dir;
        }
        const b = behaviorAt(this.map(this.mapId), this.pos.x, this.pos.y);
        if (b === null || b === 'solid') this.problems.push(`Scène ${event} : le joueur finit dans un mur en ${this.mapId} (${this.pos.x}, ${this.pos.y})`);
      } else if ('battle' in s) this.fight(s.rival ? rivalTrainerId(s.battle, Number(state.flags.starter ?? 1)) : s.battle, s.friendly);
      else if ('flag' in s) state.flags[s.flag] = s.value ?? true;
      else if ('unflag' in s) delete state.flags[s.unflag];
      else if ('give' in s) this.give(s.give, s.count ?? 1);
      else if ('starterGems' in s) {
        const own = Number(state.flags.starter);
        for (const n of s.starterGems === 'own' ? [own] : [1, 4, 7].filter((k) => k !== own)) this.give(STARTER_GEMS[n]!);
      } else if ('teleport' in s) this.enterMap(s.teleport, { x: s.at[0], y: s.at[1] }, state.world.returnTo);
      else if ('if' in s) this.runSteps(this.planner().holds(s.if) ? s.then : (s.else ?? []), event);
      else if ('choose' in s) this.runSteps(s.yes, event);
      else if ('badge' in s) this.badge(s.badge);
      else if ('cinematic' in s && s.cinematic === 'credits') this.credits = true;
      else if ('cinematic' in s && s.cinematic === 'sunrise') state.flags[CALM_FLAG] = true;
      else if ('run' in s) this.runSteps(eventById(STORY, s.run)?.steps ?? [], event);
    }
  }

  // --- Contrôles ---------------------------------------------------------------------------------------------

  private checkpoint(id: string, label: string): void {
    this.state.location = { map: this.mapId, x: this.pos.x, y: this.pos.y, facing: this.facing };
    this.checkpoints.push({ id, label, state: structuredClone(this.state) });
  }

  /** Nombre d'objets clés et de DE en poche. */
  private keyItems(): number {
    return Object.keys(this.state.bag).filter((id) => id.startsWith('DE') || getItem(id).category === 'key').length;
  }

  private noteMaps(label: string): void {
    const planner = this.planner();
    const { flags, player } = this.state;
    for (const id of planner.reachableMaps(this.node(planner))) {
      if (!this.opened.has(id)) this.opened.set(id, { after: label, badges: player.badges.length, act3: flags.act3 === true, postgame: flags.postgame === true });
    }
  }

  private milestone(label: string): void {
    if (this.options.trackMaps) this.noteMaps(label);
    if (!this.options.checkTraps) return;
    const planner = this.planner();
    for (const n of planner.traps(this.node(planner))) this.traps.add(`${n.map} (${n.x}, ${n.y}) après ${label}`);
  }
}

/** Toutes les DE du jeu, utile aux rapports. */
export const FIELD_IDS = FIELD_MACHINES.map((m) => m.id);
export const speciesName = (n: number): string => getCreature(n).name.fr;
export { isStarter };
