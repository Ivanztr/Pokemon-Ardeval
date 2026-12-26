/**
 * Carte de la région : biomes, 12 villes (rouges une fois visitées), 24 routes et lieux spéciaux.
 * Flèches : lieu suivant dans cette direction ; B : retour.
 * Trois usages : consulter, choisir une ville où s'envoler (A), montrer les habitats du Codex.
 */
import type Phaser from 'phaser';
import { PALETTE, VIEW_WIDTH } from '../../config';
import { REGION, getBiome } from '../../data';
import type { RegionSpot } from '../../data/schema';
import type { Dir } from '../../core/world/geometry';
import { nextSpot } from '../../core/world/region';
import { sfx } from '../../systems/audio/player';
import type { Controls } from '../../systems/input';
import { roundedBox } from '../frame';
import { addSprite } from '../sprites';
import { addText, type PixelText } from '../text';
import type { UiStack } from '../widget';
import { ScreenView } from './screen-view';

export const REGION_TEXTURE = 'region-map';
export const REGION_IMAGE_URL = 'sprites/region.png';

/** L'image passe de 2 pixels sous le bandeau : il reste la place de deux lignes en bas. */
const MAP_Y = 13;
const FOOTER_Y = MAP_Y + REGION.height;
/** Largeur de la note d'un lieu, sous la carte (tests/ui.test.ts). */
export const REGION_NOTE_WIDTH = VIEW_WIDTH - 14;
const PLATE_H = 14;
const DIRS: readonly Dir[] = ['up', 'down', 'left', 'right'];

export interface RegionMapOptions {
  mode: 'view' | 'fly' | 'habitat';
  /** Lieu où se trouve le joueur. */
  here: string | null;
  /** Villes visitées. */
  visited: readonly string[];
  title?: string;
  /** Lieux qui clignotent (habitats). */
  highlight?: readonly string[];
}

export class RegionMapView extends ScreenView {
  /** Lieux où le curseur peut s'arrêter. */
  private readonly stops: readonly RegionSpot[];
  private current: RegionSpot;
  private chosen: string | null = null;
  private cursor: Phaser.GameObjects.Graphics | null = null;
  /** Note du lieu (deux lignes au plus), et son biome à droite. */
  private readonly footer: PixelText[] = [];
  /** Nom du lieu visé, posé sur la carte à côté du curseur. */
  private plate: Phaser.GameObjects.Container | null = null;

  constructor(
    scene: Phaser.Scene,
    ui: UiStack,
    private readonly options: RegionMapOptions,
  ) {
    super(scene, ui);
    this.stops = options.mode === 'fly' ? REGION.spots.filter((s) => s.kind === 'city' && options.visited.includes(s.id)) : REGION.spots;
    const start = options.mode === 'habitat' ? options.highlight?.[0] : options.here;
    this.current = this.stops.find((s) => s.id === start) ?? this.stops[0] ?? REGION.spots[0]!;
  }

  /** Mode Envol : ville choisie, ou null. */
  async pick(): Promise<string | null> {
    await this.open();
    return this.chosen;
  }

  handleInput(controls: Controls): void {
    if (controls.justPressed('b')) {
      this.close();
      return;
    }
    if (controls.justPressed('a') && this.options.mode === 'fly') {
      this.chosen = this.current.id;
      this.close();
      return;
    }
    const dir = DIRS.find((d) => controls.justPressed(d));
    if (!dir) return;
    const next = nextSpot(this.stops, this.current, dir);
    if (!next) return;
    this.current = next;
    sfx('cursor');
    this.place();
  }

