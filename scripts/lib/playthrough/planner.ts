/**
 * Planificateur d'aventure (phase 9) : depuis un état de partie, cherche le chemin le plus court
 * vers la prochaine chose utile à faire (scène, combat, cadeau, objet, zone de rencontres…).
 *
 * Il lit les vraies cartes, les vraies conditions et les règles de déplacement du jeu
 * (core/world/movement.ts), et ne modifie rien. Il sert deux fois :
 *  - au simulateur (simulator.ts), qui joue toute l'histoire hors du navigateur ;
 *  - au pilote (scripts/dev/bot.ts), qui la joue dans le vrai jeu, dans le navigateur.
 */
import { MACHINES, getCreature, getTrainer } from '../../../src/data';
import type { EncounterTableMethod, EncounterZoneData, FieldUse } from '../../../src/data/schema';
import { checkCondition, conditionStateOf, type ConditionState } from '../../../src/core/world/conditions';
import { hasBadge } from '../../../src/core/world/badges';
import { fieldMachine } from '../../../src/core/world/field-moves';
import { DELTA, DIRS, type Dir, type Point } from '../../../src/core/world/geometry';
import { RETURN_WARP, behaviorAt, inBounds, warpById, type MapObject, type WorldMapData } from '../../../src/core/world/map-model';
import { boulderTarget, encounterMethodAt, isStandable, slideNext, tryStep, windPush, type MoveContext, type TravelMode } from '../../../src/core/world/movement';
import { pensionGemEarned } from '../../../src/core/world/pension';
import { leagueRunning, leagueWins } from '../../../src/core/world/league';
import { rematchWins } from '../../../src/core/world/rematch';
import { towerBest } from '../../../src/core/world/tower';
import { applyOverlays, plateAt, platesOf, plateStep, puzzleFlag, quicksandReturn, switchToggle } from '../../../src/core/world/puzzles';
import { ROD_METHOD, type FishingRod } from '../../../src/core/world/encounters';
import { eventById, eventCondition, eventsFor, rivalTrainerId, type StoryData, type StoryEvent, type StoryStep } from '../../../src/core/world/story';
import type { GameState } from '../../../src/state/game-state';
import { worldFlag, type MapPoint } from '../../../src/state/world';

/** Ce que le planificateur peut demander de faire, une action à la fois. */
export type MoveKind =
  /** Un pas (glissades, passages et sauts compris). */
  | 'walk'
  /** Déferlante face à l'eau. */
  | 'surf'
  /** Fauchage de l'arbuste, puis un pas. */
  | 'cut'
  /** Poussée d'un rocher. */
  | 'push'
  /** Actionner un levier. */
  | 'switch'
  /** Repasser la porte où l'on se tient. */
  | 'bump'
  /** Parler à qui fait voyager (téléphérique, métro, garde du Safari). */
  | 'ride';

export interface Move {
  kind: MoveKind;
  dir: Dir;
}

export type TargetKind = 'npc' | 'trainer' | 'item' | 'hidden' | 'static' | 'starter' | 'hunt' | 'zone' | 'event';

export interface Target {
  kind: TargetKind;
  map: string;
  /** Direction du regard pour agir (null : il suffit d'arriver). */
  dir: Dir | null;
  /** Objet de la carte, scène, ou « zone:méthode ». */
  id: string;
  obj: MapObject | null;
  /** Niveau du combat (0 : sans combat). */
  level: number;
}

export interface Plan {
  target: Target;
  moves: Move[];
}

/** État d'une salle à mécanismes pendant qu'on y est. */
interface Room {
  on: string[];
  plates: Record<string, number>;
  boulders: Record<string, Point>;
}

/** Ce qui a changé sur la carte en cours depuis qu'on y est entré (oublié quand on en sort). */
export interface Visit {
  plates: Record<string, number>;
  boulders: Record<string, Point>;
  /** PNJ et dresseurs qui ont bougé. */
  moved: Record<string, Point>;
}

export const emptyVisit = (): Visit => ({ plates: {}, boulders: {}, moved: {} });

export interface Node extends Point {
  map: string;
  mode: TravelMode;
  /** Retour des intérieurs génériques. */
  ret: MapPoint | null;
  room: Room | null;
  /** Encore dans la carte de départ, sans en être sorti. */
  here: boolean;
}

