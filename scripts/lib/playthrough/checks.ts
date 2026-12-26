/**
 * Contrôles de parcours (phase 9), carte par carte, sans dérouler l'histoire :
 *  - un barrage (garde, grille…) doit vraiment fermer un passage : on ne doit pas pouvoir le contourner ;
 *  - un dresseur qui vient à la rencontre du joueur ne doit pas l'enfermer.
 */
import { DELTA, DIRS, type Dir, type Point } from '../../../src/core/world/geometry';
import { behaviorAt, type MapObject, type WorldMapData } from '../../../src/core/world/map-model';
import { slideNext, tryStep, windPush, type MoveContext, type TravelMode } from '../../../src/core/world/movement';
import { spotDistance } from '../../../src/core/world/trainer-sight';

const BLOCKING = new Set<MapObject['type']>(['npc', 'trainer', 'static', 'blocker', 'boulder', 'item', 'starter', 'pc', 'sign', 'bed', 'switch']);
const key = (p: Point) => `${p.x},${p.y}`;

/** Entrées d'une carte : passages et cases des bords reliés. */
export function entriesOf(map: WorldMapData): Array<Point & { id: string }> {
  const out: Array<Point & { id: string }> = map.objects.filter((o) => o.type === 'warp').map((o) => ({ x: o.x, y: o.y, id: o.id }));
  for (const dir of Object.keys(map.connections) as Dir[]) {
    const vertical = dir === 'up' || dir === 'down';
    for (let i = 0; i < (vertical ? map.width : map.height); i++) {
      const p = vertical ? { x: i, y: dir === 'up' ? 0 : map.height - 1 } : { x: dir === 'left' ? 0 : map.width - 1, y: i };
      const b = behaviorAt(map, p.x, p.y);
      if (b !== null && b !== 'solid' && b !== 'counter') out.push({ ...p, id: `bord ${dir}` });
    }
  }
  return out;
}

/** Cases accessibles à partir d'une case ; toutes les capacités de terrain sont permises. */
export function reachFrom(map: WorldMapData, start: Point, occupied: (x: number, y: number) => boolean): Set<string> {
  const seen = new Set<string>();
  const queue: Array<{ p: Point; mode: TravelMode }> = [];
  const visit = (p: Point, mode: TravelMode) => {
    const k = `${key(p)},${mode}`;
    if (seen.has(k)) return;
    seen.add(k);
    queue.push({ p, mode });
  };
  visit(start, behaviorAt(map, start.x, start.y) === 'water' ? 'surf' : 'walk');
  for (let i = 0; i < queue.length; i++) {
    const { p, mode } = queue[i]!;
    for (const dir of DIRS) {
      const ahead = { x: p.x + DELTA[dir].dx, y: p.y + DELTA[dir].dy };
      if (behaviorAt(map, ahead.x, ahead.y) === 'cut') {
        visit(ahead, 'walk');
        continue;
      }
      for (const m of mode === 'walk' ? (['walk', 'surf'] as const) : (['surf'] as const)) {
        const ctx: MoveContext = { map, mode: m, hasBoots: true, occupied };
        const out = tryStep(ctx, p, dir);
        if (out.kind === 'jump') visit(out.to, 'walk');
        if (out.kind !== 'move') continue;
        let at = out.to;
        for (let guard = 0; guard < 64; guard++) {
          const next = slideNext({ ...ctx, mode: out.mode }, at, dir) ?? windPush({ ...ctx, mode: out.mode }, at)?.to ?? null;
          if (!next) break;
          at = next;
        }
        visit(at, out.mode);
      }
    }
  }
  return new Set([...seen].map((k) => k.split(',').slice(0, 2).join(',')));
}

/** Barrages qu'on peut contourner : les retirer n'ouvre rien de nouveau, depuis aucune entrée. */
export function uselessBlockers(map: WorldMapData): string[] {
  const blockers = map.objects.filter((o) => o.type === 'blocker');
  if (blockers.length === 0) return [];
  const solid = new Set(map.objects.filter((o) => BLOCKING.has(o.type) && o.type !== 'blocker' && o.type !== 'boulder').map(key));
  const entries = entriesOf(map);
  return blockers
    .filter((b) => {
      const open = (x: number, y: number) => solid.has(`${x},${y}`);
      const closed = (x: number, y: number) => open(x, y) || (x === b.x && y === b.y);
      return !entries.some((e) => {
        const without = reachFrom(map, e, open);
        without.delete(key(b));
        const withIt = reachFrom(map, e, closed);
        return [...without].some((c) => !withIt.has(c));
      });
    })
    .map((b) => `${map.id}:${b.id}`);
}

/** Salle à mécanismes : ses passages dépendent des leviers ; le simulateur la vérifie avec eux. */
const hasMechanism = (map: WorldMapData) => map.overlays.length > 0;

/**
 * Dresseurs qui, après s'être avancés vers le joueur, l'empêchent de rejoindre la moindre sortie.
 * Chaque case où il peut repérer le joueur en premier est essayée, les autres personnages à leur place.
 */
export function trappingTrainers(map: WorldMapData): string[] {
  const out: string[] = [];
  if (hasMechanism(map)) return out;
  const entries = entriesOf(map);
  const placed = map.objects.filter((o) => BLOCKING.has(o.type) && o.type !== 'blocker' && o.type !== 'boulder');
  for (const t of map.objects) {
    if (t.type !== 'trainer' || t.sight <= 0) continue;
    const others = new Set(placed.filter((o) => o !== t).map(key));
    const { dx, dy } = DELTA[t.facing];
    const line = new Set(Array.from({ length: t.sight }, (_, i) => `${t.x + dx * (i + 1)},${t.y + dy * (i + 1)}`));
    for (let n = 1; n <= t.sight; n++) {
      const player = { x: t.x + dx * n, y: t.y + dy * n };
      const seen = spotDistance(t, player, (x, y) => {
        const b = behaviorAt(map, x, y);
        return b === null || b === 'solid' || b === 'counter' || b === 'cut' || others.has(`${x},${y}`);
      });
      const b = behaviorAt(map, player.x, player.y);
      if (seen === null || b === null || b === 'solid' || b === 'counter' || others.has(key(player))) continue;
      // On ne compte que les cases qu'on peut atteindre sans avoir déjà été repéré plus tôt.
      const unseen = (x: number, y: number) => others.has(`${x},${y}`) || (x === t.x && y === t.y) || (line.has(`${x},${y}`) && !(x === player.x && y === player.y));
      if (!entries.some((e) => reachFrom(map, e, unseen).has(key(player)))) continue;
      const trainer = { x: t.x + dx * (n - 1), y: t.y + dy * (n - 1) };
      const reach = reachFrom(map, player, (x, y) => others.has(`${x},${y}`) || (x === trainer.x && y === trainer.y));
      if (!entries.some((e) => reach.has(key(e)))) out.push(`${map.id}:${t.id} (distance ${n})`);
    }
  }
  return out;
}
