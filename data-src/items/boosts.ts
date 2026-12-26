/**
 * Boosts (cahier des charges, phase 5).
 *
 * Objets de combat, sur la créature active, jusqu'à la fin du combat ou du changement :
 * Attaque +, Défense +, Vitesse +, Spécial + (Attaque Spéciale) : +1 stage chacun.
 * Muscle + : taux de critique augmenté, comme Souffle Calme.
 * Défense Spé : 5 tours sans baisse de stats pour le camp, comme Voile Givré.
 *
 * Améliorations permanentes : PV Plus, Protéine, Fer, Carbone, Calcium, Zinc (+10 EV dans une stat,
 * dans les limites de 252 par stat et 510 au total) ; PP Plus ; Super Bonbon (+1 niveau).
 * Valeurs et prix : nouveaux, signalés dans docs/phase-5-nouveautes.md.
 */
import type { ItemSrc } from './define';

const VITAMIN_PRICE = 9800;
const VITAMIN_EV = 10;

export const BATTLE_BOOSTS_SRC: ItemSrc[] = [
  {
    id: 'x_attack',
    name: 'Attaque +',
    category: 'battle',
    price: 500,
    description: "En combat, augmente l'Attaque de la créature active.",
    effect: { kind: 'battleStat', stat: 'atk', stages: 1 },
  },
  {
    id: 'x_defense',
    name: 'Défense +',
    category: 'battle',
    price: 550,
    description: 'En combat, augmente la Défense de la créature active.',
    effect: { kind: 'battleStat', stat: 'def', stages: 1 },
  },
  {
    id: 'x_speed',
    name: 'Vitesse +',
    category: 'battle',
    price: 350,
    description: 'En combat, augmente la Vitesse de la créature active.',
    effect: { kind: 'battleStat', stat: 'spe', stages: 1 },
  },
  {
    id: 'x_special',
    name: 'Spécial +',
    category: 'battle',
    price: 350,
    description: "En combat, augmente l'Attaque Spéciale de la créature active.",
    effect: { kind: 'battleStat', stat: 'spa', stages: 1 },
  },
  {
    id: 'dire_hit',
    name: 'Muscle +',
    category: 'battle',
    price: 650,
    description: 'En combat, rend les coups critiques de la créature active bien plus probables.',
    effect: { kind: 'critBoost' },
  },
  {
    id: 'guard_spec',
    name: 'Défense Spé',
    category: 'battle',
    price: 700,
    description: 'En combat, empêche pendant 5 tours toute baisse des stats de votre camp.',
    effect: { kind: 'guard', turns: 5 },
  },
];

export const VITAMINS_SRC: ItemSrc[] = [
  {
    id: 'hp_up',
    name: 'PV Plus',
    category: 'vitamin',
    price: VITAMIN_PRICE,
    description: 'Augmente durablement les PV d\'une créature (+10 EV).',
    effect: { kind: 'ev', stat: 'hp', amount: VITAMIN_EV },
  },
  {
    id: 'protein',
    name: 'Protéine',
    category: 'vitamin',
    price: VITAMIN_PRICE,
    description: "Augmente durablement l'Attaque d'une créature (+10 EV).",
    effect: { kind: 'ev', stat: 'atk', amount: VITAMIN_EV },
  },
  {
    id: 'iron',
    name: 'Fer',
    category: 'vitamin',
    price: VITAMIN_PRICE,
    description: "Augmente durablement la Défense d'une créature (+10 EV).",
    effect: { kind: 'ev', stat: 'def', amount: VITAMIN_EV },
  },
  {
    id: 'carbos',
    name: 'Carbone',
    category: 'vitamin',
    price: VITAMIN_PRICE,
    description: "Augmente durablement la Vitesse d'une créature (+10 EV).",
    effect: { kind: 'ev', stat: 'spe', amount: VITAMIN_EV },
  },
  {
    id: 'calcium',
    name: 'Calcium',
    category: 'vitamin',
    price: VITAMIN_PRICE,
    description: "Augmente durablement l'Attaque Spéciale d'une créature (+10 EV).",
    effect: { kind: 'ev', stat: 'spa', amount: VITAMIN_EV },
  },
  {
    id: 'zinc',
    name: 'Zinc',
    category: 'vitamin',
    price: VITAMIN_PRICE,
    description: "Augmente durablement la Défense Spéciale d'une créature (+10 EV).",
    effect: { kind: 'ev', stat: 'spd', amount: VITAMIN_EV },
  },
  {
    id: 'pp_up',
    name: 'PP Plus',
    category: 'vitamin',
    price: VITAMIN_PRICE,
    description: "Augmente les PP maximum d'une attaque (3 fois au plus).",
    effect: { kind: 'ppUp' },
  },
  {
    id: 'rare_candy',
    name: 'Super Bonbon',
    category: 'vitamin',
    price: 4800,
    description: "Fait gagner un niveau à une créature.",
    effect: { kind: 'levelUp' },
  },
];
