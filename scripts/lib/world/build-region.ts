/**
 * Données de la carte de la région (src/data/region.json) : lieux projetés sur l'image, et à quel lieu
 * appartient chaque carte du jeu et chaque zone de rencontres.
 *
 * Un intérieur (maison, arène, gare…) appartient au lieu le plus proche en suivant les portes.
 * Les intérieurs génériques (Centre, Boutique, maison) n'ont pas de lieu : le jeu regarde d'où l'on vient.
 */
import { PAL } from '../../../data-src/palette';
import { BIOMES, BIOME_NAMES } from '../../../data-src/world/biomes';
import { REGION_HEIGHT, REGION_WIDTH, SPOTS, project, type Pt } from '../../../data-src/world/region';
import type { BiomeData, RegionData, RegionSpot } from '../../../src/data/schema';
import type { CompiledMap } from './compile-map';

/** Couleur voisine dans sa gamme de la palette (+1 : plus claire, -1 : plus sombre). */
function neighbour(color: string, step: 1 | -1): string {
  // Le sable et la terre se prolongent : le plus sombre des sables donne sur une terre.
  const ramps: Array<readonly string[]> = [[...PAL.earth.slice(0, 4), ...PAL.sand], ...Object.values(PAL)];
  const ramp = ramps.find((r) => r.includes(color));
  if (!ramp) return color;
  return ramp[Math.min(ramp.length - 1, Math.max(0, ramp.indexOf(color) + step))]!;
}

function middle(path: readonly Pt[]): Pt {
  const lengths = path.slice(1).map((p, i) => Math.hypot(p[0] - path[i]![0], p[1] - path[i]![1]));
  let left = lengths.reduce((a, b) => a + b, 0) / 2;
  for (let i = 0; i < lengths.length; i++) {
    const l = lengths[i]!;
    if (left <= l) {
      const [a, b] = [path[i]!, path[i + 1]!];
      return [a[0] + ((b[0] - a[0]) * left) / l, a[1] + ((b[1] - a[1]) * left) / l];
    }
    left -= l;
  }
  return path[path.length - 1]!;
}

export function buildRegion(maps: ReadonlyMap<string, CompiledMap>, errors: string[]): RegionData {
  const spots: RegionSpot[] = [];
  const mapSpot: Record<string, string> = {};
  for (const src of SPOTS) {
    if (spots.some((s) => s.id === src.id)) errors.push(`Région : lieu ${src.id} défini deux fois`);
    if (!BIOMES[src.biome]) errors.push(`Région : ${src.id}, biome inconnu « ${src.biome} »`);
    const point = src.at ?? (src.path ? middle(src.path) : null);
    if (!point) {
      errors.push(`Région : ${src.id} n’a pas de position`);
      continue;
    }
    const [x, y] = project(point);
    if (x < 0 || y < 0 || x >= REGION_WIDTH || y >= REGION_HEIGHT) errors.push(`Région : ${src.id} hors de l’image`);
    spots.push({ id: src.id, name: src.name, kind: src.kind, biome: src.biome, x: Math.round(x), y: Math.round(y), note: src.note });
    for (const id of src.maps ?? [src.id]) {
      const map = maps.get(id);
      if (!map) errors.push(`Région : ${src.id} couvre une carte inconnue (${id})`);
      if (mapSpot[id]) errors.push(`Région : la carte ${id} appartient à deux lieux`);
      if (src.kind === 'city' && id === src.id && map && map.model.name !== src.name) errors.push(`Région : ${src.id} s’appelle « ${map.model.name} » dans le jeu`);
      mapSpot[id] = src.id;
    }
  }

  // Parcours en largeur par les portes, depuis les cartes déjà placées.
  let grew = true;
  while (grew) {
    grew = false;
    const found: Array<[string, string]> = [];
    for (const { model } of maps.values()) {
      if (mapSpot[model.id] || model.generic) continue;
      for (const o of model.objects) {
        const spot = o.type === 'warp' ? mapSpot[o.to] : undefined;
        if (!spot) continue;
        found.push([model.id, spot]);
        break;
      }
    }
    for (const [id, spot] of found) {
      mapSpot[id] = spot;
      grew = true;
    }
  }
  const zoneSpots: Record<string, string[]> = {};
  for (const { model } of maps.values()) {
    const spot = mapSpot[model.id];
    if (!spot) {
      if (!model.generic) errors.push(`Région : la carte ${model.id} n’appartient à aucun lieu`);
      continue;
    }
    if (!model.encounters) continue;
    const list = (zoneSpots[model.encounters] ??= []);
    if (!list.includes(spot)) list.push(spot);
  }
  return { width: REGION_WIDTH, height: REGION_HEIGHT, spots, mapSpot, zoneSpots };
}

export function buildBiomes(used: readonly string[], errors: string[]): BiomeData[] {
  return used.map((id) => {
    const name = BIOME_NAMES[id];
    if (!name) errors.push(`Biome ${id} : nom manquant`);
    const theme = BIOMES[id];
    if (!theme) errors.push(`Biome ${id} : thème manquant`);
    const { ground, path, sand, tall, groundStyle } = theme ?? BIOMES.prairie!;
    const soft = groundStyle === 'snow' || groundStyle === 'ash' || id === 'desert' || id === 'ruins';
    const [, , dust] = groundStyle === 'grass' ? path : ground;
    // La poussière est plus claire que le sol d'où elle monte, la trace de pas plus sombre.
    return { id, name: name ?? id, grass: [...tall], dust: [dust!, neighbour(dust!, 1)], print: neighbour(soft ? ground[0]! : sand[0]!, -1), soft };
  });
}
