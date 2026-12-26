/**
 * Affichage de la carte : deux caméras.
 * - La caméra du monde (caméra principale) suit le joueur sur la tilemap, agrandie 4 fois.
 * - La caméra d'interface reste fixe sur l'écran virtuel de 240 × 160 : messages, menus, effets.
 * Chaque objet du monde est enregistré ici (l'interface l'ignore) ; avant chaque rendu, tout
 * autre objet de la scène est ignoré par la caméra du monde. Les widgets existants (messages,
 * menus) fonctionnent ainsi sans changement.
 */
import Phaser from 'phaser';
import { CANVAS_HEIGHT, CANVAS_WIDTH, PALETTE, TILE_SIZE, VIEW_HEIGHT, VIEW_WIDTH, ZOOM } from '../../config';
import type { TiledMap } from '../../core/world/tiled';
import { parseTiledMap, setTile, type WorldMapData } from '../../core/world/map-model';
import { tileIndexOfKind } from '../../core/world/tiles';
import type { Actor } from './actor';
import { GroundFx } from './ground-fx';
import { MapLayers } from './map-layers';

export const mapCacheKey = (id: string) => `map:${id}`;
export const tilesetTextureKey = (biome: string) => `tileset:${biome}`;

/** Zone de l'écran où un personnage qui parle est bien visible (la boîte de dialogue commence à y = 116). */
const REVEAL = { left: 14, right: VIEW_WIDTH - 14, top: 14, bottom: 96 } as const;
/** Coin en bas à gauche caché par le portrait de celui qui parle. */
const PORTRAIT_CORNER = { right: 62, top: 56 } as const;
/** Au-dessus de tout sauf du rideau des combats. */
const IRIS_DEPTH = 1190;

export class WorldView {
  readonly worldCam: Phaser.Cameras.Scene2D.Camera;
  readonly uiCam: Phaser.Cameras.Scene2D.Camera;
  private readonly worldObjects = new Set<Phaser.GameObjects.GameObject>();
  private layers: MapLayers | null = null;
  /** Poussière, traces de pas, herbes, éclaboussures. */
  readonly ground: GroundFx;
  private curtain: Phaser.GameObjects.Graphics | null = null;

  constructor(private readonly scene: Phaser.Scene) {
    this.worldCam = scene.cameras.main;
    this.worldCam.setBackgroundColor(0x101018);
    this.worldCam.setRoundPixels(true);
    this.uiCam = scene.cameras.add(0, 0, CANVAS_WIDTH, CANVAS_HEIGHT, false, 'interface');
    this.uiCam.setZoom(ZOOM);
    this.uiCam.centerOn(VIEW_WIDTH / 2, VIEW_HEIGHT / 2);
    this.uiCam.transparent = true;
    this.ground = new GroundFx(scene, (object) => this.add(object));
    scene.events.on(Phaser.Scenes.Events.PRE_RENDER, this.filterObjects, this);
    scene.events.once(Phaser.Scenes.Events.SHUTDOWN, () => {
      scene.events.off(Phaser.Scenes.Events.PRE_RENDER, this.filterObjects, this);
      this.worldObjects.clear();
      this.layers = null;
      this.curtain = null;
    });
  }

  /** Enregistre un objet du monde (dessiné par la caméra du monde seulement). */
  add<T extends Phaser.GameObjects.GameObject>(object: T): T {
    this.worldObjects.add(object);
    object.once(Phaser.GameObjects.Events.DESTROY, () => this.worldObjects.delete(object));
    this.uiCam.ignore(object);
    return object;
  }

  private filterObjects(): void {
    for (const child of this.scene.children.list) {
      if (!this.worldObjects.has(child)) this.worldCam.ignore(child);
    }
  }

  /** Lit une carte du cache (JSON Tiled) en modèle de jeu. */
  static loadModel(scene: Phaser.Scene, id: string): WorldMapData {
    const entry = scene.cache.tilemap.get(mapCacheKey(id)) as { data: TiledMap } | undefined;
    if (!entry) throw new Error(`Carte ${id} absente du cache`);
    return parseTiledMap(id, entry.data);
  }

  /**
   * Dessine la carte et règle les limites de la caméra (une petite carte est centrée).
   * `keep` : garde l'ancienne carte affichée (passage d'un bord à l'autre) et la renvoie.
   */
  render(model: WorldMapData, keep = false): MapLayers | null {
    const old = this.layers;
    if (!keep) old?.destroy();
    // La carte du jeu a pu être modifiée (arbustes coupés, énigmes) : on la compare à celle du fichier.
    const source = WorldView.loadModel(this.scene, model.id).tiles;
    this.layers = new MapLayers(this.scene, model, mapCacheKey(model.id), tilesetTextureKey(model.biome), source);
    for (const layer of this.layers.objects) this.add(layer);

    const w = model.width * TILE_SIZE;
    const h = model.height * TILE_SIZE;
    const bx = w < VIEW_WIDTH ? (w - VIEW_WIDTH) / 2 : 0;
    const by = h < VIEW_HEIGHT ? (h - VIEW_HEIGHT) / 2 : 0;
    this.worldCam.setBounds(bx, by, Math.max(w, VIEW_WIDTH), Math.max(h, VIEW_HEIGHT));
    this.ground.enter(model);
    return keep ? old : null;
  }

