/**
 * Calques d'images d'une carte, animés :
 * - « decor » : tout ce qui passe sous les personnages, peint à la construction (scripts/lib/art) ;
 * - « detail » : tuiles du catalogue posées en cours de partie (arbuste coupé, pont de lianes, dalle…) ;
 * - « cimes » : ce qui passe devant les personnages (feuillages, faîtes des toits) ;
 * - une bande de cimes par ligne de hautes herbes : la touffe couvre les pieds de qui est dedans, mais
 *   passe derrière la tête de qui marche une ligne plus bas.
 * Le calque logique « sol » n'est pas affiché : le décor le recouvre entièrement.
 */
import type Phaser from 'phaser';
import { DECOR_LAYER, TOPS_LAYER, type TiledMap } from '../../core/world/tiled';
import { tileDefAt, type WorldMapData } from '../../core/world/map-model';
import { TILE_SIZE } from '../../config';

/** Au-dessus de tous les personnages (profondeur 10 + 2 × ligne), sous les bulles (200). */
const TOPS_DEPTH = 150;
/** Hautes herbes de la ligne y : devant un personnage de la même ligne (11 + 2y), derrière la suivante (12 + 2y). */
const grassDepth = (y: number) => 11.5 + y * 2;

interface AnimatedCell {
  layer: Phaser.Tilemaps.TilemapLayer;
  x: number;
  y: number;
  /** Numéros de tuile successifs. */
  frames: readonly number[];
}

export class MapLayers {
  private readonly tilemap: Phaser.Tilemaps.Tilemap;
  private readonly decor: Phaser.Tilemaps.TilemapLayer;
  private readonly detail: Phaser.Tilemaps.TilemapLayer;
  private readonly tops: Phaser.Tilemaps.TilemapLayer;
  private readonly grass: Phaser.Tilemaps.TilemapLayer[] = [];
  /** Animations par numéro de tuile. */
  private readonly animations = new Map<number, readonly number[]>();
  private fixed: AnimatedCell[] = [];
  private readonly changed = new Map<number, AnimatedCell>();
  private readonly timer: Phaser.Time.TimerEvent;
  private step = 0;

  constructor(
    scene: Phaser.Scene,
    private readonly model: WorldMapData,
    cacheKey: string,
    tilesetKey: string,
    /** Tuiles d'origine de la carte : seules celles qui en diffèrent vont dans « detail ». */
    private readonly source: readonly number[],
  ) {
    this.tilemap = scene.make.tilemap({ key: cacheKey });
    const tileset = this.tilemap.addTilesetImage(`ardeval-${model.biome}`, tilesetKey, TILE_SIZE, TILE_SIZE, 0, 0);
    if (!tileset) throw new Error(`Jeu de tuiles ${model.biome} introuvable`);
    const layer = (name: string, depth: number) => {
      const made = this.tilemap.createLayer(name, tileset, 0, 0);
      if (!made) throw new Error(`Calque ${name} introuvable dans ${model.id}`);
      return made.setDepth(depth);
    };
    this.decor = layer(DECOR_LAYER, 0);
    this.tops = layer(TOPS_LAYER, TOPS_DEPTH);
    const detail = this.tilemap.createBlankLayer('detail', tileset, 0, 0, model.width, model.height, TILE_SIZE, TILE_SIZE);
    if (!detail) throw new Error(`Calque « detail » impossible à créer dans ${model.id}`);
    this.detail = detail.setDepth(1);

    for (let y = 0; y < model.height; y++) {
      const cells: number[] = [];
      for (let x = 0; x < model.width; x++) if (tileDefAt(model, x, y)?.kind === 'tallGrass' && this.tops.hasTileAt(x, y)) cells.push(x);
      if (cells.length === 0) continue;
      const row = this.tilemap.createBlankLayer(`herbes-${y}`, tileset, 0, y * TILE_SIZE, model.width, 1, TILE_SIZE, TILE_SIZE);
      if (!row) throw new Error(`Calque d'herbes impossible à créer dans ${model.id}`);
      for (const x of cells) {
        row.putTileAt(this.tops.getTileAt(x, y).index, x, 0);
        this.tops.removeTileAt(x, y);
      }
      this.grass.push(row.setDepth(grassDepth(y)));
    }

    const raw = (scene.cache.tilemap.get(cacheKey) as { data: TiledMap }).data.tilesets[0];
    for (const tile of raw?.tiles ?? []) if (tile.animation) this.animations.set(tile.id + 1, tile.animation.map((f) => f.tileid + 1));
    for (const l of [this.decor, this.tops, ...this.grass]) l.forEachTile((t) => this.watch(l, t.x, t.y, t.index));
    model.tiles.forEach((tile, i) => this.show(i % model.width, Math.floor(i / model.width), tile));
    const duration = raw?.tiles.find((t) => t.animation)?.animation?.[0]?.duration ?? 280;
    this.timer = scene.time.addEvent({ delay: duration, loop: true, callback: () => this.advance() });
  }

  private get all(): Phaser.Tilemaps.TilemapLayer[] {
    return [this.decor, this.detail, this.tops, ...this.grass];
  }

  get objects(): Phaser.GameObjects.GameObject[] {
    return this.all;
  }

  /** Décale toute la carte (celle que l'on quitte, pendant que la caméra glisse vers la suivante). */
  shift(dx: number, dy: number): void {
    for (const layer of this.all) layer.setPosition(layer.x + dx, layer.y + dy);
  }

  /** Affiche la tuile `index` du catalogue sur une case (rien si c'est la tuile d'origine). */
  show(x: number, y: number, index: number): void {
    const i = y * this.model.width + x;
    this.changed.delete(i);
    if (index === this.source[i]) {
      if (this.detail.hasTileAt(x, y)) this.detail.removeTileAt(x, y);
      return;
    }
    this.detail.putTileAt(index + 1, x, y);
    const frames = this.animations.get(index + 1);
    if (frames) this.changed.set(i, { layer: this.detail, x, y, frames });
  }

  private watch(layer: Phaser.Tilemaps.TilemapLayer, x: number, y: number, index: number): void {
    const frames = this.animations.get(index);
    if (frames) this.fixed.push({ layer, x, y, frames });
  }

  private advance(): void {
    this.step = (this.step + 1) % 4;
    for (const list of [this.fixed, this.changed.values()]) {
      for (const cell of list) {
        const tile = cell.layer.getTileAt(cell.x, cell.y);
        if (tile) tile.index = cell.frames[this.step % cell.frames.length]!;
      }
    }
  }

  destroy(): void {
    this.timer.remove();
    this.fixed = [];
    this.changed.clear();
    this.tilemap.destroy();
  }
}
