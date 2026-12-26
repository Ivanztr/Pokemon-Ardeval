/**
 * Énigmes des arènes (phase 7) : logique pure, testée sans Phaser.
 *
 * - Leviers, fleurs, interrupteurs (objets « switch ») : basculent un drapeau d'énigme
 *   « pz:<carte>:<groupe> », gardé dans la sauvegarde.
 * - Tuiles conditionnelles (calques « overlays » des cartes) : pont de lianes, barrière électrique,
 *   plateforme au-dessus de la lave… posées quand leur condition est vraie.
 * - Dalles gravées (objets « plate ») : à fouler dans l'ordre ; une erreur remet tout à zéro, la
 *   dernière pose le drapeau du groupe.
 * - Sables mouvants : on s'enfonce et l'on revient à l'entrée de la salle.
 * - Un solveur parcourt tous les états (position, drapeaux, dalles, rochers) pour vérifier qu'une
 *   salle se résout, et qu'elle ne se résout pas sans ses mécanismes.
 */
import { checkCondition, type ConditionState } from './conditions';
import { DELTA, DIRS, type Dir, type Point } from './geometry';
import { behaviorAt, inBounds, warpById, type MapObject, type WorldMapData } from './map-model';
import { boulderTarget, slideNext, tryStep, windPush, type MoveContext } from './movement';
import { tileIndexOfKind } from './tiles';

export const PUZZLE_FLAG_PREFIX = 'pz:';

export const puzzleFlag = (map: string, group: string): string => `${PUZZLE_FLAG_PREFIX}${map}:${group}`;

/** Tuile voulue pour chaque case touchée par un calque conditionnel (index de case → index de tuile). */
export function overlayTiles(map: WorldMapData, base: readonly number[], holds: (cond: string) => boolean): Map<number, number> {
  const out = new Map<number, number>();
  for (const o of map.overlays) for (const c of o.cells) out.set(c.y * map.width + c.x, base[c.y * map.width + c.x] ?? 0);
  for (const o of map.overlays) {
    if (!holds(o.if)) continue;
    const index = tileIndexOfKind(o.tile);
    if (index === undefined) continue;
    for (const c of o.cells) out.set(c.y * map.width + c.x, index);
  }
  return out;
}

/** Applique les calques sur `map.tiles` (en place) ; retourne les cases changées. */
export function applyOverlays(map: WorldMapData, base: readonly number[], holds: (cond: string) => boolean): Array<Point & { index: number }> {
  const changed: Array<Point & { index: number }> = [];
  for (const [i, index] of overlayTiles(map, base, holds)) {
    if (map.tiles[i] === index) continue;
    map.tiles[i] = index;
    changed.push({ x: i % map.width, y: Math.floor(i / map.width), index });
  }
  return changed;
}

export type PlateResult = 'ok' | 'done' | 'wrong';

/** Une dalle foulée : la bonne fait avancer (la dernière termine), une mauvaise remet à zéro. */
export function plateStep(progress: number, order: number, count: number): { progress: number; result: PlateResult } {
  if (order !== progress + 1) return { progress: 0, result: 'wrong' };
  const next = progress + 1;
  return { progress: next, result: next >= count ? 'done' : 'ok' };
}

export type PlateObject = Extract<MapObject, { type: 'plate' }>;
export type SwitchObject = Extract<MapObject, { type: 'switch' }>;

export function platesOf(map: WorldMapData, group: string): PlateObject[] {
  return map.objects.filter((o): o is PlateObject => o.type === 'plate' && o.group === group).sort((a, b) => a.order - b.order);
}

export function plateAt(map: WorldMapData, x: number, y: number): PlateObject | undefined {
  return map.objects.find((o): o is PlateObject => o.type === 'plate' && o.x === x && o.y === y);
}

/** Groupes d'énigme d'une carte (leviers et dalles). */
export function puzzleGroups(map: WorldMapData): Set<string> {
  const groups = new Set<string>();
  for (const o of map.objects) if (o.type === 'switch' || o.type === 'plate') groups.add(o.group);
  return groups;
}

/** Retour après les sables mouvants : le passage « sortie » de la salle, sinon son premier passage. */
export function quicksandReturn(map: WorldMapData): Point | null {
  const exit = warpById(map, 'sortie') ?? map.objects.find((o) => o.type === 'warp');
  return exit ? { x: exit.x, y: exit.y } : null;
}