export interface PlannerWorld {
  map(id: string): WorldMapData;
  zone(id: string): EncounterZoneData | undefined;
  story: StoryData;
}

const BLOCKING = new Set<MapObject['type']>(['npc', 'trainer', 'static', 'blocker', 'boulder', 'item', 'starter', 'pc', 'sign', 'bed', 'switch']);
const FOSSIL_ITEMS = ['dome_fossil', 'jaw_fossil', 'old_amber'];
export const PENSION_GEM_FLAG = 'pension:gem';
export const CONTEST_FLAG = 'contest:won';
/** Niveau de l'as des Champions, puis de la Ligue : sert à affronter les dresseurs dans un ordre naturel. */
const LEVEL_CAPS = [14, 20, 26, 31, 37, 43, 48, 53, 66];

/**
 * Rocher sur sol ferme : on n'explore que ses positions proches du départ (cela suffit à dégager un
 * passage). Sur la glace, où l'énigme demande de le pousser loin, toutes ses positions comptent.
 */
const BOULDER_RADIUS = 3;

export interface PlannerOptions {
  /** Toutes les positions des rochers, partout (recherche de pièges sur une seule carte). */
  allBoulders?: boolean;
  /** Faux : ni dresseurs facultatifs, ni objets au sol (histoire seule). */
  optional?: boolean;
  /** Zones déjà explorées (« zone:méthode »). */
  hunted?: ReadonlySet<string>;
  /** Cibles à ignorer (déjà tentées). */
  skip?: ReadonlySet<string>;
}

export const targetKey = (t: Pick<Target, 'kind' | 'map' | 'id'>): string => `${t.kind}|${t.map}|${t.id}`;

interface Prepared {
  ctx: (mode: TravelMode) => MoveContext;
  model: WorldMapData;
  visible: (o: MapObject) => boolean;
  at: (x: number, y: number) => MapObject | undefined;
}

export class Planner {
  readonly cond: ConditionState;
  private readonly prepared = new Map<string, Prepared>();
  private readonly fields = new Map<FieldUse, boolean>();
  private readonly hasBoots: boolean;

  constructor(
    private readonly world: PlannerWorld,
    private readonly state: GameState,
    private readonly visit: Visit = emptyVisit(),
    private readonly options: PlannerOptions = {},
  ) {
    this.cond = conditionStateOf(state);
    this.hasBoots = (state.bag['fireproof_boots'] ?? 0) > 0;
  }

  holds(condition: string | null | undefined): boolean {
    return checkCondition(this.cond, condition);
  }

  eventReady(event: StoryEvent | undefined): boolean {
    return Boolean(event && this.holds(eventCondition(event)));
  }

  /** DE en poche, badge obtenu, et un Pokémon déjà capturé qui peut l'apprendre. */
  canField(use: FieldUse): boolean {
    let ok = this.fields.get(use);
    if (ok === undefined) {
      const machine = fieldMachine(use);
      ok =
        (this.state.bag[machine.id] ?? 0) > 0 &&
        hasBadge(this.state.player.badges, machine.field?.badge ?? 0) &&
        this.state.codex.caught.some((s) => getCreature(s).machines.includes(machine.id));
      this.fields.set(use, ok);
    }
    return ok;
  }

  // --- Cartes ----------------------------------------------------------------------------------------

  private roomOf(map: WorldMapData, here: boolean): Room | null {
    const boulders = map.objects.filter((o) => o.type === 'boulder');
    const groups = new Set(map.objects.flatMap((o) => (o.type === 'switch' || o.type === 'plate' ? [o.group] : [])));
    if (boulders.length === 0 && groups.size === 0) return null;
    return {
      on: [...groups].filter((g) => this.state.flags[puzzleFlag(map.id, g)] === true).sort(),
      plates: here ? { ...this.visit.plates } : {},
      boulders: Object.fromEntries(boulders.map((b) => [b.id, (here ? this.visit.boulders[b.id] : undefined) ?? { x: b.x, y: b.y }])),
    };
  }

  private roomKey(room: Room | null): string {
    if (!room) return '';
    const plates = Object.entries(room.plates).filter(([, n]) => n > 0).map(([g, n]) => `${g}${n}`).join('+');
    return `${room.on.join('+')}/${plates}/${Object.values(room.boulders).map((b) => `${b.x},${b.y}`).join(';')}`;
  }

