/**
 * Objets de la carte en cours : sprites, visibilité (conditions et drapeaux), cases occupées,
 * PNJ qui se promènent ou regardent autour d'eux.
 *
 * Visibilité :
 * - `showIf` doit être vraie ;
 * - objet au sol ou caché : absent une fois ramassé ; créature fixe : absente après le combat ;
 * - Sphère de starter : absente une fois le starter choisi ;
 * - obstacle (garde, grille…) : présent tant que sa condition `unless` est fausse.
 */
import type Phaser from 'phaser';
import { checkCondition, type ConditionState } from '../../core/world/conditions';
import { DIRS, DELTA, type Dir, type Point } from '../../core/world/geometry';
import { behaviorAt, type MapObject, type WorldMapData } from '../../core/world/map-model';
import { puzzleFlag } from '../../core/world/puzzles';
import { isStandable } from '../../core/world/movement';
import type { Rng } from '../../core/rng';
import { worldFlag } from '../../state/world';
import { Actor } from './actor';
import type { WorldView } from './world-view';

export interface PlacedObject {
  obj: MapObject;
  actor: Actor | null;
  /** Case de départ (les promeneurs restent à 2 cases de là). */
  home: Point;
  /** Prochaine action d'un promeneur ou d'un dresseur qui tourne la tête (ms). */
  nextMove: number;
}

/** Types qui occupent leur case. */
const BLOCKING = new Set<MapObject['type']>(['npc', 'trainer', 'static', 'blocker', 'boulder', 'item', 'starter', 'pc', 'sign', 'bed', 'switch']);
const WANDER_RADIUS = 2;

export interface ObjectsHost {
  readonly scene: Phaser.Scene;
  readonly view: WorldView;
  readonly rng: Rng;
  conditionState(): ConditionState;
  flags(): Record<string, boolean | number | string>;
  playerPosition(): Point;
  /** Le monde est-il libre (pas de dialogue ni de combat) ? */
  idle(): boolean;
}

export function lookOf(obj: MapObject): string | null {
  switch (obj.type) {
    case 'npc':
    case 'trainer':
    case 'static':
      return obj.look;
    case 'blocker':
      return obj.look;
    case 'boulder':
      return 'rock';
    case 'item':
    case 'starter':
      return 'sphere';
    case 'switch':
      return obj.look;
    default:
      return null;
  }
}

export class MapObjects {
  private placed: PlacedObject[] = [];
  private map: WorldMapData | null = null;

  constructor(private readonly host: ObjectsHost) {}

  get all(): readonly PlacedObject[] {
    return this.placed;
  }

  build(map: WorldMapData): void {
    this.clear();
    this.map = map;
    this.placed = map.objects.map((obj) => ({ obj, actor: null, home: { x: obj.x, y: obj.y }, nextMove: 0 }));
    this.refresh();
  }

  /** Oublie les objets de la carte sans effacer leurs images, et renvoie leurs personnages. */
  detach(): Actor[] {
    const actors = this.placed.flatMap((p) => p.actor ?? []);
    this.placed = [];
    return actors;
  }

  clear(): void {
    for (const p of this.placed) p.actor?.destroy();
    this.placed = [];
    this.map = null;
  }

  isVisible(obj: MapObject): boolean {
    const map = this.map;
    if (!map) return false;
    const cond = this.host.conditionState();
    if (obj.showIf && !checkCondition(cond, obj.showIf)) return false;
    const flags = this.host.flags();
    switch (obj.type) {
      case 'item':
      case 'hidden':
        return !flags[worldFlag.picked(map.id, obj.id)];
      case 'static':
        return !flags[worldFlag.statique(map.id, obj.id)];
      case 'starter':
        return flags.starter === undefined;
      case 'blocker':
        return !checkCondition(cond, obj.unless);
      default:
        return true;
    }
  }

  /** Recalcule la visibilité de chaque objet (après un drapeau, un badge, un objet reçu…). */
  refresh(): void {
    for (const p of this.placed) {
      const visible = this.isVisible(p.obj);
      const look = this.lookFor(p.obj);
      if (visible && look && p.actor) p.actor.setLook(look);
      if (visible && look && !p.actor) {
        const facing = 'facing' in p.obj ? p.obj.facing : 'down';
        p.actor = new Actor(this.host.scene, this.host.view, look, p.obj.x, p.obj.y, facing);
        p.nextMove = this.host.scene.time.now + this.host.rng.int(800, 3000);
      } else if (!visible && p.actor) {
        p.actor.destroy();
        p.actor = null;
      }
    }
  }

