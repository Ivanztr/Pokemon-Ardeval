/**
 * Particules d'ambiance et de météo, communes à la carte et aux combats (sans Phaser : elles se
 * dessinent par petits rectangles entiers à travers `Paint`).
 *
 * Le hasard est celui de l'affichage : il ne touche jamais au tirage du jeu.
 */
export interface Paint {
  rect(x: number, y: number, w: number, h: number, color: number, alpha?: number): void;
}

/** Zone couverte. `horizon` : première ligne de sol (0 sur la carte, vue de dessus). */
export interface Region {
  width: number;
  height: number;
  horizon: number;
}

export interface Particle {
  x: number;
  y: number;
  vx: number;
  vy: number;
  /** Ligne où elle touche le sol. */
  land: number;
  age: number;
  life: number;
  /** Décalage propre, 0 à 1000. */
  phase: number;
  size: number;
  /** 0 : en vol ; 1 : au sol (éclaboussure, rebond). */
  state: number;
}

export interface ParticleKind {
  /** Nombre de particules sur un écran de 240 × 160. */
  count: number;
  spawn(region: Region, anywhere: boolean): Particle;
  /** Avance de `k` images (1 = 1/60 s) ; faux quand la particule est finie. */
  move(p: Particle, k: number, time: number, region: Region): boolean;
  draw(p: Particle, paint: Paint, time: number): void;
}

const MARGIN = 16;

export class ParticleField {
  private readonly list: Particle[] = [];
  private time = 0;
  /** Part affichée, de 0 à 1 (la météo arrive et s'en va peu à peu). */
  strength = 1;

  constructor(
    private readonly kind: ParticleKind,
    private readonly region: Region,
  ) {
    const n = Math.max(1, Math.round((kind.count * region.width * region.height) / (240 * 160)));
    for (let i = 0; i < n; i++) this.list.push(kind.spawn(region, true));
  }

  get size(): number {
    return this.list.length;
  }

  /** La caméra a glissé de (dx, dy) : les particules restent accrochées au monde. */
  shift(dx: number, dy: number): void {
    if (dx === 0 && dy === 0) return;
    const w = this.region.width + MARGIN * 2;
    const h = this.region.height + MARGIN * 2;
    for (const p of this.list) {
      const y = p.y;
      p.x = wrap(p.x - dx + MARGIN, w) - MARGIN;
      p.y = wrap(p.y - dy + MARGIN, h) - MARGIN;
      p.land += p.y - y;
    }
  }

  update(delta: number): void {
    // Un onglet resté caché ne fait pas sauter toutes les particules d'un coup.
    const k = Math.min(delta, 100) / (1000 / 60);
    this.time += Math.min(delta, 100);
    for (let i = 0; i < this.list.length; i++) {
      const p = this.list[i]!;
      p.age += k;
      if (!this.kind.move(p, k, this.time, this.region)) this.list[i] = this.kind.spawn(this.region, false);
    }
  }

  draw(paint: Paint): void {
    const shown = Math.round(this.list.length * Math.max(0, Math.min(1, this.strength)));
    for (let i = 0; i < shown; i++) this.kind.draw(this.list[i]!, paint, this.time);
  }
}

function wrap(v: number, size: number): number {
  return ((v % size) + size) % size;
}

export const rand = (from: number, to: number): number => from + Math.random() * (to - from);

/** Particule posée n'importe où dans la zone. */
export function fresh(region: Region, partial: Partial<Particle> = {}): Particle {
  const y = partial.y ?? rand(0, region.height);
  return {
    x: rand(0, region.width),
    vx: 0,
    vy: 0,
    land: region.height + MARGIN,
    age: 0,
    life: Infinity,
    phase: rand(0, 1000),
    size: 1,
    state: 0,
    ...partial,
    y,
  };
}