  private prepare(node: Pick<Node, 'map' | 'room' | 'here'>): Prepared {
    const boulders = node.room ? Object.values(node.room.boulders).map((b) => `${b.x},${b.y}`).join(';') : '';
    const key = `${node.map}|${node.room?.on.join('+') ?? ''}|${boulders}|${node.here}`;
    const cached = this.prepared.get(key);
    if (cached) return cached;
    const source = this.world.map(node.map);
    const cond: ConditionState = {
      ...this.cond,
      flags: { ...this.cond.flags },
    };
    if (node.room) {
      for (const o of source.objects) if (o.type === 'switch' || o.type === 'plate') (cond.flags as Record<string, boolean>)[puzzleFlag(source.id, o.group)] = node.room.on.includes(o.group);
    }
    const model: WorldMapData = { ...source, tiles: [...source.tiles] };
    applyOverlays(model, source.tiles, (c) => checkCondition(cond, c));
    const flags = this.state.flags;
    const visible = (o: MapObject): boolean => {
      if (o.showIf && !checkCondition(cond, o.showIf)) return false;
      switch (o.type) {
        case 'item':
        case 'hidden':
          return !flags[worldFlag.picked(source.id, o.id)];
        case 'static':
          return !flags[worldFlag.statique(source.id, o.id)];
        case 'starter':
          return flags.starter === undefined;
        case 'blocker':
          return !checkCondition(cond, o.unless);
        default:
          return true;
      }
    };
    const placed = new Map<string, MapObject>();
    for (const o of source.objects) {
      if (!BLOCKING.has(o.type) || !visible(o)) continue;
      const p = (node.here ? this.visit.moved[o.id] : undefined) ?? node.room?.boulders[o.id] ?? o;
      if (!placed.has(`${p.x},${p.y}`)) placed.set(`${p.x},${p.y}`, o);
    }
    const occupied = (x: number, y: number) => placed.has(`${x},${y}`);
    const contexts = new Map<TravelMode, MoveContext>();
    const prepared: Prepared = {
      model,
      visible,
      at: (x, y) => placed.get(`${x},${y}`),
      ctx: (mode) => {
        let c = contexts.get(mode);
        if (!c) {
          c = { map: model, mode, hasBoots: this.hasBoots, occupied };
          contexts.set(mode, c);
        }
        return c;
      },
    };
    this.prepared.set(key, prepared);
    return prepared;
  }

  // --- Mouvements ---------------------------------------------------------------------------------------

  start(map: string, pos: Point, mode: TravelMode): Node {
    return { map, x: pos.x, y: pos.y, mode, ret: this.state.world.returnTo, room: this.roomOf(this.world.map(map), true), here: true };
  }

  key(n: Node): string {
    const ret = this.world.map(n.map).generic && n.ret ? `@${n.ret.map},${n.ret.x},${n.ret.y}` : '';
    return `${n.map},${n.x},${n.y},${n.mode === 'surf' ? 's' : 'w'}${n.here ? 'h' : ''}${ret}|${this.roomKey(n.room)}`;
  }

  private enter(from: Node, map: string, at: Point, ret = from.ret): Node {
    const model = this.world.map(map);
    const mode: TravelMode = behaviorAt(model, at.x, at.y) === 'water' ? 'surf' : 'walk';
    return { map, x: at.x, y: at.y, mode, ret, room: this.roomOf(model, false), here: false };
  }

  private warp(node: Node, warp: Extract<MapObject, { type: 'warp' }>): Node | null {
    if (warp.to === RETURN_WARP) return node.ret ? this.enter(node, node.ret.map, node.ret) : null;
    const model = this.world.map(warp.to);
    const arrival = warpById(model, warp.toWarp);
    if (!arrival) return null;
    return this.enter(node, warp.to, arrival, model.generic ? { map: node.map, x: warp.x, y: warp.y } : node.ret);
  }

  private warpAt(p: Prepared, x: number, y: number) {
    return p.model.objects.find((o): o is Extract<MapObject, { type: 'warp' }> => o.type === 'warp' && o.x === x && o.y === y && p.visible(o));
  }

