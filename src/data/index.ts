/**
 * Accès typé aux données générées (src/data/*.json).
 * Les JSON sont produits par `npm run build:data` : ne les modifiez jamais à la main.
 */
import abilitiesJson from './abilities.json';
import awakeningsJson from './awakenings.json';
import biomesJson from './biomes.json';
import creaturesJson from './creatures.json';
import encountersJson from './encounters.json';
import itemsJson from './items.json';
import machinesJson from './machines.json';
import metaJson from './meta.json';
import movesJson from './moves.json';
import musicJson from './music.json';
import naturesJson from './natures.json';
import portraitsJson from './portraits.json';
import regionJson from './region.json';
import shopsJson from './shops.json';
import storyJson from './story.json';
import termsJson from './terms.json';
import trainersJson from './trainers.json';
import typesJson from './types.json';
import worldJson from './world.json';
import type {
  AbilityData,
  AwakeningData,
  BiomeData,
  CreatureData,
  DataMeta,
  EncounterZoneData,
  ItemData,
  MachineData,
  MoveData,
  MusicTheme,
  NatureData,
  PortraitData,
  RegionData,
  RegionSpot,
  ShopData,
  Terms,
  TrainerData,
  TypeData,
  TypeId,
  WorldIndex,
  WorldMapIndexEntry,
} from './schema';
import type { StoryData } from '../core/world/story';

export const META = metaJson as unknown as DataMeta;
export const TYPES = typesJson as unknown as TypeData[];
export const MOVES = movesJson as unknown as MoveData[];
export const CREATURES = creaturesJson as unknown as CreatureData[];
export const AWAKENINGS = awakeningsJson as unknown as AwakeningData[];
export const ABILITIES = abilitiesJson as unknown as AbilityData[];
export const MACHINES = machinesJson as unknown as MachineData[];
export const ITEMS = itemsJson as unknown as ItemData[];
export const NATURES = naturesJson as unknown as NatureData[];
export const SHOPS = shopsJson as unknown as ShopData[];
export const TERMS = termsJson as unknown as Terms;

function indexBy<T, K>(list: readonly T[], key: (item: T) => K): Map<K, T> {
  return new Map(list.map((item) => [key(item), item]));
}

const typeById = indexBy(TYPES, (t) => t.id);
const moveById = indexBy(MOVES, (m) => m.id);
const creatureById = indexBy(CREATURES, (c) => c.id);
const awakeningById = indexBy(AWAKENINGS, (a) => a.id);
const abilityById = indexBy(ABILITIES, (a) => a.id);
const machineById = indexBy(MACHINES, (m) => m.id);
const itemById = indexBy(ITEMS, (i) => i.id);
const natureById = indexBy(NATURES, (n) => n.id);
const shopById = indexBy(SHOPS, (s) => s.id);

function required<K, T>(map: Map<K, T>, key: K, label: string): T {
  const value = map.get(key);
  if (value === undefined) throw new Error(`${label} inconnu : ${String(key)}`);
  return value;
}

export const getType = (id: TypeId): TypeData => required(typeById, id, 'Type');
export const getMove = (id: string): MoveData => required(moveById, id, 'Attaque');
export const getCreature = (id: number): CreatureData => required(creatureById, id, 'Créature');
export const getAwakening = (id: string): AwakeningData => required(awakeningById, id, 'Forme Éveillée');
export const getAbility = (id: string): AbilityData => required(abilityById, id, 'Talent');
export const getMachine = (id: string): MachineData => required(machineById, id, 'Machine');
export const getItem = (id: string): ItemData => required(itemById, id, 'Objet');
export const getNature = (id: string): NatureData => required(natureById, id, 'Nature');
export const getShop = (id: string): ShopData => required(shopById, id, 'Boutique');

export const hasCreature = (id: number): boolean => creatureById.has(id);
export const hasMove = (id: string): boolean => moveById.has(id);
export const hasItem = (id: string): boolean => itemById.has(id);
export const hasNature = (id: string): boolean => natureById.has(id);

// --- Monde (phase 6) -------------------------------------------------------------------------

export const WORLD = worldJson as unknown as WorldIndex;
export const ENCOUNTERS = encountersJson as unknown as EncounterZoneData[];
export const TRAINERS = trainersJson as unknown as TrainerData[];

const zoneById = indexBy(ENCOUNTERS, (z) => z.id);
const trainerById = indexBy(TRAINERS, (t) => t.id);
const mapEntryById = indexBy(WORLD.maps, (m) => m.id);

export const getZone = (id: string): EncounterZoneData | undefined => zoneById.get(id);
export const getTrainer = (id: string): TrainerData => required(trainerById, id, 'Dresseur');
export const getMapEntry = (id: string): WorldMapIndexEntry => required(mapEntryById, id, 'Carte');
export const hasMap = (id: string): boolean => mapEntryById.has(id);

// --- Région et décors (phase 8) -------------------------------------------------------------------

export const REGION = regionJson as unknown as RegionData;
export const BIOMES = biomesJson as unknown as BiomeData[];
export const PORTRAITS = portraitsJson as unknown as PortraitData[];
export const MUSIC = musicJson as unknown as MusicTheme[];

const spotById = indexBy(REGION.spots, (s) => s.id);
const biomeById = indexBy(BIOMES, (b) => b.id);

export const getSpot = (id: string): RegionSpot => required(spotById, id, 'Lieu');
export const getBiome = (id: string): BiomeData => required(biomeById, id, 'Biome');

// --- Histoire (phase 7) ----------------------------------------------------------------------

export const STORY = storyJson as unknown as StoryData;