/** Action d'un levier : nouvel état de son drapeau, ou null s'il ne bouge plus (`once` déjà fait). */
export function switchToggle(sw: SwitchObject, on: boolean): boolean | null {
  if (sw.once && on) return null;
  return !on;
}

// --- Solveur -----------------------------------------------------------------------------------

/** Objets qui occupent leur case (comme map-objects.ts). Les dalles et déclencheurs non. */
const BLOCKING = new Set<MapObject['type']>(['npc', 'trainer', 'static', 'blocker', 'boulder', 'item', 'starter', 'pc', 'sign', 'bed', 'switch']);

export interface ExploreOptions {
  /** Bottes Ignifugées (roche brûlante). */
  boots?: boolean;
  /** Poussée active (rochers). */
  strength?: boolean;
  /** false : leviers et dalles inertes (pour prouver qu'une énigme est nécessaire). */
  mechanisms?: boolean;
  /** Drapeaux d'histoire supposés posés, en plus des drapeaux d'énigme. */
  flags?: Record<string, boolean>;
  badges?: number[];
  /** Garde-fou sur le nombre d'états. */
  maxStates?: number;
}

export interface ExploreResult {
  /** Cases où l'on peut se tenir (« x,y »). */
  cells: Set<string>;
  /** Drapeaux d'énigme qu'on peut poser. */
  flagsReached: Set<string>;
  states: number;
  /** true si le garde-fou a coupé l'exploration. */
  truncated: boolean;
}

interface State {
  pos: Point;
  on: string[];
  plates: Record<string, number>;
  boulders: Point[];
}

const keyOf = (s: State): string =>
  `${s.pos.x},${s.pos.y}|${s.on.join('+')}|${Object.entries(s.plates)
    .filter(([, n]) => n > 0)
    .map(([g, n]) => `${g}=${n}`)
    .sort()
    .join('+')}|${s.boulders.map((b) => `${b.x},${b.y}`).join(';')}`;