  /** Arrivée sur une case : passages, glissades, courants, sables mouvants, dalles (comme afterStep). */
  private land(node: Node, p: Prepared, at: Point, mode: TravelMode, dir: Dir): Node | null {
    let cur: Node = { ...node, x: at.x, y: at.y, mode };
    for (let guard = 0; guard < 65; guard++) {
      const w = this.warpAt(p, cur.x, cur.y);
      if (w) return this.warp(cur, w);
      const ctx = p.ctx(cur.mode);
      const next = slideNext(ctx, cur, dir) ?? windPush(ctx, cur)?.to ?? null;
      if (!next) break;
      cur = { ...cur, x: next.x, y: next.y };
    }
    if (behaviorAt(p.model, cur.x, cur.y) === 'quicksand') {
      const back = quicksandReturn(p.model);
      return back ? this.enter(cur, cur.map, back) : cur;
    }
    const plate = cur.room ? plateAt(p.model, cur.x, cur.y) : undefined;
    if (plate && cur.room && !cur.room.on.includes(plate.group)) {
      const r = plateStep(cur.room.plates[plate.group] ?? 0, plate.order, platesOf(p.model, plate.group).length);
      cur = {
        ...cur,
        room: {
          ...cur.room,
          plates: { ...cur.room.plates, [plate.group]: r.result === 'done' ? 0 : r.progress },
          on: r.result === 'done' ? [...cur.room.on, plate.group].sort() : cur.room.on,
        },
      };
    }
    return cur;
  }

  private crossEdge(node: Node, dir: Dir): Node | null {
    const conn = this.world.map(node.map).connections[dir];
    if (!conn) return null;
    const target = this.world.map(conn.map);
    const at =
      dir === 'left'
        ? { x: target.width - 1, y: node.y + conn.offset }
        : dir === 'right'
          ? { x: 0, y: node.y + conn.offset }
          : dir === 'up'
            ? { x: node.x + conn.offset, y: target.height - 1 }
            : { x: node.x + conn.offset, y: 0 };
    if (!inBounds(target, at.x, at.y)) return null;
    const next = this.enter(node, conn.map, at);
    return this.land(next, this.prepare(next), at, next.mode, dir);
  }

  /** Tout ce que le joueur peut faire depuis une case pour se déplacer. */
  successors(node: Node): Array<{ move: Move; next: Node }> {
    const p = this.prepare(node);
    const out: Array<{ move: Move; next: Node }> = [];
    const add = (kind: MoveKind, dir: Dir, next: Node | null) => {
      if (next) out.push({ move: { kind, dir }, next });
    };
    const here = this.warpAt(p, node.x, node.y);
    for (const dir of DIRS) {
      const { dx, dy } = DELTA[dir];
      const ahead = { x: node.x + dx, y: node.y + dy };
      const step = tryStep(p.ctx(node.mode), node, dir);
      if (step.kind === 'exit') add('walk', dir, this.crossEdge(node, dir));
      else if (step.kind === 'move') add('walk', dir, this.land(node, p, step.to, step.mode, dir));
      else if (step.kind === 'jump') add('walk', dir, this.land(node, p, step.to, 'walk', dir));
      else if (step.reason === 'water') {
        if (this.canField('surf') && !p.at(ahead.x, ahead.y)) add('surf', dir, { ...node, ...ahead, mode: 'surf' });
      } else if (step.reason === 'cut') {
        if (this.canField('cut')) add('cut', dir, { ...node, ...ahead });
      } else if (step.reason === 'edge' || step.reason === 'solid') {
        const behind = behaviorAt(p.model, node.x - dx, node.y - dy);
        if (here && isStandable(behind)) add('bump', dir, this.warp(node, here));
      } else if (step.reason === 'occupied') {
        const obj = p.at(ahead.x, ahead.y);
        if (obj?.type === 'boulder' && node.room && this.canField('strength')) {
          const to = boulderTarget(p.ctx('walk'), ahead, dir);
          if (to && this.boulderAllowed(p.model, obj, to)) add('push', dir, { ...node, room: { ...node.room, boulders: { ...node.room.boulders, [obj.id]: to } } });
        } else if (obj?.type === 'switch' && node.room) {
          const on = switchToggle(obj, node.room.on.includes(obj.group));
          if (on !== null) {
            const list = on ? [...node.room.on, obj.group].sort() : node.room.on.filter((g) => g !== obj.group);
            add('switch', dir, { ...node, room: { ...node.room, on: list } });
          }
        }
      }
      const talk = this.facing(p, node, dir);
      if (talk?.type === 'npc') add('ride', dir, this.ride(node, talk));
    }
    return out;
  }

