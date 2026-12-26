/**
 * Clairpré (départ) et Route 1.
 * Bible : village de départ, labo d'Aubépine, maisons du joueur et de Léo ; ni arène ni Boutique.
 * Tableur (Objets) : la Canne est offerte par Hélène au début du jeu ; le Cherche-Objet par
 * l'assistant du labo après le badge 1.
 * Nouveau (signalé) : plans des cartes, panneaux, PNJ secondaires et leurs répliques, objets au sol,
 * l'assistant qui garde la sortie tant que le joueur n'a pas de starter, le lit qui soigne.
 * Phase 7 : Hélène, la Professeure et Kaël (après le générique) parlent par des scènes
 * (data-src/dialogues) ; Léo attend au labo ; indices discrets (tiroir, photo, logo).
 */
import { bed, blocker, defineMap, door, EVENT, giftItem, item, npc, rematch, sign, starterBall, trainer, warp } from '../define';

export const CLAIRPRE = defineMap({
  id: 'clairpre',
  name: 'Clairpré',
  biome: 'prairie',
  kind: 'city',
  city: { shop: null, fly: { x: 5, y: 5 } },
  region: { x: 47, y: 94 },
  connections: { left: 'route-01' },
  rows: [
    'TTTTTTTTTTTTTTTTTTTTTTTT',
    'T,,,,,,,,,,,,,,,,,,,,,,T',
    'T,,RRRRR,,,,,,,,RRRRR,,T',
    'T,,RRRRR,,,,,,,,RRRRR,,T',
    'T,,W|1|W,,,,,,,,W|2|W,,T',
    'T,,,,.,k,,,,,,,,,,.,,*,T',
    'T,,,,.,a,,,,,,,,,,.,***T',
    'T,,,,..............,,**T',
    'T,,,,,,,,,,,.,,,,,,,,,,T',
    ',F,,,,,,,,,,.,,,,,,,,,,T',
    '.d...........,RRRRRRR,,T',
    ',F,,,,,,,,,,.,RRRRRRR,,T',
    ',F,,,,,,,,,,.,W||3||W,,T',
    'T,,,,e,,,,,,.,,,,.,,,,,T',
    'T,~~~~~,,,,,......,,,,,T',
    'T,~~~~~,,b,,,,,,,,,*,,,T',
    'T,,~~~,,,,,,,,,,,,,***,T',
    'T,,,,,,,c,,,,,,,,,,,,,,T',
    'T,,,,,,,,,,,,,,,,,,,,,,T',
    'TTTTTTTTTTTTTTTTTTTTTTTT',
  ],
  legend: {
    '1': door('porte-joueur', 'maison-joueur', 'sortie'),
    '2': door('porte-leo', 'maison-leo', 'sortie'),
    '3': door('porte-labo', 'labo-aubepine', 'sortie'),
    a: sign(['CLAIRPRÉ', 'Là où les champs saluent le ciel.']),
    b: npc('fisher', 'left', ['Rien ne mord dans cette mare…', 'Mais une canne, ça sert partout ailleurs !'], { id: 'pecheur' }),
    c: item('potion'),
    d: blocker('flag:ev:a1-rival', ['Attends ! Les hautes herbes sont pleines de Pokémon sauvages.', 'Va d’abord au labo : la Professeure t’en confiera un.'], {
      look: 'assistant',
      facing: 'right',
      tile: '.',
      id: 'assistant-sortie',
    }),
    e: npc('kid', 'down', ['On dit que le Prisme Originel brillait au-dessus d’Ardéval…', 'Tu crois que c’est vrai ?'], { move: 'wander', id: 'enfant' }),
    k: npc('kael', 'left', 'Quand tu veux.', { name: 'Kaël', id: 'kael', script: EVENT('pg-kael'), showIf: 'flag:postgame' }),
  },
});

export const MAISON_JOUEUR = defineMap({
  id: 'maison-joueur',
  name: 'Maison',
  biome: 'interior',
  kind: 'interior',
  rows: [
    'ZZZZZZZZZZ',
    'ZBB__t$_2Z',
    'Z________Z',
    'Z__PP____Z',
    'Z__PP1___Z',
    'Z________Z',
    'Z________Z',
    'ZZZ3ZZZZZZ',
  ],
  legend: {
    '1': npc('mom', 'left', 'Bonjour, mon cœur.', { tile: '_', name: 'Hélène', id: 'helene', script: EVENT('helene') }),
    t: sign(['Un tiroir entrouvert. Dedans, un pendentif en argent gravé d’une étoile à huit branches.', 'Ta mère ne le porte jamais. Mais elle ne l’a jamais jeté non plus.'], { tile: 'B', id: 'tiroir' }),
    '2': bed(),
    '3': warp('[', 'sortie', 'clairpre', 'porte-joueur'),
  },
});

