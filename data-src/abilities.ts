/**
 * Talents. Seules les formes Éveillées en possèdent (règle du projet).
 * Chaque talent reprend exactement l'effet du talent prévu par le cahier des charges ;
 * seuls les noms sont propres à Ardéval.
 */
import type { AbilityData } from '../src/data/schema';

export const ABILITIES_SRC: AbilityData[] = [
  {
    id: 'mossy_mantle',
    name: 'Manteau Moussu',
    description: 'Divise par deux les dégâts des attaques Feu et Glace subies.',
    effect: { kind: 'resistTypes', types: ['fire', 'ice'], multiplier: 0.5 },
  },
  {
    id: 'brute_assault',
    name: 'Assaut Brut',
    description: 'Multiplie par 1,3 la puissance des attaques de contact.',
    effect: { kind: 'contactBoost', multiplier: 1.3 },
  },
  {
    id: 'blazing_dawn',
    name: 'Aube Ardente',
    description: "Fait briller le soleil dès l'entrée en combat, jusqu'à la fin du combat.",
    effect: { kind: 'weatherOnEntry', weather: 'sun' },
  },
  {
    id: 'brass_cannons',
    name: 'Canons de Laiton',
    description: 'Multiplie par 1,5 la puissance des attaques à canon ou à pulsation.',
    effect: { kind: 'flagBoost', flag: 'pulse', multiplier: 1.5 },
  },
  {
    id: 'pure_affinity',
    name: 'Affinité Pure',
    description: "Le bonus de même type (STAB) passe de ×1,5 à ×2.",
    effect: { kind: 'stabBoost', stab: 2 },
  },
  {
    id: 'true_aim',
    name: 'Visée Parfaite',
    description: 'Toutes les attaques lancées par ou contre le porteur touchent.',
    effect: { kind: 'alwaysHit' },
  },
  {
    id: 'mind_mirror',
    name: 'Esprit Miroir',
    description: "Copie le talent de l'adversaire, s'il en a un.",
    effect: { kind: 'copyFoeAbility' },
  },
  {
    id: 'nacre_shell',
    name: 'Coquille de Nacre',
    description: 'Le porteur ne subit jamais de coup critique.',
    effect: { kind: 'critImmunity' },
  },
  {
    id: 'misty_grip',
    name: 'Emprise Brumeuse',
    description: "L'adversaire ne peut ni fuir ni changer de créature.",
    effect: { kind: 'trapFoe' },
  },
  {
    id: 'mother_duo',
    name: 'Duo Maternel',
    description: "Le petit frappe aussi : chaque attaque touche deux fois, le second coup à 25 % de puissance.",
    effect: { kind: 'parentalHit', secondHitMultiplier: 0.25 },
  },
  {
    id: 'sky_breath',
    name: 'Souffle Céleste',
    description: 'Les attaques Normal deviennent de type Vol et gagnent ×1,2 de puissance.',
    effect: { kind: 'typeConvert', from: 'normal', to: 'flying', multiplier: 1.2 },
  },
  {
    id: 'abyssal_fury',
    name: 'Fureur Abyssale',
    description: "Ignore les talents de l'adversaire.",
    effect: { kind: 'ignoreFoeAbility' },
  },
  {
    id: 'unbending_heart',
    name: 'Cœur Inflexible',
    description: 'Augmente la Vitesse d\'un niveau quand le porteur a peur.',
    effect: { kind: 'boostOnFlinch', stat: 'spe', stages: 1 },
  },
  {
    id: 'eternal_vigil',
    name: 'Veille Éternelle',
    description: 'Le porteur ne peut pas être endormi.',
    effect: { kind: 'statusImmunity', status: 'slp' },
  },
];
