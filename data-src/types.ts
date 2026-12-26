/**
 * Les 18 types et la table d'efficacité moderne.
 *
 * Chaque type liste son efficacité EN ATTAQUE contre les types défenseurs :
 *   superEffective   ×2
 *   notVeryEffective ×0,5
 *   noEffect         ×0
 * Un type défenseur absent des trois listes subit ×1.
 * Contre un double type, les deux multiplicateurs se multiplient (src/core/types/chart.ts).
 *
 * Les couleurs sont propres à Ardéval (palette d'interface, pas de reprise d'une palette existante).
 * « Électrique » remplace « Électrik » (renommage validé en phase 1).
 */
import type { TypeData } from '../src/data/schema';

export const TYPES_SRC: TypeData[] = [
  {
    id: 'normal',
    name: 'Normal',
    short: 'Nor',
    color: '#B5AE8C',
    superEffective: [],
    notVeryEffective: ['rock', 'steel'],
    noEffect: ['ghost'],
  },
  {
    id: 'fire',
    name: 'Feu',
    short: 'Feu',
    color: '#E8692C',
    superEffective: ['grass', 'ice', 'bug', 'steel'],
    notVeryEffective: ['fire', 'water', 'rock', 'dragon'],
    noEffect: [],
  },
  {
    id: 'water',
    name: 'Eau',
    short: 'Eau',
    color: '#3D7DD8',
    superEffective: ['fire', 'ground', 'rock'],
    notVeryEffective: ['water', 'grass', 'dragon'],
    noEffect: [],
  },
  {
    id: 'grass',
    name: 'Plante',
    short: 'Pla',
    color: '#4FA84A',
    superEffective: ['water', 'ground', 'rock'],
    notVeryEffective: ['fire', 'grass', 'poison', 'flying', 'bug', 'dragon', 'steel'],
    noEffect: [],
  },
  {
    id: 'electric',
    name: 'Électrique',
    short: 'Éle',
    color: '#F2C12E',
    superEffective: ['water', 'flying'],
    notVeryEffective: ['grass', 'electric', 'dragon'],
    noEffect: ['ground'],
  },
  {
    id: 'ice',
    name: 'Glace',
    short: 'Gla',
    color: '#7FD3E0',
    superEffective: ['grass', 'ground', 'flying', 'dragon'],
    notVeryEffective: ['fire', 'water', 'ice', 'steel'],
    noEffect: [],
  },
  {
    id: 'fighting',
    name: 'Combat',
    short: 'Com',
    color: '#B33A2E',
    superEffective: ['normal', 'ice', 'rock', 'dark', 'steel'],
    notVeryEffective: ['poison', 'flying', 'psychic', 'bug', 'fairy'],
    noEffect: ['ghost'],
  },
  {
    id: 'poison',
    name: 'Poison',
    short: 'Poi',
    color: '#8E44A6',
    superEffective: ['grass', 'fairy'],
    notVeryEffective: ['poison', 'ground', 'rock', 'ghost'],
    noEffect: ['steel'],
  },
  {
    id: 'ground',
    name: 'Sol',
    short: 'Sol',
    color: '#C9A15A',
    superEffective: ['fire', 'electric', 'poison', 'rock', 'steel'],
    notVeryEffective: ['grass', 'bug'],
    noEffect: ['flying'],
  },
  {
    id: 'flying',
    name: 'Vol',
    short: 'Vol',
    color: '#8FA7E6',
    superEffective: ['grass', 'fighting', 'bug'],
    notVeryEffective: ['electric', 'rock', 'steel'],
    noEffect: [],
  },
  {
    id: 'psychic',
    name: 'Psy',
    short: 'Psy',
    color: '#E0528A',
    superEffective: ['fighting', 'poison'],
    notVeryEffective: ['psychic', 'steel'],
    noEffect: ['dark'],
  },
  {
    id: 'bug',
    name: 'Insecte',
    short: 'Ins',
    color: '#93A81F',
    superEffective: ['grass', 'psychic', 'dark'],
    notVeryEffective: ['fire', 'fighting', 'poison', 'flying', 'ghost', 'steel', 'fairy'],
    noEffect: [],
  },
  {
    id: 'rock',
    name: 'Roche',
    short: 'Roc',
    color: '#A08A4A',
    superEffective: ['fire', 'ice', 'flying', 'bug'],
    notVeryEffective: ['fighting', 'ground', 'steel'],
    noEffect: [],
  },
  {
    id: 'ghost',
    name: 'Spectre',
    short: 'Spe',
    color: '#5D4B8A',
    superEffective: ['psychic', 'ghost'],
    notVeryEffective: ['dark'],
    noEffect: ['normal'],
  },
  {
    id: 'dragon',
    name: 'Dragon',
    short: 'Dra',
    color: '#4E3FC4',
    superEffective: ['dragon'],
    notVeryEffective: ['steel'],
    noEffect: ['fairy'],
  },
  {
    id: 'dark',
    name: 'Ténèbres',
    short: 'Tén',
    color: '#4A3B33',
    superEffective: ['psychic', 'ghost'],
    notVeryEffective: ['fighting', 'dark', 'fairy'],
    noEffect: [],
  },
  {
    id: 'steel',
    name: 'Acier',
    short: 'Aci',
    color: '#8FA0B0',
    superEffective: ['ice', 'rock', 'fairy'],
    notVeryEffective: ['fire', 'water', 'electric', 'steel'],
    noEffect: [],
  },
  {
    id: 'fairy',
    name: 'Fée',
    short: 'Fée',
    color: '#E58FC0',
    superEffective: ['fighting', 'dragon', 'dark'],
    notVeryEffective: ['fire', 'poison', 'steel'],
    noEffect: [],
  },
];
