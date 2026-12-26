/**
 * Intérieurs génériques, partagés par toutes les villes : Centre de Soins, Boutique, maison.
 * Leur sortie (« @return ») ramène devant la porte par laquelle on est entré ; la Boutique vend
 * l'assortiment de la ville d'où l'on vient (data/shops.json).
 * Répliques des PNJ : nouvelles (signalées), volontairement valables dans toutes les villes.
 */
import { defineMap, exitReturn, npc, pc } from '../define';

export const CENTRE_DE_SOINS = defineMap({
  id: 'centre-de-soins',
  name: 'Centre de Soins',
  biome: 'interior',
  kind: 'interior',
  generic: true,
  rows: [
    'ZZZZZZZZZZZZZ',
    'ZBB___1___BBZ',
    'Z___KKKKK__2Z',
    'Z___________Z',
    'Z_PP_____PP_Z',
    'Z___________Z',
    'Z_3_______4_Z',
    'Z___________Z',
    'ZZZZZZ5ZZZZZZ',
  ],
  legend: {
    '1': npc('nurse', 'down', 'Bienvenue au Centre de Soins !', { tile: '_', name: 'Infirmière', script: { kind: 'heal' } }),
    '2': pc(),
    '3': npc('oldman', 'right', ['Le PC du Centre range tes Pokémon dans des boîtes.', 'Douze boîtes de trente places : de quoi voir venir !', 'Tiens, à la télé, ils repassent un vieux match de l’ancien Champion. Celui qui a disparu. Quel style il avait…'], { tile: '_', id: 'visiteur' }),
    '4': npc('girl', 'left', 'Quand mon équipe est fatiguée, je reviens toujours ici.', { tile: '_', id: 'dresseuse', move: 'wander' }),
    '5': exitReturn(),
  },
});

export const BOUTIQUE = defineMap({
  id: 'boutique',
  name: 'Boutique',
  biome: 'interior',
  kind: 'interior',
  generic: true,
  rows: [
    'ZZZZZZZZZZZ',
    'ZB1BBBBBBBZ',
    'ZKKK_____BZ',
    'Z________BZ',
    'Z_BB__BB__Z',
    'Z_______2_Z',
    'Z_________Z',
    'ZZZZ3ZZZZZZ',
  ],
  legend: {
    '1': npc('clerk', 'down', 'Bienvenue ! Que puis-je pour vous ?', { tile: '_', name: 'Vendeur', script: { kind: 'shop' } }),
    '2': npc('man', 'up', ['Les Sphères ne suffisent pas.', 'Il faut d’abord affaiblir le Pokémon sauvage.'], { tile: '_', id: 'client' }),
    '3': exitReturn(),
  },
});

export const MAISON = defineMap({
  id: 'maison',
  name: 'Maison',
  biome: 'interior',
  kind: 'interior',
  generic: true,
  rows: [
    'ZZZZZZZZZZ',
    'ZBB__BB_+Z',
    'Z________Z',
    'Z__PP____Z',
    'Z__PP_1__Z',
    'Z_______2Z',
    'Z________Z',
    'ZZZ3ZZZZZZ',
  ],
  legend: {
    '1': npc('woman', 'left', ['Bonjour ! Tu voyages seul ?', 'Fais attention à toi sur les routes.'], { tile: '_', id: 'habitante' }),
    '2': npc('kid', 'down', 'Plus tard, je serai Maître de la Ligue !', { tile: '_', id: 'enfant', move: 'wander' }),
    '3': exitReturn(),
  },
});
