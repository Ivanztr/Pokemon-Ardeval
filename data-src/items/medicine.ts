/**
 * Soins (cahier des charges, phase 5) : PV, statuts, K.O. et PP.
 * Les noms sont ceux du cahier des charges. Huile Max et Élixir Max complètent les « … » de la liste.
 *
 * Correction de la phase 4 : la Guérison rend tous les PV et soigne le statut ;
 * le Total Soin soigne seulement le statut (noms français habituels).
 *
 * Valeurs (habituelles) : Potion 20 PV, Super Potion 60, Hyper Potion 120 ; Rappel : moitié des PV,
 * Rappel Max : tous ; Huile : 10 PP à une attaque, Élixir : 10 PP à chaque attaque.
 * Prix (nouveaux) : voir docs/phase-5-nouveautes.md. Les objets jamais vendus gardent un prix
 * pour la revente (la moitié).
 */
import type { ItemSrc } from './define';

export const MEDICINE_SRC: ItemSrc[] = [
  {
    id: 'potion',
    name: 'Potion',
    category: 'medicine',
    price: 200,
    description: 'Rend 20 PV à une créature.',
    effect: { kind: 'heal', hp: 20, cureStatus: false },
  },
  {
    id: 'super_potion',
    name: 'Super Potion',
    category: 'medicine',
    price: 700,
    description: 'Rend 60 PV à une créature.',
    effect: { kind: 'heal', hp: 60, cureStatus: false },
  },
  {
    id: 'hyper_potion',
    name: 'Hyper Potion',
    category: 'medicine',
    price: 1500,
    description: 'Rend 120 PV à une créature.',
    effect: { kind: 'heal', hp: 120, cureStatus: false },
  },
  {
    id: 'max_potion',
    name: 'Potion Max',
    category: 'medicine',
    price: 2500,
    description: 'Rend tous les PV à une créature.',
    effect: { kind: 'heal', hp: 'full', cureStatus: false },
  },
  {
    id: 'full_restore',
    name: 'Guérison',
    category: 'medicine',
    price: 3000,
    description: 'Rend tous les PV et soigne le statut et la confusion.',
    effect: { kind: 'heal', hp: 'full', cureStatus: true },
  },
  {
    id: 'full_heal',
    name: 'Total Soin',
    category: 'medicine',
    price: 400,
    description: 'Soigne tous les statuts, et la confusion en combat.',
    effect: { kind: 'cure', statuses: 'all' },
  },
  {
    id: 'antidote',
    name: 'Antidote',
    category: 'medicine',
    price: 200,
    description: "Soigne l'empoisonnement, même grave.",
    effect: { kind: 'cure', statuses: ['psn', 'tox'] },
  },
  {
    id: 'paralyze_heal',
    name: 'Anti-Para',
    category: 'medicine',
    price: 200,
    description: 'Soigne la paralysie.',
    effect: { kind: 'cure', statuses: ['par'] },
  },
  {
    id: 'burn_heal',
    name: 'Anti-Brûle',
    category: 'medicine',
    price: 200,
    description: 'Soigne la brûlure.',
    effect: { kind: 'cure', statuses: ['brn'] },
  },
  {
    id: 'ice_heal',
    name: 'Antigel',
    category: 'medicine',
    price: 200,
    description: 'Dégèle une créature gelée.',
    effect: { kind: 'cure', statuses: ['frz'] },
  },
  {
    id: 'wake_up',
    name: 'Réveil',
    category: 'medicine',
    price: 200,
    description: 'Réveille une créature endormie.',
    effect: { kind: 'cure', statuses: ['slp'] },
  },
  {
    id: 'revive',
    name: 'Rappel',
    category: 'medicine',
    price: 2000,
    description: 'Ranime une créature K.O. avec la moitié de ses PV.',
    effect: { kind: 'revive', fraction: 0.5 },
  },
  {
    id: 'max_revive',
    name: 'Rappel Max',
    category: 'medicine',
    price: 4000,
    description: 'Ranime une créature K.O. avec tous ses PV.',
    effect: { kind: 'revive', fraction: 1 },
  },
  {
    id: 'ether',
    name: 'Huile',
    category: 'medicine',
    price: 1200,
    description: "Rend 10 PP à l'une des attaques d'une créature.",
    effect: { kind: 'pp', amount: 10, allMoves: false },
  },
  {
    id: 'max_ether',
    name: 'Huile Max',
    category: 'medicine',
    price: 2000,
    description: "Rend tous les PP de l'une des attaques d'une créature.",
    effect: { kind: 'pp', amount: 'full', allMoves: false },
  },
  {
    id: 'elixir',
    name: 'Élixir',
    category: 'medicine',
    price: 3000,
    description: "Rend 10 PP à chacune des attaques d'une créature.",
    effect: { kind: 'pp', amount: 10, allMoves: true },
  },
  {
    id: 'max_elixir',
    name: 'Élixir Max',
    category: 'medicine',
    price: 4500,
    description: "Rend tous les PP de chacune des attaques d'une créature.",
    effect: { kind: 'pp', amount: 'full', allMoves: true },
  },
];