  private readonly icy = new Map<string, boolean>();

  private boulderAllowed(map: WorldMapData, home: Point, to: Point): boolean {
    if (this.options.allBoulders || Math.abs(to.x - home.x) + Math.abs(to.y - home.y) <= BOULDER_RADIUS) return true;
    let ice = this.icy.get(map.id);
    if (ice === undefined) {
      ice = map.tiles.some((_, i) => behaviorAt(map, i % map.width, Math.floor(i / map.width)) === 'ice');
      this.icy.set(map.id, ice);
    }
    return ice;
  }

  /** Objet auquel on s'adresse dans une direction (par-dessus un comptoir s'il le faut). */
  private facing(p: Prepared, node: Point, dir: Dir): MapObject | undefined {
    const { dx, dy } = DELTA[dir];
    const direct = p.at(node.x + dx, node.y + dy);
    if (direct) return direct;
    if (behaviorAt(p.model, node.x + dx, node.y + dy) === 'counter') return p.at(node.x + 2 * dx, node.y + 2 * dy);
    return undefined;
  }

  private ride(node: Node, npc: Extract<MapObject, { type: 'npc' }>): Node | null {
    const script = npc.script;
    if (script?.kind === 'cableCar') {
      if (script.pass && (this.state.bag[script.pass] ?? 0) <= 0) return null;
      const arrival = warpById(this.world.map(script.to), script.toWarp);
      return arrival ? this.enter(node, script.to, { x: arrival.x, y: arrival.y - 1 }) : null;
    }
    if (script?.kind === 'safari') {
      const entry = warpById(this.world.map('reserve-safari'), 'entree');
      return entry ? this.enter(node, 'reserve-safari', { x: entry.x, y: entry.y - 1 }) : null;
    }
    return null;
  }

  // --- Cibles --------------------------------------------------------------------------------------------

  /** Une scène répétable changerait-elle la partie (cadeau, drapeau, combat) ? */
  private changes(steps: readonly StoryStep[]): boolean {
    const { flags, bag } = this.state;
    return steps.some((s) => {
      if ('battle' in s) return !flags[worldFlag.beaten(s.rival ? rivalTrainerId(s.battle, Number(flags.starter ?? 1)) : s.battle)];
      if ('flag' in s) return flags[s.flag] !== (s.value ?? true);
      if ('unflag' in s) return flags[s.unflag] !== undefined;
      if ('give' in s) return (bag[s.give] ?? 0) === 0;
      if ('badge' in s) return !this.state.player.badges.includes(s.badge);
      if ('teleport' in s || 'starterGems' in s) return true;
      if ('if' in s) return this.changes(this.holds(s.if) ? s.then : (s.else ?? []));
      if ('choose' in s) return this.changes(s.yes);
      if ('run' in s) return this.changes(eventById(this.world.story, s.run)?.steps ?? []);
      return false;
    });
  }

  private npcUseful(map: string, npc: Extract<MapObject, { type: 'npc' }>): boolean {
    const { state } = this;
    const script = npc.script;
    if (!script || state.flags[worldFlag.gift(map, npc.id)]) return false;
    switch (script.kind) {
      case 'gift':
      case 'giftCreature':
        return this.holds(script.requires);
      case 'trade':
        return state.codex.caught.includes(script.wants);
      case 'questGift':
        return state.codex.caught.includes(script.needsSpecies);
      case 'sellCreature':
        return this.options.optional !== false && state.player.money >= script.price;
      case 'fossil':
        return FOSSIL_ITEMS.some((id) => (state.bag[id] ?? 0) > 0);
      case 'pension':
        if (state.flags[PENSION_GEM_FLAG]) return false;
        return state.world.pension.creature ? pensionGemEarned(state.world.pension) : state.party.length >= 2;
      case 'bikeShop':
        return (state.bag['bike_voucher'] ?? 0) > 0 && (state.bag['bicycle'] ?? 0) === 0;
      case 'event': {
        const event = eventById(this.world.story, script.event);
        return Boolean(event && this.eventReady(event) && (!event.repeat || this.changes(event.steps)));
      }
      // Post-game : chaque revanche une fois, un défi de la Ligue revanche, une ascension de la Tour.
      case 'rematch': {
        const id = script.rival ? rivalTrainerId(script.trainer, Number(state.flags.starter ?? 1)) : script.trainer;
        return this.options.optional !== false && rematchWins(state.flags, id) === 0;
      }
      case 'league':
        return this.options.optional !== false && !leagueRunning(state.flags) && leagueWins(state.flags) === 0;
      case 'tower':
        return this.options.optional !== false && towerBest(state.flags) === 0;
      default:
        return false;
    }
  }

