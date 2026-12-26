/** Sac de test du mode debug. */
import { AWAKENINGS, MACHINES, getItem } from '../../data';
import { addItem, type Bag } from '../../core/inventory/bag';

/**
 * Sac de test : un peu de chaque poche. Les quantités s'ajoutent pour les objets et les Sphères ;
 * DT, DE, Gemmes et objets rares sont donnés en un exemplaire.
 */
const TEST_BAG: Record<string, number> = {
  potion: 5,
  super_potion: 3,
  hyper_potion: 3,
  max_potion: 2,
  full_restore: 2,
  full_heal: 3,
  antidote: 2,
  paralyze_heal: 2,
  burn_heal: 2,
  ice_heal: 2,
  wake_up: 2,
  revive: 3,
  max_revive: 1,
  ether: 2,
  max_ether: 1,
  elixir: 1,
  max_elixir: 1,
  x_attack: 2,
  x_defense: 2,
  x_speed: 2,
  x_special: 2,
  dire_hit: 1,
  guard_spec: 1,
  hp_up: 2,
  protein: 2,
  iron: 2,
  carbos: 2,
  calcium: 2,
  zinc: 2,
  pp_up: 2,
  rare_candy: 5,
  fire_stone: 1,
  water_stone: 1,
  leaf_stone: 1,
  thunder_stone: 1,
  moon_stone: 1,
  bond_cable: 1,
  sphere: 10,
  super_sphere: 5,
  hyper_sphere: 5,
  master_sphere: 1,
  DT06: 1,
  DT17: 1,
  DT29: 1,
  DT40: 1,
  prism_bracelet: 1,
  bicycle: 1,
  old_rod: 1,
  item_finder: 1,
  summit_flute: 1,
  jaw_fossil: 1,
};

/** Le sac de test complet : objets ci-dessus, les 5 DE et les 15 Gemmes d'Éveil. */
export function testBag(): Record<string, number> {
  const bag = { ...TEST_BAG };
  for (const m of MACHINES) if (m.kind === 'field') bag[m.id] = 1;
  for (const a of AWAKENINGS) bag[a.gem.itemId] = 1;
  return bag;
}

/** Ajoute le sac de test : les quantités s'ajoutent pour les objets et les Sphères, le reste est en un exemplaire. */
export function fillTestBag(bag: Bag): void {
  for (const [id, count] of Object.entries(testBag())) {
    const pocket = getItem(id).pocket;
    if (pocket === 'items' || pocket === 'balls') addItem(bag, id, count);
    else bag[id] = 1;
  }
}