export const MAISON_LEO = defineMap({
  id: 'maison-leo',
  name: 'Maison de Léo',
  biome: 'interior',
  kind: 'interior',
  rows: [
    'ZZZZZZZZZZ',
    'ZB$_BB__+Z',
    'Z________Z',
    'Z__PP____Z',
    'Z__PP_1__Z',
    'Z________Z',
    'Z________Z',
    'ZZZ2ZZZZZZ',
  ],
  legend: {
    '1': npc('woman', 'left', ['Léo ? Il est parti au labo dès l’aube.', 'Il ne tient pas en place, ce garçon !'], { tile: '_', id: 'voisine' }),
    '2': warp('[', 'sortie', 'clairpre', 'porte-leo'),
  },
});

export const LABO_AUBEPINE = defineMap({
  id: 'labo-aubepine',
  name: 'Labo de la Professeure Aubépine',
  biome: 'lab',
  kind: 'interior',
  rows: [
    'ZZZZZZZZZZZZZ',
    'ZpBBB___BBBBZ',
    'Z_____1_____Z',
    'Z___tabc____Z',
    'Z__l_____5__Z',
    'Z_q$_____$$_Z',
    'Z___________Z',
    'ZPP_____2_PPZ',
    'Z___________Z',
    'Z__3________Z',
    'ZZZZZZ4ZZZZZZ',
  ],
  legend: {
    '1': npc('professor', 'down', ['Te voilà ! Trois Sphères t’attendent sur la table.'], {
      tile: '_',
      name: 'Pr. Aubépine',
      id: 'aubepine',
      script: EVENT('lab-aubepine'),
      showIf: '!flag:ev:a4-pantheon',
    }),
    '5': npc('leo', 'left', ['Grand-mère dit que je choisirai après toi.', 'C’est pas juste, c’est moi son petit-fils !'], {
      tile: '_',
      name: 'Léo',
      id: 'leo',
      showIf: '!flag:ev:a1-rival',
    }),
    // Post-game : un nouveau professeur, et Léo pour assistant (revanche une fois par semaine).
    t: npc('tilleul', 'down', ['Bienvenue au labo.'], { tile: '_', name: 'Pr. Tilleul', id: 'tilleul', script: EVENT('pg-professeur'), showIf: 'flag:postgame' }),
    l: npc('leo', 'right', [], { tile: '_', name: 'Léo', id: 'leo-assistant', script: rematch('leo-8', { rival: true }), showIf: 'flag:postgame' }),
    p: sign(['Une vieille photo d’équipe : une dizaine de chercheurs en blouse, devant un bâtiment au bord de la mer.', 'L’un des visages a été rayé au feutre noir.'], { tile: 'B', id: 'photo' }),
    q: sign('Un appareil d’analyse dernier cri. Un petit logo est gravé dessous : PRISMATECH.', { tile: '$', id: 'appareil' }),
    a: starterBall(1),
    b: starterBall(4),
    c: starterBall(7),
    '2': npc('assistant', 'down', 'Le labo étudie les Pokémon de toute la région.', {
      tile: '_',
      name: 'Assistant',
      id: 'assistant',
      script: giftItem(
        'item_finder',
        ['Bravo pour ton premier badge !', 'Tiens, un Cherche-Objet : il sonne quand un objet est caché près de toi.'],
        'Le Cherche-Objet t’aide à trouver les objets enfouis. Utilise-le depuis ton Sac.',
        { requires: 'badge:1', notYet: 'Reviens me voir quand tu auras gagné ton premier badge à Roccabrune !' },
      ),
    }),
    '3': npc('scientist', 'up', 'La Professeure travaille ici depuis plus de quarante ans.', { tile: '_', id: 'chercheur', move: 'wander' }),
    '4': warp('[', 'sortie', 'clairpre', 'porte-labo'),
  },
});

export const ROUTE_01 = defineMap({
  id: 'route-01',
  name: 'Route 1',
  biome: 'prairie',
  kind: 'route',
  encounters: 'route-01',
  connections: { right: 'clairpre', left: 'roccabrune' },
  rows: [
    'TTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTT',
    'T,,,,"""""""",,,,,,,,,,,,,,,,""""""",,,T',
    'T,,,,"""""""",,,,,,a,,,,,,,,,""""""",,,T',
    'T,,,,"""""""",,,,,,,,,,,,,,,,""""""",,,T',
    'T,,,,,,,,,vvvvvvvvvvvvvvvv,,,,,,,,,,,,,T',
    ',,,,,,,,,,,,,,,,,,,,,,,,b,,,,,,,,,,,,,,,',
    '........................................',
    '........................................',
    ',,,,,,,,,,,,c,,,,,,,,,,,,,,,,,,,,,,,,,,,',
    'T,,,,,,,,,,,,,,,,,,,,,,,,,,,,,,,,,,,,,,T',
    'T"""""""""",,,,,,,,,,,,TT""""""""""""""T',
    'T"""""""""",,,,,d,,,,,,TT""""""""""""""T',
    'T"""""""""",,,,,,,,,,,,TT"""""""""""e""T',
    'TTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTT',
  ],
  legend: {
    a: item('sphere', 2),
    b: trainer('r1-gamin-theo', 'down', 'youngster'),
    c: trainer('r1-fillette-lou', 'up', 'lass'),
    d: sign(['ROUTE 1', 'Est : Clairpré — Ouest : Roccabrune']),
    e: item('potion', 1, { tile: '"' }),
  },
});
