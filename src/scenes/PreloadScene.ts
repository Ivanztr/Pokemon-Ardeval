/**
 * Chargement : cartes d'Ardéval (public/maps, format Tiled), jeux de tuiles (public/tilesets)
 * et planches des sprites (public/sprites) : Pokémon, découpés à la demande (creature-sprites.ts),
 * portraits, personnages et objets de la carte (world-sprites.ts), décors et effets des combats.
 */
import { PALETTE, SCENES, VIEW_HEIGHT, VIEW_WIDTH } from '../config';
import { WORLD } from '../data';
import { ensureCreatureTexture, loadCreatureSheets } from '../systems/creature-sprites';
import { loadPortraits } from '../systems/portraits';
import { loadWorldSprites } from '../systems/world-sprites';
import { loadBackdrops } from '../ui/battle/backdrop';
import { loadFxSheet } from '../ui/battle/fx/paint';
import { loadRegionMap } from '../ui/screens/region-map-view';
import { addText } from '../ui/text';
import { XP_TONE, drawBar } from '../ui/bars';
import { drawPattern } from '../ui/frame';
import { BaseScene } from './base-scene';
import { mapCacheKey, tilesetTextureKey } from './overworld/world-view';

/** Rôles des trois starters (n° 1, 4 et 7), présentés sur l'écran titre. */
export const TITLE_CREATURES = [1, 4, 7] as const;

/** Paysage de l'écran titre (scripts/lib/art/title.ts). */
export const TITLE_TEXTURE = 'title-screen';
export const LOGO_TEXTURE = 'title-logo';

export class PreloadScene extends BaseScene {
  constructor() {
    super(SCENES.preload);
  }

  preload(): void {
    this.setupView();
    drawPattern(this.add.graphics());
    const label = addText(this, VIEW_WIDTH / 2, VIEW_HEIGHT / 2 - 14, 'Chargement…', { color: PALETTE.textLight }).setOrigin(0.5, 0);
    const bar = this.add.graphics();
    this.load.on('progress', (value: number) => {
      drawBar(bar.clear(), 40, VIEW_HEIGHT / 2 + 2, VIEW_WIDTH - 80, 8, value, XP_TONE);
    });
    this.load.on('loaderror', (file: { key: string }) => label.setText(`Fichier manquant : ${file.key}`));
    for (const biome of WORLD.biomes) this.load.image(tilesetTextureKey(biome), `tilesets/${biome}.png`);
    loadCreatureSheets(this);
    loadPortraits(this);
    loadWorldSprites(this);
    loadRegionMap(this);
    loadBackdrops(this);
    loadFxSheet(this);
    this.load.image(TITLE_TEXTURE, 'sprites/title.png');
    this.load.image(LOGO_TEXTURE, 'sprites/logo.png');
    for (const map of WORLD.maps) this.load.tilemapTiledJSON(mapCacheKey(map.id), `maps/${map.id}.json`);
  }

  create(): void {
    for (const species of TITLE_CREATURES) ensureCreatureTexture(this, species);
    this.scene.start(SCENES.title);
  }
}
