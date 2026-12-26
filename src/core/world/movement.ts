/**
 * Règles de déplacement sur la grille (logique pure, testée sans Phaser).
 *
 * - Murs, arbres, comptoirs, arbustes (Fauchage) et eau (sans Déferlante) bloquent.
 * - Les rebords se sautent dans un seul sens (2 cases d'un coup).
 * - La glace fait glisser jusqu'au prochain obstacle ; le vent et les courants poussent d'une case
 *   par pas (en chaîne tant que le courant continue).
 * - La roche brûlante exige les Bottes Ignifugées ; le vélo s'enlise dans le marais.
 * - En surf, on avance sur l'eau et on descend sur la terre ferme.
 * - Sortir par un bord relié à une autre carte change de carte.
 */
import { DELTA, type Dir, type Point } from './geometry';
import { behaviorAt, inBounds, type WorldMapData } from './map-model';
import { isLedge, type TileBehavior } from './tiles';

export type TravelMode = 'walk' | 'bike' | 'surf';

export interface MoveContext {
  map: WorldMapData;
  mode: TravelMode;
  hasBoots: boolean;
  /** Case occupée par un PNJ, un dresseur, un rocher… */
  occupied: (x: number, y: number) => boolean;
}

export type BlockReason = 'solid' | 'edge' | 'occupied' | 'water' | 'hot' | 'cut' | 'bikeSwamp';

export type StepOutcome =
  /** Pas normal ; `mode` est le mode après le pas (on descend de la créature en touchant terre). */
  | { kind: 'move'; to: Point; mode: TravelMode }
  /** Saut d'un rebord : on atterrit deux cases plus loin. */
  | { kind: 'jump'; to: Point }
  /** Sortie par un bord relié à une autre carte. */
  | { kind: 'exit'; dir: Dir }
  | { kind: 'blocked'; reason: BlockReason };

const LEDGE_DIR: Partial<Record<TileBehavior, Dir>> = { ledgeDown: 'down', ledgeLeft: 'left', ledgeRight: 'right' };

/** Une case où l'on peut se tenir à pied (atterrissage d'un saut, rocher poussé…). */
export function isStandable(behavior: TileBehavior | null): boolean {
  return (
    behavior === 'floor' ||
    behavior === 'tallGrass' ||
    behavior === 'swamp' ||
    behavior === 'ice' ||
    behavior === 'hot' ||
    behavior === 'windEast' ||
    behavior === 'windWest' ||
    behavior === 'windNorth' ||
    behavior === 'windSouth' ||
    behavior === 'quicksand'
  );
}

/** Résultat d'un pas dans la direction `dir` depuis `from`. */
export function tryStep(ctx: MoveContext, from: Point, dir: Dir): StepOutcome {
  const { dx, dy } = DELTA[dir];
  const to = { x: from.x + dx, y: from.y + dy };
  const { map } = ctx;
  if (!inBounds(map, to.x, to.y)) {
    return map.connections[dir] ? { kind: 'exit', dir } : { kind: 'blocked', reason: 'edge' };
  }
  const behavior = behaviorAt(map, to.x, to.y);
  if (behavior === null) return { kind: 'blocked', reason: 'solid' };

  if (isLedge(behavior)) {
    if (ctx.mode === 'surf' || LEDGE_DIR[behavior] !== dir) return { kind: 'blocked', reason: 'solid' };
    const landing = { x: to.x + dx, y: to.y + dy };
    if (!inBounds(map, landing.x, landing.y)) return { kind: 'blocked', reason: 'solid' };
    if (!isStandable(behaviorAt(map, landing.x, landing.y))) return { kind: 'blocked', reason: 'solid' };
    if (ctx.occupied(landing.x, landing.y)) return { kind: 'blocked', reason: 'occupied' };
    return { kind: 'jump', to: landing };
  }

  switch (behavior) {
    case 'solid':
    case 'counter':
      return { kind: 'blocked', reason: 'solid' };
    case 'cut':
      return { kind: 'blocked', reason: 'cut' };
    case 'water':
      if (ctx.mode !== 'surf') return { kind: 'blocked', reason: 'water' };
      break;
    case 'hot':
      if (!ctx.hasBoots) return { kind: 'blocked', reason: 'hot' };
      break;
    case 'swamp':
      if (ctx.mode === 'bike') return { kind: 'blocked', reason: 'bikeSwamp' };
      break;
    default:
      break;
  }
  if (ctx.occupied(to.x, to.y)) return { kind: 'blocked', reason: 'occupied' };
  const mode: TravelMode = ctx.mode === 'surf' && behavior !== 'water' ? 'walk' : ctx.mode;
  return { kind: 'move', to, mode };
}

/**
 * Glissade : après un pas qui finit sur la glace, on continue dans la même direction tant que
 * la case suivante est libre. Retourne la case suivante, ou null si la glissade s'arrête.
 */
export function slideNext(ctx: MoveContext, from: Point, dir: Dir): Point | null {
  if (behaviorAt(ctx.map, from.x, from.y) !== 'ice') return null;
  const outcome = tryStep(ctx, from, dir);
  return outcome.kind === 'move' ? outcome.to : null;
}

/** Vent ou courant : la case où l'on est poussé après un pas, ou null. */
export function windPush(ctx: MoveContext, at: Point): { dir: Dir; to: Point } | null {
  const behavior = behaviorAt(ctx.map, at.x, at.y);
  const dir: Dir | null =
    behavior === 'windEast' ? 'right' : behavior === 'windWest' ? 'left' : behavior === 'windNorth' ? 'up' : behavior === 'windSouth' ? 'down' : null;
  if (!dir) return null;
  const outcome = tryStep(ctx, at, dir);
  return outcome.kind === 'move' ? { dir, to: outcome.to } : null;
}

/** Peut-on courir ou pédaler vite ici ? (pas dans l'eau du marais) */
export function canHurry(map: WorldMapData, at: Point): boolean {
  return behaviorAt(map, at.x, at.y) !== 'swamp';
}

/**
 * Pousser un rocher (Poussée) : il avance d'une case si elle est libre, praticable et sans eau.
 * Jamais sur un passage : il fermerait la sortie et enfermerait le joueur.
 * Retourne la nouvelle case du rocher, ou null.
 */
export function boulderTarget(ctx: MoveContext, boulder: Point, dir: Dir): Point | null {
  const to = { x: boulder.x + DELTA[dir].dx, y: boulder.y + DELTA[dir].dy };
  if (!inBounds(ctx.map, to.x, to.y)) return null;
  const behavior = behaviorAt(ctx.map, to.x, to.y);
  if (behavior !== 'floor' && behavior !== 'tallGrass' && behavior !== 'ice') return null;
  if (ctx.occupied(to.x, to.y)) return null;
  if (ctx.map.objects.some((o) => o.type === 'warp' && o.x === to.x && o.y === to.y)) return null;
  return to;
}

export type EncounterMethod = 'grass' | 'cave' | 'surf';

/**
 * Méthode de rencontre d'une case : hautes herbes, eau en surf, ou sol d'un donjon
 * (grottes, tour, centrale : méthode « Grotte » du tableur).
 */
export function encounterMethodAt(map: WorldMapData, at: Point, mode: TravelMode): EncounterMethod | null {
  const behavior = behaviorAt(map, at.x, at.y);
  if (mode === 'surf' && behavior === 'water') return 'surf';
  if (behavior === 'tallGrass') return 'grass';
  if (map.kind === 'dungeon' && behavior !== 'water' && behavior !== null) return 'cave';
  return null;
}
