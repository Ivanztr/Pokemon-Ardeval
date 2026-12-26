/**
 * Lecture d'une carte pour le dessin : quelle matière est sous chaque case (terrain), quel objet y est posé,
 * et des masques au pixel près dont les coins sont arrondis selon les cases voisines.
 */
import { TILES } from '../../../src/core/world/tiles';
import type { MapObject, WorldMapData } from '../../../src/core/world/map-model';
import { TILE } from './canvas';

export type Terrain =
  | 'ground' | 'path' | 'sand' | 'water' | 'pool' | 'swamp' | 'ice' | 'hot' | 'lava' | 'cloud' | 'gap' | 'quicksand' | 'floor' | 'void';

/** Matière propre à une tuile ; les objets (arbres, murs, panneaux…) prennent celle du voisinage. */
const TERRAIN: Partial<Record<string, Terrain>> = {
  ground: 'ground', flowers: 'ground', tallGrass: 'ground', ledgeDown: 'ground', ledgeLeft: 'ground', ledgeRight: 'ground',
  windEast: 'ground', windWest: 'ground', path: 'path', sand: 'sand', water: 'water', swamp: 'swamp', ice: 'ice', hotRock: 'hot',
  lava: 'lava', cloud: 'cloud', gap: 'gap', vine: 'gap', quicksand: 'quicksand', floor: 'floor', carpet: 'floor',
  teleporter: 'floor', barrier: 'floor', innerWall: 'floor', void: 'void',
  currentNorth: 'pool', currentSouth: 'pool', currentEast: 'pool', currentWest: 'pool',
};

/** Matières qu'un objet peut avoir sous lui. */
const UNDER: ReadonlySet<Terrain> = new Set(['ground', 'sand', 'floor', 'ice', 'path']);
const AROUND = [[0, 1], [-1, 0], [1, 0], [0, -1], [-1, 1], [1, 1], [-1, -1], [1, -1]] as const;

/** Murs et masses : ce qui forme un relief continu. */
const HIGH = new Set(['rock', 'crystal', 'innerWall', 'tree', 'pillar']);

export class Grid {
  readonly kinds: string[];
  readonly terrain: Terrain[];
  readonly width: number;
  readonly height: number;
  /** Matière dominante, sous les objets qui n'ont pas de voisin libre. */
  readonly main: Terrain;

  constructor(readonly map: WorldMapData) {
    this.width = map.width;
    this.height = map.height;
    this.kinds = map.tiles.map((t) => TILES[t]?.kind ?? 'void');
    const count = (t: string) => this.kinds.filter((k) => k === t).length;
    const indoor = map.kind === 'interior' && count('floor') > 0;
    this.main = indoor ? 'floor' : count('sand') > count('ground') * 1.5 ? 'sand' : count('ice') > count('ground') * 3 ? 'ice' : 'ground';
    this.terrain = this.kinds.map((k, i) => TERRAIN[k] ?? this.under(k, i % this.width, Math.floor(i / this.width)));
    this.blendLoneGround();
  }

  /** Sol isolé sous un objet posé ailleurs que sur l'herbe (sable, carrelage…) : il prend la matière qui l'entoure. */
  private blendLoneGround(): void {
    const before = [...this.terrain];
    before.forEach((t, i) => {
      if (t !== 'ground' || this.kinds[i] !== 'ground') return;
      const [x, y] = [i % this.width, Math.floor(i / this.width)];
      const around = [[1, 0], [-1, 0], [0, 1], [0, -1]].filter(([dx, dy]) => this.inside(x + dx!, y + dy!)).map(([dx, dy]) => before[(y + dy!) * this.width + x + dx!]!);
      if (around.length < 3 || around.includes('ground')) return;
      const host = around.find((a) => UNDER.has(a) && around.filter((b) => b === a).length >= 2);
      if (host) this.terrain[i] = host;
    });
  }

  /** Nom de la tuile ; hors de la carte, celle du bord (le décor se prolonge). */
  kind(x: number, y: number): string {
    const cx = Math.max(0, Math.min(this.width - 1, x));
    const cy = Math.max(0, Math.min(this.height - 1, y));
    return this.kinds[cy * this.width + cx]!;
  }

  terrainAt(x: number, y: number): Terrain {
    const cx = Math.max(0, Math.min(this.width - 1, x));
    const cy = Math.max(0, Math.min(this.height - 1, y));
    return this.terrain[cy * this.width + cx]!;
  }

  inside(x: number, y: number): boolean {
    return x >= 0 && y >= 0 && x < this.width && y < this.height;
  }

