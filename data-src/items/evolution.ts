/**
 * Objets d'évolution (phase 1). Les noms des pierres sont ceux du tableur (onglet Pokédex).
 * Seul le câble est renommé (Câble Link → Câble de Lien).
 * Prix (phase 5, nouveaux) : 2 100 pour une pierre ; le Câble de Lien est un cadeau de l'histoire.
 */
import { NOT_FOR_SALE, type ItemSrc } from './define';

const STONE_PRICE = 2100;

export const EVOLUTION_ITEMS_SRC = [
  {
    id: 'fire_stone',
    name: 'Pierre Feu',
    category: 'evolution',
    price: STONE_PRICE,
    description: 'Une pierre tiède veinée de rouge. Fait évoluer certaines créatures.',
    effect: null,
  },
  {
    id: 'water_stone',
    name: 'Pierre Eau',
    category: 'evolution',
    price: STONE_PRICE,
    description: "Une pierre bleue où l'on entend le ressac. Fait évoluer certaines créatures.",
    effect: null,
  },
  {
    id: 'leaf_stone',
    name: 'Pierre Plante',
    category: 'evolution',
    price: STONE_PRICE,
    description: 'Une pierre couverte de mousse qui ne sèche jamais. Fait évoluer certaines créatures.',
    effect: null,
  },
  {
    id: 'thunder_stone',
    name: 'Pierre Foudre',
    category: 'evolution',
    price: STONE_PRICE,
    description: 'Une pierre qui crépite au toucher. Fait évoluer certaines créatures.',
    effect: null,
  },
  {
    id: 'moon_stone',
    name: 'Pierre Lune',
    category: 'evolution',
    price: STONE_PRICE,
    description: 'Une pierre pâle qui brille faiblement la nuit. Fait évoluer certaines créatures.',
    effect: null,
  },
  {
    id: 'bond_cable',
    name: 'Câble de Lien',
    category: 'evolution',
    price: NOT_FOR_SALE,
    description:
      'Un câble tressé de fibres de Prismite. Fait évoluer immédiatement les créatures qui évoluent sinon au niveau 37.',
    effect: null,
  },
] as const satisfies readonly ItemSrc[];

export type EvolutionItemId = (typeof EVOLUTION_ITEMS_SRC)[number]['id'];