  protected render(): void {
    this.clear();
    const { mode, here, visited } = this.options;
    const help = mode === 'fly' ? 'A : s’envoler   B : retour' : 'B : retour';
    this.add(this.scene.add.image(0, MAP_Y, REGION_TEXTURE).setOrigin(0, 0));
    this.header(this.options.title ?? 'CARTE D’ARDÉVAL', help);
    this.frame(0, FOOTER_Y, VIEW_WIDTH, 160 - FOOTER_Y);

    const g = this.graphics();
    const highlight = this.options.highlight ?? [];
    for (const s of REGION.spots) {
      if (s.kind === 'route') continue;
      const y = s.y + MAP_Y;
      const known = s.kind === 'city' && visited.includes(s.id);
      const half = s.kind === 'city' ? 3 : 2;
      g.fillStyle(PALETTE.frameOuter, 1);
      g.fillRect(s.x - half, y - half, half * 2 + 1, half * 2 + 1);
      g.fillStyle(s.kind === 'city' ? (known ? PALETTE.accent : PALETTE.textLight) : PALETTE.hpMid, 1);
      g.fillRect(s.x - half + 1, y - half + 1, half * 2 - 1, half * 2 - 1);
    }
    for (const id of highlight) {
      const s = REGION.spots.find((spot) => spot.id === id);
      if (s) {
        const mark = this.graphics();
        roundedBox(mark, PALETTE.frameOuter, s.x - 5, s.y + MAP_Y - 5, 11, 11, 3);
        roundedBox(mark, PALETTE.accent, s.x - 4, s.y + MAP_Y - 4, 9, 9, 2);
        roundedBox(mark, PALETTE.hpLowLight, s.x - 3, s.y + MAP_Y - 3, 4, 3, 1);
        this.blink(mark);
      }
    }
    const me = here ? REGION.spots.find((s) => s.id === here) : undefined;
    if (me && mode !== 'habitat') this.blink(this.playerPin(me.x, me.y + MAP_Y));

    this.cursor = this.graphics();
    this.footer.length = 0;
    this.plate = null;
    this.footer.push(
      this.text(7, FOOTER_Y + 1, '', { font: 'small', wrapWidth: REGION_NOTE_WIDTH }),
      this.textRight(VIEW_WIDTH - 7, FOOTER_Y + 11, '', { font: 'small', color: PALETTE.textMuted }),
    );
    this.place();
  }

  /** « Vous êtes ici » : la tête du joueur, bonnet rouge et écharpe jaune. */
  private playerPin(x: number, y: number): Phaser.GameObjects.Image {
    return this.add(addSprite(this.scene, x - 4, y - 10, 'hero'));
  }

  private blink(target: Phaser.GameObjects.GameObject): void {
    this.scene.tweens.add({ targets: target, alpha: 0.25, duration: 420, yoyo: true, repeat: -1 });
  }

  private place(): void {
    const s = this.current;
    const g = this.cursor;
    if (!g) return;
    g.clear();
    const y = s.y + MAP_Y;
    // Quatre équerres blanches cernées de noir.
    for (const [sx, sy] of [[-1, -1], [1, -1], [-1, 1], [1, 1]] as const) {
      const bar = (color: number, r: number, long: number, thick: number) => {
        const px = s.x + sx * r;
        const py = y + sy * r;
        g.fillStyle(color, 1);
        g.fillRect(sx < 0 ? px : px - long + 1, sy < 0 ? py : py - thick + 1, long, thick);
        g.fillRect(sx < 0 ? px : px - thick + 1, sy < 0 ? py : py - long + 1, thick, long);
      };
      bar(PALETTE.frameOuter, 8, 6, 3);
      bar(PALETTE.panel, 7, 4, 1);
    }
    const [note, biome] = this.footer;
    note?.setText(s.note);
    biome?.setText(getBiome(s.biome).name);
    this.placeName(s, y);
  }

  /** Le nom s'écrit sous le lieu, ou au-dessus s'il n'y a pas la place, sans sortir de l'écran. */
  private placeName(s: RegionSpot, y: number): void {
    this.plate?.destroy();
    const seen = s.kind === 'city' && this.options.visited.includes(s.id) ? ' ✓' : '';
    const label = addText(this.scene, 5, 0, `${s.name}${seen}`, { color: PALETTE.textLight });
    const w = label.width + 10;
    const g = this.scene.add.graphics();
    roundedBox(g, PALETTE.frameOuter, 0, 0, w, PLATE_H, 2);
    roundedBox(g, PALETTE.header, 1, 1, w - 2, PLATE_H - 2, 1);
    const below = y + 10;
    const x = Math.max(2, Math.min(VIEW_WIDTH - w - 2, s.x - Math.round(w / 2)));
    const top = below + PLATE_H < FOOTER_Y ? below : y - 11 - PLATE_H;
    this.plate = this.add(this.scene.add.container(x, top, [g, label]));
  }
}

/** À appeler dans `preload()` de l'écran de chargement. */
export function loadRegionMap(scene: Phaser.Scene): void {
  scene.load.image(REGION_TEXTURE, REGION_IMAGE_URL);
}