/** Parcourt tous les états accessibles depuis `start` (le plus souvent le passage d'entrée). */
export function explorePuzzle(source: WorldMapData, start: Point, opts: ExploreOptions = {}): ExploreResult {
  const mechanisms = opts.mechanisms ?? true;
  const maxStates = opts.maxStates ?? 400_000;
  const base = [...source.tiles];
  const boulderIds = source.objects.filter((o) => o.type === 'boulder').map((o) => o.id);
  const groupFlag = (g: string) => puzzleFlag(source.id, g);
  const plateCount = new Map<string, number>();
  for (const o of source.objects) if (o.type === 'plate') plateCount.set(o.group, (plateCount.get(o.group) ?? 0) + 1);

  const condState = (on: readonly string[]): ConditionState => ({
    badges: opts.badges ?? [1, 2, 3, 4, 5, 6, 7, 8],
    bag: {},
    flags: { ...(opts.flags ?? {}), ...Object.fromEntries(on.map((g) => [groupFlag(g), true])) },
    caught: 0,
    partySpecies: [],
  });

  // Carte de travail : les calques et les rochers changent selon l'état.
  const work: WorldMapData = { ...source, tiles: [...base] };
  const prepare = (s: State) => {
    const cond = condState(s.on);
    work.tiles = [...base];
    applyOverlays(work, base, (c) => checkCondition(cond, c));
    const visible = (o: MapObject) => {
      if (o.showIf && !checkCondition(cond, o.showIf)) return false;
      if (o.type === 'blocker') return !checkCondition(cond, o.unless);
      return true;
    };
    const blocked = new Set<string>();
    for (const o of source.objects) if (BLOCKING.has(o.type) && o.type !== 'boulder' && visible(o)) blocked.add(`${o.x},${o.y}`);
    for (const b of s.boulders) blocked.add(`${b.x},${b.y}`);
    const ctx: MoveContext = { map: work, mode: 'walk', hasBoots: opts.boots ?? true, occupied: (x, y) => blocked.has(`${x},${y}`) };
    return { ctx, visible };
  };

  const startState: State = {
    pos: start,
    on: [],
    plates: {},
    boulders: boulderIds.map((id) => {
      const o = source.objects.find((b) => b.id === id)!;
      return { x: o.x, y: o.y };
    }),
  };
  const seen = new Set<string>([keyOf(startState)]);
  const queue: State[] = [startState];
  const cells = new Set<string>();
  const flagsReached = new Set<string>();
  let truncated = false;

  const push = (s: State) => {
    const k = keyOf(s);
    if (seen.has(k)) return;
    if (seen.size >= maxStates) {
      truncated = true;
      return;
    }
    seen.add(k);
    queue.push(s);
  };

  /** Après un pas : passages internes, glissades et courants, sables mouvants, dalles. */
  const land = (s: State, at: Point, dir: Dir, ctx: MoveContext): State | null => {
    let pos = at;
    const sameMapWarp = (p: Point): Point | null | 'exit' => {
      const w = source.objects.find((o) => o.type === 'warp' && o.x === p.x && o.y === p.y);
      if (!w || w.type !== 'warp') return null;
      if (w.to !== source.id) return 'exit';
      const arrival = warpById(source, w.toWarp);
      return arrival ? { x: arrival.x, y: arrival.y } : 'exit';
    };
    let warp = sameMapWarp(pos);
    if (warp === 'exit') return null;
    if (warp) pos = warp;
    else {
      for (let guard = 0; guard < 64; guard++) {
        const next = slideNext(ctx, pos, dir) ?? windPush(ctx, pos)?.to ?? null;
        if (!next) break;
        pos = next;
        warp = sameMapWarp(pos);
        if (warp === 'exit') return null;
        if (warp) {
          pos = warp;
          break;
        }
      }
    }
    let plates = s.plates;
    let on = s.on;
    if (behaviorAt(work, pos.x, pos.y) === 'quicksand') {
      const back = quicksandReturn(source);
      if (back) pos = back;
      plates = {};
    } else if (mechanisms) {
      const plate = plateAt(source, pos.x, pos.y);
      if (plate && !on.includes(plate.group)) {
        const r = plateStep(plates[plate.group] ?? 0, plate.order, plateCount.get(plate.group) ?? 0);
        plates = { ...plates, [plate.group]: r.result === 'done' ? 0 : r.progress };
        if (r.result === 'done') on = [...on, plate.group].sort();
      }
    }
    return { ...s, pos, plates, on };
  };

  while (queue.length > 0) {
    const s = queue.shift()!;
    cells.add(`${s.pos.x},${s.pos.y}`);
    for (const g of s.on) flagsReached.add(groupFlag(g));
    const { ctx, visible } = prepare(s);
    for (const dir of DIRS) {
      const out = tryStep(ctx, s.pos, dir);
      if (out.kind === 'move') {
        const next = land(s, out.to, dir, ctx);
        if (next) push(next);
      } else if (out.kind === 'jump') {
        const next = land(s, out.to, dir, ctx);
        if (next) push(next);
      } else if (out.kind === 'blocked' && out.reason === 'occupied') {
        const ahead = { x: s.pos.x + DELTA[dir].dx, y: s.pos.y + DELTA[dir].dy };
        const bi = s.boulders.findIndex((b) => b.x === ahead.x && b.y === ahead.y);
        if (bi >= 0 && opts.strength !== false) {
          const target = boulderTarget(ctx, ahead, dir);
          if (target) push({ ...s, boulders: s.boulders.map((b, i) => (i === bi ? target : b)) });
          continue;
        }
        if (!mechanisms) continue;
        const sw = source.objects.find((o): o is SwitchObject => o.type === 'switch' && o.x === ahead.x && o.y === ahead.y && visible(o));
        if (sw) {
          const next = switchToggle(sw, s.on.includes(sw.group));
          if (next === null) continue;
          const on = next ? [...s.on, sw.group].sort() : s.on.filter((g) => g !== sw.group);
          push({ ...s, on });
        }
      }
    }
  }
  return { cells, flagsReached, states: seen.size, truncated };
}

/** Une case voisine de `p` (où l'on peut parler à un dresseur ou au Champion) est-elle atteinte ? */
export function nextTo(result: ExploreResult, map: WorldMapData, p: Point): boolean {
  return DIRS.some((d) => {
    const q = { x: p.x + DELTA[d].dx, y: p.y + DELTA[d].dy };
    return inBounds(map, q.x, q.y) && result.cells.has(`${q.x},${q.y}`);
  });
}
