/**
 * Codex complet en une seule partie : quelles espèces resteraient impossibles à obtenir ?
 *
 * On part de ce que le simulateur a vraiment atteint : zones de rencontres explorées (sources
 * inépuisables) et exemplaires uniques (cadeaux, échanges, fossiles, créatures fixes). Un seul
 * exemplaire suffit pour une lignée en ligne droite ; il en faut un par branche quand une espèce
 * a plusieurs évolutions. Les objets d'évolution doivent être en vente, ou trouvés en nombre.
 */
import { CREATURES, ENCOUNTERS, SHOPS, WORLD, getCreature } from '../../../src/data';
import type { SimulationResult } from './simulator';

export interface ObtainReport {
  /** Espèces impossibles, avec la raison. */
  missing: Array<{ species: number; reason: string }>;
  wild: Set<number>;
}

export function obtainable(result: Pick<SimulationResult, 'hunted' | 'uniques' | 'state'>): ObtainReport {
  const wild = new Set<number>();
  for (const zone of ENCOUNTERS) {
    for (const [method, slots] of Object.entries(zone.tables)) {
      if (result.hunted.has(`${zone.id}:${method}`)) for (const s of slots ?? []) wild.add(s.species);
    }
  }
  const uniques = new Map<number, number>();
  for (const s of result.uniques) uniques.set(s, (uniques.get(s) ?? 0) + 1);

  const visited = new Set(result.state.world.visited);
  const sold = new Set(WORLD.maps.filter((m) => m.city?.shop && visited.has(m.id)).flatMap((m) => SHOPS.find((s) => s.id === m.city!.shop)?.stock ?? []));
  const missing: ObtainReport['missing'] = [];
  const itemUses = new Map<string, number>();

  /** Exemplaires de cette espèce qu'il faut avoir eus pour voir toute sa descendance. */
  const needed = (species: number): number => {
    const children = getCreature(species).evolutions.filter((e) => !wild.has(e.to));
    return Math.max(1, children.reduce((sum, e) => sum + Math.max(0, needed(e.to) - (uniques.get(e.to) ?? 0)), 0));
  };

  /** Exemplaires qu'on peut avoir (Infinity : sauvage, donc autant qu'on veut). */
  const available = (species: number): number => {
    if (wild.has(species)) return Infinity;
    const from = getCreature(species).evolvesFrom;
    return (uniques.get(species) ?? 0) + (from === null ? 0 : available(from));
  };

  for (const c of CREATURES) {
    if (wild.has(c.id)) continue;
    const got = available(c.id);
    if (got === 0) {
      missing.push({ species: c.id, reason: 'aucune source' });
      continue;
    }
    if (got < needed(c.id)) missing.push({ species: c.id, reason: `${got} exemplaire(s) pour ${needed(c.id)} évolutions` });
    const evolution = c.evolvesFrom === null ? undefined : getCreature(c.evolvesFrom).evolutions.find((e) => e.to === c.id);
    if (evolution?.method === 'item' && (uniques.get(c.id) ?? 0) === 0) {
      itemUses.set(evolution.item, (itemUses.get(evolution.item) ?? 0) + 1);
      if (!sold.has(evolution.item) && (result.state.bag[evolution.item] ?? 0) < itemUses.get(evolution.item)!) {
        missing.push({ species: c.id, reason: `${evolution.item} introuvable en nombre suffisant` });
      }
    }
  }
  return { missing, wild };
}