  private trainerReady(id: string): boolean {
    const flags = this.state.flags;
    return !flags[worldFlag.beaten(id)] && getTrainer(id).requires.every((r) => flags[worldFlag.beaten(r)]);
  }

  private huntsAt(p: Prepared, node: Node): Array<{ id: string; dir: Dir | null }> {
    const zone = p.model.encounters ? this.world.zone(p.model.encounters) : undefined;
    if (!zone) return [];
    const out: Array<{ id: string; dir: Dir | null }> = [];
    const offer = (method: EncounterTableMethod, dir: Dir | null) => {
      const id = `${zone.id}:${method}`;
      if (zone.tables[method]?.length && !this.options.hunted?.has(id)) out.push({ id, dir });
    };
    const method = encounterMethodAt(p.model, node, node.mode);
    if (method) offer(method === 'grass' && zone.tables.safari ? 'safari' : method, null);
    for (const dir of DIRS) {
      if (behaviorAt(p.model, node.x + DELTA[dir].dx, node.y + DELTA[dir].dy) !== 'water') continue;
      for (const rod of Object.keys(ROD_METHOD) as FishingRod[]) if ((this.state.bag[rod] ?? 0) > 0) offer(ROD_METHOD[rod], dir);
    }
    return out;
  }

  /** Ce qu'il y a d'utile à faire en se tenant sur cette case. */
  targetsAt(node: Node): Target[] {
    const p = this.prepare(node);
    const out: Target[] = [];
    const optional = this.options.optional !== false;
    const add = (kind: TargetKind, id: string, dir: Dir | null, obj: MapObject | null, level = 0) => {
      const target: Target = { kind, map: node.map, dir, id, obj, level };
      if (!this.options.skip?.has(targetKey(target))) out.push(target);
    };
    if (!node.here) {
      for (const e of eventsFor(this.world.story, 'enter', node.map)) if (this.eventReady(e)) add('event', e.id, null, null);
      for (const e of eventsFor(this.world.story, 'auto', node.map)) if (this.eventReady(e)) add('event', e.id, null, null);
    }
    for (const o of p.model.objects) {
      if (o.type !== 'trigger' || !p.visible(o)) continue;
      if (node.x < o.x || node.x >= o.x + o.w || node.y < o.y || node.y >= o.y + o.h) continue;
      if (this.eventReady(eventById(this.world.story, o.event))) add('zone', o.event, null, o);
    }
    for (const h of this.huntsAt(p, node)) add('hunt', h.id, h.dir, null);
    for (const dir of DIRS) {
      const front = { x: node.x + DELTA[dir].dx, y: node.y + DELTA[dir].dy };
      const o = this.facing(p, node, dir);
      if (!o) {
        if (!optional || (this.state.bag['item_finder'] ?? 0) <= 0) continue;
        const hidden = p.model.objects.find((h) => h.type === 'hidden' && h.x === front.x && h.y === front.y && p.visible(h));
        if (hidden) add('hidden', hidden.id, dir, hidden);
        continue;
      }
      if (o.type === 'npc' && this.npcUseful(node.map, o)) add('npc', o.id, dir, o);
      else if (o.type === 'item' && optional) add('item', o.id, dir, o);
      else if (o.type === 'starter') add('starter', o.id, dir, o);
      else if (o.type === 'static' && (!o.asleep || (this.state.bag['summit_flute'] ?? 0) > 0)) add('static', o.id, dir, o, o.level);
      else if (o.type === 'trainer' && this.trainerReady(o.trainer)) {
        const t = getTrainer(o.trainer);
        if (optional || t.ai === 'champion') add('trainer', o.trainer, dir, o, Math.max(...t.team.map((m) => m.level)));
      } else if (o.type === 'trainer' && optional && this.state.flags.postgame && getTrainer(o.trainer).rematch) {
        // Tournée des Champions : un Champion déjà battu reprend le combat.
        const id = getTrainer(o.trainer).rematch!;
        if (rematchWins(this.state.flags, id) === 0) add('trainer', id, dir, o, Math.max(...getTrainer(id).team.map((m) => m.level)));
      }
    }
    return out;
  }

