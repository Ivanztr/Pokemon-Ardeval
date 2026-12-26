/**
 * Sphères (Poké Ball → Sphère, renommage de la phase 1).
 * Multiplicateurs officiels : ×1, ×1,5, ×2, capture assurée, ×1,5 (Safari).
 * Prix (phase 5, nouveaux) : 200, 600 et 800. La Sphère Maîtresse et la Sphère Safari
 * ne se vendent pas.
 */
import { NOT_FOR_SALE, type ItemSrc } from './define';

export const BALLS_SRC: ItemSrc[] = [
  {
    id: 'sphere',
    name: 'Sphère',
    category: 'ball',
    price: 200,
    description: 'Une sphère de capture ordinaire.',
    effect: { kind: 'ball', catchMultiplier: 1, guaranteed: false },
  },
  {
    id: 'super_sphere',
    name: 'Super Sphère',
    category: 'ball',
    price: 600,
    description: 'Une sphère plus efficace que la Sphère ordinaire (×1,5).',
    effect: { kind: 'ball', catchMultiplier: 1.5, guaranteed: false },
  },
  {
    id: 'hyper_sphere',
    name: 'Hyper Sphère',
    category: 'ball',
    price: 800,
    description: 'Une sphère très efficace (×2).',
    effect: { kind: 'ball', catchMultiplier: 2, guaranteed: false },
  },
  {
    id: 'master_sphere',
    name: 'Sphère Maîtresse',
    category: 'ball',
    price: NOT_FOR_SALE,
    description: 'La sphère ultime : elle capture à coup sûr.',
    effect: { kind: 'ball', catchMultiplier: 255, guaranteed: true },
  },
  {
    id: 'safari_sphere',
    name: 'Sphère Safari',
    category: 'ball',
    price: NOT_FOR_SALE,
    description: "Une sphère réservée à la Réserve Safari de l'Île Corallia (×1,5).",
    effect: { kind: 'ball', catchMultiplier: 1.5, guaranteed: false },
  },
];