  /**
   * Passage à la carte voisine : l'ancienne, posée à `origin` (px) dans le repère de la nouvelle, défile
   * hors de l'écran pendant que la caméra glisse vers `target`, position finale du joueur (px).
   */
  async glide(leaving: { layers: MapLayers | null; actors: readonly Actor[] }, origin: { x: number; y: number }, target: { x: number; y: number }, ms: number): Promise<void> {
    const cam = this.worldCam;
    const from = { x: cam.worldView.centerX + origin.x, y: cam.worldView.centerY + origin.y };
    const b = cam.getBounds();
    const to = {
      x: Phaser.Math.Clamp(target.x, b.x + VIEW_WIDTH / 2, b.right - VIEW_WIDTH / 2),
      y: Phaser.Math.Clamp(target.y, b.y + VIEW_HEIGHT / 2, b.bottom - VIEW_HEIGHT / 2),
    };
    leaving.layers?.shift(origin.x, origin.y);
    for (const actor of leaving.actors) actor.shift(origin.x, origin.y);
    cam.stopFollow();
    cam.useBounds = false;
    await new Promise<void>((resolve) => {
      const move = (t: number) => cam.centerOn(Math.round((from.x + (to.x - from.x) * t) * ZOOM) / ZOOM, Math.round((from.y + (to.y - from.y) * t) * ZOOM) / ZOOM);
      move(0);
      this.scene.tweens.addCounter({ from: 0, to: 1, duration: ms, ease: 'Sine.easeInOut', onUpdate: (tween) => move(tween.getValue() ?? 1), onComplete: () => resolve() });
    });
    leaving.layers?.destroy();
    for (const actor of leaving.actors) actor.destroy();
  }

  /** Change une tuile (arbuste coupé…) dans le modèle et à l'écran. */
  setTile(model: WorldMapData, x: number, y: number, kind: string): void {
    setTile(model, x, y, kind);
    const index = tileIndexOfKind(kind);
    if (index !== undefined) this.layers?.show(x, y, index);
  }

  follow(target: Phaser.GameObjects.GameObject & { x: number; y: number }): void {
    this.worldCam.useBounds = true;
    this.worldCam.startFollow(target, true);
  }

  /**
   * Fait glisser la caméra pour qu'un point soit visible au-dessus de la boîte de dialogue, en
   * dépassant le bord de la carte s'il le faut. `follow` rétablit le cadrage normal.
   */
  reveal(x: number, y: number, hasPortrait = false, ms = 220): Promise<void> {
    const cam = this.worldCam;
    const at = this.toScreen(x, y);
    const left = hasPortrait && at.y > PORTRAIT_CORNER.top ? PORTRAIT_CORNER.right : REVEAL.left;
    const dx = at.x < left ? at.x - left : at.x > REVEAL.right ? at.x - REVEAL.right : 0;
    const dy = at.y < REVEAL.top ? at.y - REVEAL.top : at.y > REVEAL.bottom ? at.y - REVEAL.bottom : 0;
    if (dx === 0 && dy === 0) return Promise.resolve();
    cam.stopFollow();
    cam.useBounds = false;
    const view = cam.worldView;
    return new Promise((resolve) => {
      cam.pan(view.centerX + dx, view.centerY + dy, ms, 'Sine.easeInOut', true, (_cam: unknown, progress: number) => {
        if (progress >= 1) resolve();
      });
    });
  }

  /** Position d'un point du monde sur l'écran virtuel (pour les effets). */
  toScreen(x: number, y: number): { x: number; y: number } {
    const view = this.worldCam.worldView;
    return { x: x - view.x, y: y - view.y };
  }

  /** Fondu au noir de tout l'écran (caméra d'interface, dessinée par-dessus). */
  fade(out: boolean, ms: number): Promise<void> {
    return new Promise((resolve) => {
      const cam = this.uiCam;
      const done = out ? Phaser.Cameras.Scene2D.Events.FADE_OUT_COMPLETE : Phaser.Cameras.Scene2D.Events.FADE_IN_COMPLETE;
      cam.once(done, () => resolve());
      if (out) cam.fadeOut(ms, 0, 0, 0);
      else cam.fadeIn(ms, 0, 0, 0);
    });
  }

  /**
   * Rideau noir percé d'un rond centré sur un point de l'écran : il se referme (`out`) ou s'ouvre.
   * Utilisé pour les portes, les escaliers et les voyages. Fermé, il reste noir jusqu'à l'ouverture.
   */
  iris(out: boolean, at: { x: number; y: number }, ms: number): Promise<void> {
    const g = (this.curtain ??= this.scene.add.graphics().setDepth(IRIS_DEPTH));
    const far = Math.hypot(Math.max(at.x, VIEW_WIDTH - at.x), Math.max(at.y, VIEW_HEIGHT - at.y)) + 2;
    const draw = (open: number) => {
      const r = far * open;
      g.clear().fillStyle(PALETTE.dark, 1);
      for (let y = 0; y < VIEW_HEIGHT; y++) {
        const w = Math.sqrt(Math.max(0, r * r - (y + 0.5 - at.y) ** 2));
        const x0 = Math.round(at.x - w);
        const x1 = Math.round(at.x + w);
        if (w < 0.5) g.fillRect(0, y, VIEW_WIDTH, 1);
        else {
          if (x0 > 0) g.fillRect(0, y, x0, 1);
          if (x1 < VIEW_WIDTH) g.fillRect(x1, y, VIEW_WIDTH - x1, 1);
        }
      }
    };
    return new Promise((resolve) => {
      draw(out ? 1 : 0);
      this.scene.tweens.addCounter({
        from: out ? 1 : 0,
        to: out ? 0 : 1,
        duration: ms,
        ease: out ? 'Quad.easeIn' : 'Quad.easeOut',
        onUpdate: (tween) => draw(tween.getValue() ?? 0),
        onComplete: () => {
          if (!out) {
            g.destroy();
            this.curtain = null;
          } else draw(0);
          resolve();
        },
      });
    });
  }
}