  /** 1 : tout de suite ; 2 : le Champion du moment ; 3 : plus tard si possible. */
  private tier(t: Target): number {
    const cap = LEVEL_CAPS[Math.min(this.state.player.badges.filter((b) => b <= 8).length, LEVEL_CAPS.length - 1)]!;
    if (this.state.flags.postgame || t.level < cap) return 1;
    return t.level === cap ? 2 : 3;
  }

  /** Chemin vers la cible la plus proche (parmi les plus naturelles), ou null s'il ne reste rien à faire. */
  next(from: Node, maxNodes = 600_000): Plan | null {
    const parents = new Map<string, { prev: string; move: Move } | null>([[this.key(from), null]]);
    const queue: Node[] = [from];
    const best: Array<{ target: Target; key: string } | undefined> = [];
    const pathTo = (key: string): Move[] => {
      const moves: Move[] = [];
      for (let k = parents.get(key); k; k = parents.get(k.prev)) moves.push(k.move);
      return moves.reverse();
    };
    for (let i = 0; i < queue.length; i++) {
      const node = queue[i]!;
      const key = this.key(node);
      for (const target of this.targetsAt(node)) {
        const tier = this.tier(target);
        if (tier === 1) return { target, moves: pathTo(key) };
        best[tier] ??= { target, key };
      }
      for (const { move, next } of this.successors(node)) {
        const k = this.key(next);
        if (parents.has(k)) continue;
        if (parents.size >= maxNodes) throw new Error(`Exploration trop vaste depuis ${from.map}`);
        parents.set(k, { prev: key, move });
        queue.push(next);
      }
    }
    const found = best.find((b) => b !== undefined);
    return found ? { target: found.target, moves: pathTo(found.key) } : null;
  }

  /**
   * Pièges : cases accessibles d'où l'on ne peut plus rejoindre une ville.
   * Retourne la première case trouvée pour chaque carte. Avec `only`, on ne cherche que dans cette
   * carte : en sortir suffit.
   */
  traps(from: Node, only?: string): Node[] {
    const nodes = new Map<string, Node>([[this.key(from), from]]);
    const back = new Map<string, string[]>();
    const queue: Node[] = [from];
    const safe: string[] = [];
    for (let i = 0; i < queue.length; i++) {
      const node = queue[i]!;
      const key = this.key(node);
      if (only ? node.map !== only : this.world.map(node.map).kind === 'city') {
        safe.push(key);
        if (only) continue;
      }
      for (const { next } of this.successors(node)) {
        const k = this.key(next);
        const list = back.get(k);
        if (list) list.push(key);
        else back.set(k, [key]);
        if (nodes.has(k)) continue;
        nodes.set(k, next);
        queue.push(next);
      }
    }
    const ok = new Set(safe);
    for (let i = 0; i < safe.length; i++) {
      for (const prev of back.get(safe[i]!) ?? []) {
        if (ok.has(prev)) continue;
        ok.add(prev);
        safe.push(prev);
      }
    }
    const trapped = new Map<string, Node>();
    for (const [key, node] of nodes) if (!ok.has(key) && !trapped.has(node.map)) trapped.set(node.map, node);
    return [...trapped.values()];
  }

  /** Cartes accessibles depuis une case, sans rien faire d'autre que marcher. */
  reachableMaps(from: Node): Set<string> {
    const seen = new Set([this.key(from)]);
    const maps = new Set<string>([from.map]);
    const queue: Node[] = [from];
    for (let i = 0; i < queue.length; i++) {
      for (const { next } of this.successors(queue[i]!)) {
        const k = this.key(next);
        if (seen.has(k)) continue;
        seen.add(k);
        maps.add(next.map);
        queue.push(next);
      }
    }
    return maps;
  }
}

/** Les DE qu'un Pokémon peut apprendre (pour composer une équipe de voyage). */
export const fieldMachineIds = (): string[] => MACHINES.filter((m) => m.kind === 'field').map((m) => m.id);