  /** Apparence du moment : un levier actionné change d'image (« lever » → « lever_on »). */
  private lookFor(obj: MapObject): string | null {
    const look = lookOf(obj);
    if (obj.type === 'switch' && this.map && this.host.flags()[puzzleFlag(this.map.id, obj.group)] === true) return `${look}_on`;
    return look;
  }

  /** Objet visible (non passage) à cette case. */
  at(x: number, y: number): PlacedObject | undefined {
    return this.placed.find((p) => p.obj.type !== 'warp' && p.obj.type !== 'hidden' && p.obj.type !== 'trigger' && p.obj.type !== 'plate' && this.positionOf(p).x === x && this.positionOf(p).y === y && this.isVisible(p.obj));
  }

  positionOf(p: PlacedObject): Point {
    return p.actor ? { x: p.actor.x, y: p.actor.y } : { x: p.obj.x, y: p.obj.y };
  }

  /** Case occupée par un objet bloquant (le joueur n'est pas compté). */
  occupied(x: number, y: number): boolean {
    return this.placed.some((p) => {
      if (!BLOCKING.has(p.obj.type)) return false;
      const pos = this.positionOf(p);
      // Un promeneur en train de marcher occupe aussi sa case d'arrivée.
      const dest = p.actor?.destination;
      const here = (pos.x === x && pos.y === y) || (dest !== null && dest !== undefined && dest.x === x && dest.y === y);
      return here && this.isVisible(p.obj);
    });
  }

  warpAt(x: number, y: number): Extract<MapObject, { type: 'warp' }> | undefined {
    return this.placed.map((p) => p.obj).find((o): o is Extract<MapObject, { type: 'warp' }> => o.type === 'warp' && o.x === x && o.y === y && this.isVisible(o));
  }

  /** Déclencheur de scène (rectangle) sous cette case. */
  triggerAt(x: number, y: number): Extract<MapObject, { type: 'trigger' }> | undefined {
    return this.placed
      .map((p) => p.obj)
      .find((o): o is Extract<MapObject, { type: 'trigger' }> => o.type === 'trigger' && x >= o.x && x < o.x + o.w && y >= o.y && y < o.y + o.h && this.isVisible(o));
  }

  hiddenAt(x: number, y: number): Extract<MapObject, { type: 'hidden' }> | undefined {
    return this.placed.map((p) => p.obj).find((o): o is Extract<MapObject, { type: 'hidden' }> => o.type === 'hidden' && o.x === x && o.y === y && this.isVisible(o));
  }

  /** Nageurs : ils flottent à chaque image, même pendant un dialogue. */
  float(time: number): void {
    for (const p of this.placed) p.actor?.bob(time);
  }

  /** Promeneurs et regards : appelé à chaque image quand le monde est libre. */
  update(time: number): void {
    const map = this.map;
    if (!map || !this.host.idle()) return;
    for (const p of this.placed) {
      const actor = p.actor;
      if (!actor || actor.moving || time < p.nextMove) continue;
      const move = 'move' in p.obj ? p.obj.move : 'static';
      p.nextMove = time + this.host.rng.int(1200, 3600);
      if (move === 'turn') {
        actor.face(DIRS[this.host.rng.int(0, 3)]!);
      } else if (move === 'wander') {
        const dir = DIRS[this.host.rng.int(0, 3)]!;
        const to = { x: actor.x + DELTA[dir].dx, y: actor.y + DELTA[dir].dy };
        actor.face(dir);
        if (this.canWanderTo(map, p, to)) void actor.walk(to, 260);
      }
    }
  }

  private canWanderTo(map: WorldMapData, p: PlacedObject, to: Point): boolean {
    if (Math.abs(to.x - p.home.x) > WANDER_RADIUS || Math.abs(to.y - p.home.y) > WANDER_RADIUS) return false;
    const b = behaviorAt(map, to.x, to.y);
    if (!isStandable(b) || b === 'ice' || b === 'hot') return false;
    const player = this.host.playerPosition();
    if (player.x === to.x && player.y === to.y) return false;
    if (this.occupied(to.x, to.y) || this.warpAt(to.x, to.y)) return false;
    return true;
  }

  /** Le PNJ se tourne vers le joueur pour lui parler. */
  faceTowards(p: PlacedObject, dir: Dir): void {
    if (p.obj.type === 'npc' || p.obj.type === 'trainer' || p.obj.type === 'blocker') p.actor?.face(dir);
  }
}