  isHigh(x: number, y: number): boolean {
    return HIGH.has(this.kind(x, y));
  }

  private under(kind: string, x: number, y: number): Terrain {
    const at = (dx: number, dy: number): Terrain | undefined => {
      const nx = x + dx;
      const ny = y + dy;
      if (!this.inside(nx, ny)) return undefined;
      const t = TERRAIN[this.kinds[ny * this.width + nx]!];
      return t;
    };
    if (kind === 'bridge') {
      for (const [dx, dy] of AROUND) {
        const t = at(dx, dy);
        if (t === 'water' || t === 'swamp') return t;
      }
      // Milieu d'un large pont : l'eau est plus loin.
      for (let d = 2; d < 5; d++) for (const [dx, dy] of [[-d, 0], [d, 0], [0, -d], [0, d]] as const) if (at(dx, dy) === 'water') return 'water';
      return 'water';
    }
    // Le paillasson de sortie prolonge la salle ; une porte, un escalier, ce qui est juste devant eux.
    if (kind === 'mat') {
      const t = at(0, -1);
      if (t && UNDER.has(t)) return t;
    }
    if (kind === 'door' || kind === 'stairs' || kind === 'plateSun' || kind.startsWith('plate')) {
      const t = at(0, 1) ?? at(0, -1) ?? at(-1, 0) ?? at(1, 0);
      if (t && UNDER.has(t)) return t;
    }
    if (kind === 'terminal' || kind === 'counter' || kind === 'shelf' || kind === 'table' || kind === 'bed' || kind === 'mirror') return this.main === 'ground' ? 'floor' : this.main;
    const votes = new Map<Terrain, number>();
    AROUND.forEach(([dx, dy], i) => {
      const t = at(dx, dy);
      if (!t || !UNDER.has(t) || (t === 'path' && kind !== 'wall')) return;
      votes.set(t, (votes.get(t) ?? 0) + (i < 4 ? 2 : 1));
    });
    let best: Terrain = this.main;
    let score = 0;
    for (const [t, n] of votes) if (n > score) [best, score] = [t, n];
    return best;
  }

  /** Appartenance d'un pixel de la carte à un ensemble de cases, coins arrondis de rayon `r`. */
  mask(member: (x: number, y: number) => boolean, r = 6): (px: number, py: number) => boolean {
    const cache = new Map<number, boolean>();
    const at = (x: number, y: number): boolean => {
      const k = (y + 2) * 4096 + x + 2;
      let v = cache.get(k);
      if (v === undefined) {
        v = member(Math.max(0, Math.min(this.width - 1, x)), Math.max(0, Math.min(this.height - 1, y)));
        cache.set(k, v);
      }
      return v;
    };
    return (px, py) => {
      const tx = Math.floor(px / TILE);
      const ty = Math.floor(py / TILE);
      const me = at(tx, ty);
      const lx = px - tx * TILE + 0.5;
      const ly = py - ty * TILE + 0.5;
      const sx = lx < TILE / 2 ? -1 : 1;
      const sy = ly < TILE / 2 ? -1 : 1;
      const dx = sx < 0 ? lx : TILE - lx;
      const dy = sy < 0 ? ly : TILE - ly;
      if (dx >= r || dy >= r || (r - dx) ** 2 + (r - dy) ** 2 <= r * r) return me;
      const h = at(tx + sx, ty);
      const v = at(tx, ty + sy);
      if (me) return h || v;
      return h && v && at(tx + sx, ty + sy);
    };
  }

  isTerrain = (...list: Terrain[]) => (x: number, y: number): boolean => list.includes(this.terrainAt(x, y));
}

/** Cases dont la tuile peut changer pendant la partie : rien ne doit en dépasser sur la case du dessus. */
export function mutableCells(map: WorldMapData): Set<number> {
  const out = new Set<number>();
  const add = (x: number, y: number) => out.add(y * map.width + x);
  for (const o of map.overlays) for (const c of o.cells) add(c.x, c.y);
  map.tiles.forEach((t, i) => {
    const kind = TILES[t]?.kind ?? '';
    if (kind === 'cutTree' || kind.startsWith('plate')) out.add(i);
  });
  return out;
}

/** Objets qui doivent rester bien visibles : rien ne les couvre depuis la case du dessous. */
const SHOWN = new Set<MapObject['type']>(['npc', 'trainer', 'sign', 'item', 'static', 'blocker', 'boulder', 'pc', 'starter', 'switch', 'warp', 'plate']);

export function shownCells(map: WorldMapData): Set<number> {
  return new Set(map.objects.filter((o) => SHOWN.has(o.type)).map((o) => o.y * map.width + o.x));
}
