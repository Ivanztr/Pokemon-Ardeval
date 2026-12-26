/**
 * Boutiques (cahier des charges, phase 5 ; bible : une Boutique dans chaque ville sauf Clairpré).
 * L'ordre suit la progression de la bible : Roccabrune, Sylvebois, Port-Azur, Voltaria, Brumemarais,
 * Dunesol, Cendrecime, Givrecime, Fleurville (par les Routes 15 et 16), Célestia, Plateau Aurore.
 *
 * Les stocks sont nouveaux (signalés dans docs/phase-5-nouveautes.md). Principes :
 * - les soins et les Sphères s'améliorent de ville en ville ;
 * - Voltaria, la métropole, a un grand magasin (boosts, pierres, quelques DT) ;
 * - Fleurville vend les trois pierres qui font évoluer Évoli, offert sur place ;
 * - les objets jamais vendus : Sphère Maîtresse, Sphère Safari, Rappel Max, Huiles, Élixirs, PP Plus,
 *   Super Bonbon, Câble de Lien, Gemmes, DE, objets clés et fossiles.
 */
import type { ShopData } from '../src/data/schema';

const CURES = ['antidote', 'paralyze_heal', 'burn_heal', 'ice_heal', 'wake_up'];
const X_ITEMS = ['x_attack', 'x_defense', 'x_speed', 'x_special'];

export const SHOPS_SRC: ShopData[] = [
  {
    id: 'roccabrune',
    city: 'Roccabrune',
    order: 1,
    stock: ['sphere', 'potion', 'antidote', 'paralyze_heal', 'burn_heal'],
  },
  {
    id: 'sylvebois',
    city: 'Sylvebois',
    order: 2,
    stock: ['sphere', 'potion', 'super_potion', ...CURES],
  },
  {
    id: 'port_azur',
    city: 'Port-Azur',
    order: 3,
    stock: ['sphere', 'super_sphere', 'potion', 'super_potion', ...CURES, ...X_ITEMS],
  },
  {
    id: 'voltaria',
    city: 'Voltaria',
    order: 4,
    stock: [
      'sphere',
      'super_sphere',
      'super_potion',
      'hyper_potion',
      'full_heal',
      'revive',
      ...CURES,
      ...X_ITEMS,
      'dire_hit',
      'guard_spec',
      'hp_up',
      'protein',
      'iron',
      'carbos',
      'calcium',
      'zinc',
      'fire_stone',
      'water_stone',
      'leaf_stone',
      'thunder_stone',
      'moon_stone',
      'DT06',
      'DT07',
      'DT17',
      'DT29',
      'DT40',
      'DT45',
    ],
  },
  {
    id: 'brumemarais',
    city: 'Brumemarais',
    order: 5,
    stock: ['sphere', 'super_sphere', 'super_potion', ...CURES, 'full_heal', 'revive'],
  },
  {
    id: 'dunesol',
    city: 'Dunesol',
    order: 6,
    stock: ['super_sphere', 'hyper_sphere', 'super_potion', 'hyper_potion', ...CURES, 'full_heal', 'revive'],
  },
  {
    id: 'cendrecime',
    city: 'Cendrecime',
    order: 7,
    stock: ['super_sphere', 'hyper_sphere', 'hyper_potion', 'max_potion', 'burn_heal', 'full_heal', 'revive', ...X_ITEMS],
  },
  {
    id: 'givrecime',
    city: 'Givrecime',
    order: 8,
    stock: ['super_sphere', 'hyper_sphere', 'hyper_potion', 'max_potion', 'ice_heal', 'full_heal', 'revive', 'dire_hit', 'guard_spec'],
  },
  {
    id: 'fleurville',
    city: 'Fleurville',
    order: 9,
    stock: ['super_sphere', 'hyper_sphere', 'super_potion', 'hyper_potion', 'full_heal', 'revive', 'water_stone', 'thunder_stone', 'fire_stone'],
  },
  {
    id: 'celestia',
    city: 'Célestia',
    order: 10,
    stock: ['hyper_sphere', 'hyper_potion', 'max_potion', 'full_restore', 'full_heal', 'revive', 'DT02', 'DT27', 'DT30', 'DT36'],
  },
  {
    id: 'plateau_aurore',
    city: 'Plateau Aurore',
    order: 11,
    stock: ['super_sphere', 'hyper_sphere', 'hyper_potion', 'max_potion', 'full_restore', 'full_heal', 'revive'],
  },
];
