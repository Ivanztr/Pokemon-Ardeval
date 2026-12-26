/**
 * Génération du monde (phase 6) : cartes Tiled, jeux de tuiles, index des cartes,
 * rencontres, dresseurs et rapport. Appelé par scripts/build-data.ts.
 */
import { BIOMES, BIOME_IDS } from '../../../data-src/world/biomes';
import { ENCOUNTERS_SRC } from '../../../data-src/world/encounters';
import { HEAL_CENTRE, MAPS_SRC, REFUGE, START } from '../../../data-src/world/index';
import { TRAINERS_SRC } from '../../../data-src/world/trainers/index';
import type { Dataset, WorldIndex } from '../../../src/data/schema';
import { indexEntry, parseMapSource, resolveConnections, toTiled, type CompiledMap } from './compile-map';
import { compileBiome } from './visuals';
import { validateWorld } from './validate-world';
import { loadStory, validateStory } from '../story/validate-story';
import { unknownLineKeys } from '../../../data-src/world/trainers/index';
import { worldMarkdown } from './world-report';
import { buildBiomes, buildRegion } from './build-region';
import { paintRegion } from './region-art';
import { paintBackdrop } from '../art/battle/backdrops';
import { paintFxSheet } from '../art/battle/fx-sheet';
import { paintLogo, paintTitle } from '../art/title';
import { PROPS } from '../../../data-src/people';
import { PEOPLE_IDS, paintPeopleSheet } from '../art/people/sheet';
import { paintPropSheet } from '../art/people/props';

export interface WorldBuild {
  errors: string[];
  warnings: string[];
  /** Chemin relatif à la racine → contenu (texte ou PNG). */
  outputs: Record<string, string | Buffer>;
  counts: { maps: number; zones: number; trainers: number; biomes: number; events: number };
}

const json = (value: unknown) => `${JSON.stringify(value, null, 2)}\n`;
/** Cartes Tiled : une ligne par calque de tuiles serait illisible ; JSON compact mais stable. */
const compact = (value: unknown) => `${JSON.stringify(value)}\n`;

export function buildWorld(ds: Dataset): WorldBuild {
  const errors: string[] = [];
  const maps = new Map<string, CompiledMap>();
  for (const src of MAPS_SRC) {
    if (maps.has(src.id)) errors.push(`Carte ${src.id} définie deux fois`);
    if (!BIOMES[src.biome]) errors.push(`Carte ${src.id} : biome inconnu « ${src.biome} »`);
    maps.set(src.id, parseMapSource(src, errors));
  }
  resolveConnections(maps, errors);
  const itemIds = new Set([...ds.items.map((i) => i.id), ...ds.machines.map((m) => m.id)]);
  // Histoire (phase 7) : scènes et répliques des dresseurs.
  const story = loadStory(errors);
  const storyCheck = validateStory({
    story,
    maps: new Map([...maps].map(([id, m]) => [id, m.model])),
    trainerIds: new Set(TRAINERS_SRC.map((t) => t.id)),
    itemIds,
  });
  errors.push(...storyCheck.errors);
  for (const key of unknownLineKeys()) errors.push(`dialogues/trainers.json : dresseur inconnu « ${key} »`);
  const check = validateWorld({
    maps,
    zones: ENCOUNTERS_SRC,
    trainers: TRAINERS_SRC,
    itemIds,
    moveIds: new Set(ds.moves.map((m) => m.id)),
    storyTrainers: storyCheck.trainers,
    speciesCount: ds.creatures.length,
    start: START,
    healCentre: HEAL_CENTRE,
    refuge: REFUGE,
  });
  errors.push(...check.errors);

  const usedBiomes = BIOME_IDS.filter((b) => [...maps.values()].some((m) => m.model.biome === b));
  const index: WorldIndex = {
    start: START,
    healCentre: HEAL_CENTRE,
    refuge: REFUGE,
    maps: [...maps.values()].map(indexEntry),
    biomes: usedBiomes,
  };
  const region = buildRegion(maps, errors);
  const outputs: Record<string, string | Buffer> = {
    'src/data/world.json': json(index),
    'src/data/region.json': json(region),
    'src/data/biomes.json': json(buildBiomes(usedBiomes, errors)),
    'public/sprites/region.png': paintRegion(),
    'public/sprites/title.png': paintTitle().toImage().toPng(),
    'public/sprites/logo.png': paintLogo().toImage().toPng(),
    'public/sprites/people.png': paintPeopleSheet().toImage().toPng(),
    'public/sprites/props.png': paintPropSheet().toImage().toPng(),
    'public/sprites/battle-fx.png': paintFxSheet().toImage().toPng(),
    'src/data/people.json': json({ people: PEOPLE_IDS, props: PROPS }),
    'src/data/encounters.json': json(ENCOUNTERS_SRC),
    'src/data/trainers.json': json(TRAINERS_SRC),
    'src/data/story.json': json(story),
    'docs/generated/monde.md': worldMarkdown(ds, [...maps.values()], ENCOUNTERS_SRC, TRAINERS_SRC),
  };
  for (const biome of usedBiomes) {
    const models = [...maps.values()].map((m) => m.model).filter((m) => m.biome === biome);
    const visuals = compileBiome(BIOMES[biome]!, models);
    outputs[`public/tilesets/${biome}.png`] = visuals.png;
    outputs[`public/sprites/battle/${biome}.png`] = paintBackdrop(biome).toImage().toPng();
    for (const model of models) outputs[`public/maps/${model.id}.json`] = compact(toTiled(model, visuals));
  }

  return {
    errors,
    warnings: check.warnings,
    outputs,
    counts: { maps: maps.size, zones: ENCOUNTERS_SRC.length, trainers: TRAINERS_SRC.length, biomes: usedBiomes.length, events: story.events.length },
  };
}
