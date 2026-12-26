/**
 * Cendrecime (arène, gare du téléphérique, sources chaudes, maison), le Cœur du Volcan, la Route 22,
 * l'Île Cendrée (labo abandonné, Caverne Interdite) et les Routes 12, 13 et 14.
 * Bible : ville dans la caldeira, forges et sources chaudes ; arène Feu (Ignace) aux plateformes au-dessus
 * de la lave ; Cœur du Volcan = Sulfura et Dracaufite Y (Bottes Ignifugées) ; R22 = mer volcanique (Surf) ;
 * Île Cendrée = labo abandonné du Projet M2 et Caverne Interdite (post-game, Mewtwo niv. 70, Mewtwoïtes) ;
 * R12 = côte de lave refroidie ; R13 = forêt de conifères ; R14 = col enneigé (téléphérique ou à pied).
 * Tableur : Forfait Téléphérique à la gare de Cendrecime après le badge 6 ; Salamèche offert s'il n'a pas
 * été choisi ; Ronflex endormi sur la Route 13 (Flûte des Cimes) ; Journal de Recherche brûlé au labo.
 * Nouveau (signalé) : plans, PNJ et répliques, objets au sol, sources chaudes qui soignent l'équipe,
 * niveau de le Salamèche offert (30), entrée du Cœur du Volcan sur la Route 12.
 * Phase 7 : Nyx attaque l'arène (a2-nyx), Léo indique l'Île Cendrée (a2-leo5), le Journal est trouvé
 * pendant la scène de Kaël au labo (a2-kael) ; Torin et Sulfura au Cœur du Volcan (a3-volcan) ;
 * Sulfura et la Caverne Interdite après le générique.
 */
import { HEAL, PZ, blocker, defineMap, door, giftCreature, giftItem, item, lever, npc, ride, sign, staticCreature, trainer, warp, zone } from '../define';

const VALVE = ['Vous tournez la vanne. Des plateformes de roche émergent de la lave, d’autres y sombrent !'];

export const CENDRECIME = defineMap({
  id: 'cendrecime',
  name: 'Cendrecime',
  biome: 'volcano',
  kind: 'city',
  city: { shop: 'cendrecime' },
  effects: ['heat'],
  region: { x: 24, y: 31 },
  connections: { up: 'route-12', down: 'route-11', left: 'route-22' },
  rows: [
    '############....##############',
    '#LL,,,,,,,,,....,,,,,,,,,,,LL#',
    '#L,GGGGGGG,,....,,RRRRR,,a,,L#',
    '#,,GGGGGGG,,....,,RRRRR,,,,,,#',
    '#,,W||1||W,,....,,W|2|W,,,,,,#',
    '#,,,,,.,,,,,....,,,,.,,,,,,,,#',
    '#,,,,,..............,,,,,,,,,#',
    '~~~~,,,,,,,,..,,,,,,,,,,,,,,,#',
    '~~~~,CCCCC,,..,,,,MMMMM,,,,,,#',
    '~~~~,CCCCC,,..,,b,MMMMM,,,,,,#',
    '~~~~,W|3|W,,..,,,,W|4|W,,,,,,#',
    '#~~~,,,.,,,,..,,,,,,.,,,,,,,,#',
    '#~~~,,,................,,,c,,#',
    '#,,,,,,,,,,,..,,,,,,,,,,,,,,,#',
    '#,,RRRRR,,,,..,,,,RRRRRRR,,,,#',
    '#,,RRRRR,,,,..,,,,RRRRRRR,d,,#',
    '#,,W|5|W,,,,..,,,,W||6||W,,,,#',
    '#LL,,,,,,,,,..,,,,,,,,,,,,,LL#',
    '###########....###############',
  ],
  legend: {
    '1': door('porte-arene', 'arene-cendrecime', 'sortie'),
    '2': door('porte-gare', 'gare-cendrecime', 'sortie'),
    '3': door('porte-centre', 'centre-de-soins', 'sortie'),
    '4': door('porte-boutique', 'boutique', 'sortie'),
    '5': door('porte-maison', 'maison-cendrecime', 'sortie'),
    '6': door('porte-sources', 'sources-cendrecime', 'sortie'),
    a: sign(['CENDRECIME', 'La cité de la caldeira.']),
    b: npc('smith', 'down', ['Les forges de Cendrecime tournent nuit et jour.', 'Ignace a appris le métier ici, avant de devenir Champion.'], { id: 'forgeron' }),
    c: npc('woman', 'left', ['Les sources chaudes de la ville soignent tout, même les Pokémon !', 'Le bâtiment au toit fumant, au sud.'], { id: 'baigneuse' }),
    d: npc('hiker', 'left', ['Au nord, la Route 12 longe la lave refroidie jusqu’aux forêts de conifères.', 'Pour Givrecime, le téléphérique est bien plus rapide que la montée à pied !'], { id: 'randonneur' }),
  },
});

export const ARENE_CENDRECIME = defineMap({
  id: 'arene-cendrecime',
  name: 'Arène de Cendrecime',
  biome: 'volcano',
  kind: 'interior',
  // Énigme (spec) : plateformes au-dessus de la lave, avec les Bottes Ignifugées. Les vannes font
  // monter une série de plateformes et sombrer l'autre ; la grande vanne ouvre l'accès à Ignace.
  rows: [
    '###############',
    '######,1,######',
    '######,,,######',
    '#######L#######',
    '#,,,,,,,,,,,3,#',
    '#LLLLLLLLLLLLL#',
    '#LLLLLLLLLLLLL#',
    '#LL,,,LLL2,,LL#',
    '#LL,a,LLL,b,LL#',
    '#LL,,,LLL,,,LL#',
    '#LLLLLLLLLLLLL#',
    '#LLLLLLLLLLLLL#',
    '#,,,,,,,,,,,,,#',
    '#,,c,,4,,,5,,,#',
    '#######6#######',
  ],
  overlays: [
    {
      if: PZ('arene-cendrecime', 'a'),
      rows: [
        '               ',
        '               ',
        '               ',
        '               ',
        '               ',
        '           H   ',
        '           H   ',
        '               ',
        '               ',
        '               ',
        '    H          ',
        '    H          ',
        '               ',
        '               ',
        '               ',
      ],
    },
    {
      if: '!' + PZ('arene-cendrecime', 'a'),
      rows: [
        '               ',
        '               ',
        '               ',
        '               ',
        '               ',
        '   H           ',
        '   H           ',
        '               ',
        '               ',
        '               ',
        '          H    ',
        '          H    ',
        '               ',
        '               ',
        '               ',
      ],
    },
    {
      if: PZ('arene-cendrecime', 'b'),
      rows: [
        '               ',
        '               ',
        '               ',
        '       H       ',
        '               ',
        '               ',
        '               ',
        '               ',
        '               ',
        '               ',
        '               ',
        '               ',
        '               ',
        '               ',
        '               ',
      ],
    },
  ],
  legend: {
    '1': trainer('ignace', 'down', 'ignace', { sight: 0 }),
    '2': trainer('arene-cendrecime-forgeron-bran', 'down', 'smith', { sight: 2 }),
    '3': trainer('arene-cendrecime-karateka-ugo', 'left', 'blackbelt', { sight: 4 }),
    '4': sign(['ARÈNE DE CENDRECIME', 'Champion : Ignace, le forgeron explosif.', 'Avis : Bottes Ignifugées obligatoires sur les plateformes.'], { tile: 'S' }),
    '5': npc('guide', 'left', ['Salut, futur champion !', 'Les vannes font monter des plateformes de roche… et en font couler d’autres. Sans Bottes Ignifugées, n’y pense même pas !', 'Ignace brûle tout sur son passage. L’Eau, le Sol et la Roche le refroidissent.'], { id: 'guide' }),
    '6': warp('[', 'sortie', 'cendrecime', 'porte-arene'),
    a: lever('a', 'valve', VALVE, { id: 'vanne-ile' }),
    c: lever('a', 'valve', VALVE, { id: 'vanne-quai' }),
    b: lever('b', 'valve', ['Vous tournez la grande vanne. La lave reflue devant le trône d’Ignace !'], { once: true, done: ['La grande vanne est ouverte à fond.'] }),
  },
});

export const GARE_CENDRECIME = defineMap({
  id: 'gare-cendrecime',
  name: 'Gare du téléphérique — Cendrecime',
  biome: 'interior',
  kind: 'interior',
  rows: [
    'ZZZZZZZZZZZZ',
    'Z__________Z',
    'ZUUUUUUUUUUZ',
    'Z__________Z',
    'Z__1____2__Z',
    'Z__________Z',
    'Z__________Z',
    'ZZZZ3ZZZZZZZ',
  ],
  legend: {
    '1': npc('clerk', 'down', 'Bienvenue à la gare du téléphérique.', {
      id: 'guichet',
      name: 'Guichetière',
      script: giftItem(
        'cable_car_pass',
        ['Le Badge Brasier ! Les dresseurs reconnus par Ignace voyagent gratuitement.', 'Voici ton Forfait Téléphérique. Bon voyage vers Givrecime !'],
        ['Avec ton Forfait, monte à bord quand tu veux.'],
        { requires: 'badge:6', notYet: ['Le téléphérique est réservé aux dresseurs titulaires du Badge Brasier.', 'Sinon, il reste la montée à pied par les Routes 12, 13 et 14 !'] },
      ),
    }),
    '2': npc('worker', 'down', 'Téléphérique pour Givrecime !', {
      id: 'conducteur',
      name: 'Conducteur',
      script: ride('gare-givrecime', 'sortie', ['Départ pour Givrecime. On y va ?'], 'La cabine s’élève au-dessus de la lave, puis des forêts, jusqu’aux neiges…', 'cable_car_pass'),
    }),
    '3': warp('[', 'sortie', 'cendrecime', 'porte-gare'),
  },
});

export const SOURCES_CENDRECIME = defineMap({
  id: 'sources-cendrecime',
  name: 'Sources chaudes de Cendrecime',
  biome: 'volcano',
  kind: 'interior',
  rows: [
    'ZZZZZZZZZZZZ',
    'Z~~~~~~~~~~Z',
    'Z~~~~~~~~~~Z',
    'Z__________Z',
    'Z__1_______Z',
    'Z_______2__Z',
    'Z__________Z',
    'ZZZZ3ZZZZZZZ',
  ],
  legend: {
    '1': npc('nurse', 'down', 'Bienvenue aux sources chaudes !', { tile: '_', id: 'hotesse', name: 'Hôtesse', script: HEAL }),
    '2': npc('oldman', 'up', ['Ah, rien de tel qu’un bain brûlant après une journée à la forge.'], { tile: '_', id: 'baigneur' }),
    '3': warp('[', 'sortie', 'cendrecime', 'porte-sources'),
  },
});

export const MAISON_CENDRECIME = defineMap({
  id: 'maison-cendrecime',
  name: 'Cendrecime',
  biome: 'interior',
  kind: 'interior',
  rows: [
    'ZZZZZZZZZZ',
    'ZBB__+__BZ',
    'Z________Z',
    'Z__PP_1__Z',
    'Z__PP____Z',
    'Z________Z',
    'ZZZ2ZZZZZZ',
  ],
  legend: {
    '1': npc('smith', 'down', 'Ce Salamèche dort près de ma forge depuis des mois.', {
      id: 'forgeronne',
      name: 'Braise',
      script: giftCreature(
        4,
        30,
        ['Il rêve d’aventure, ça se voit à ses flammes.', 'Prends-le avec toi, il sera plus heureux sur les routes !'],
        ['Salamèche se plaît avec toi ? Ses flammes n’ont jamais été aussi vives.'],
        { requires: 'flag:starter & !starter:4', notYet: ['Tu voyages déjà avec un Salamèche ! Deux, ça ferait trop de chaleur.'] },
      ),
    }),
    '2': warp('[', 'sortie', 'cendrecime', 'porte-maison'),
  },
});

export const ROUTE_12 = defineMap({
  id: 'route-12',
  name: 'Route 12',
  biome: 'ashcoast',
  kind: 'route',
  encounters: 'route-12',
  connections: { down: 'cendrecime', up: 'route-13' },
  rows: [
    '#####....###############',
    '#,,,,....,,,,,,,,~~~~~~#',
    '#,"""",,,,,,,,,,,~~~~~~#',
    '#,"""",,,a,,,,,,~~~~~~~#',
    '#,,,,,,,,,,,,,,,~~~b~~~#',
    '#,,,,""""""",,,,~~~~~~~#',
    '#,,,,""""""",,,,~~~~~~~#',
    '#,,,,,,,,,,,,c,,~~~~~~~#',
    '#Le,,,,,,,,,,,,,~~~~~~~#',
    '#LL,,""""""",,,,~~~~d~~#',
    '#,,,,""""""",,,,~~~~~~~#',
    '#,,,,,,,,,,,,,,,~~~~~~~#',
    '##########....##########',
  ],
  legend: {
    a: sign(['ROUTE 12', 'Côte de lave refroidie — Sud : Cendrecime — Nord : Route 13']),
    b: trainer('r12-nageur-titouan', 'left', 'swimmer', { tile: '~', sight: 3 }),
    c: trainer('r12-pecheur-armand', 'right', 'fisher', { sight: 3 }),
    d: item('DT33', 1, { tile: '~' }),
    e: warp('(', 'volcan', 'coeur-du-volcan', 'entree'),
  },
});

export const COEUR_DU_VOLCAN = defineMap({
  id: 'coeur-du-volcan',
  name: 'Cœur du Volcan',
  biome: 'volcano',
  kind: 'dungeon',
  encounters: 'coeur-du-volcan',
  weather: 'sun',
  effects: ['heat'],
  region: { x: 18, y: 18 },
  rows: [
    '######################',
    '#LLLLLLLLLLLLLLLLLLLL#',
    '#L,,,,,,,,1,,,,,,,,,L#',
    '#L,,,,,,,,,,,,,,,,,,L#',
    '#LLLLLLLz,,,LLLLLLLLL#',
    '#,,,,,,,,,,,,,,,,,,,,#',
    '#,,b,,,,,,,,,,,,LLLLL#',
    '#,,,,,o,,,,,,,,,LHHaL#',
    '#,,,,,,,,,,,,,,,HHLLL#',
    '#,,,,,,,,c,,,,,,,,,,,#',
    '#,,,,,,,,,2,,,,,,,,,,#',
    '######################',
  ],
  legend: {
    '1': staticCreature(146, 50, ['Un Pokémon aux ailes de flammes monte la garde au cœur du volcan.'], { showIf: 'flag:postgame' }),
    z: zone('a3-volcan', { w: 4 }),
    o: trainer('ombre-volcan-elsa', 'right', 'ombre_f', { sight: 4, showIf: 'flag:act3' }),
    '2': warp('(', 'entree', 'route-12', 'volcan'),
    a: item('gem_pyroram_solar', 1, { tile: 'H' }),
    b: item('DT20'),
    c: trainer('coeur-scientifique-vera', 'up', 'scientist', { sight: 4 }),
  },
});

export const ROUTE_13 = defineMap({
  id: 'route-13',
  name: 'Route 13',
  biome: 'conifer',
  kind: 'route',
  encounters: 'route-13',
  connections: { down: 'route-12', right: 'route-14' },
  rows: [
    'TTTTTTTTTTTTTTTTTTTTTTTTTTTT',
    'T,,,,,,,,,,,,,,,,,,,,T,,,,,T',
    'T,"""""",,,,,,,""""""T,,,,,T',
    'T,"""""",,a,,,,""""""T,,,,,,',
    'T,,,,,,,,,,,,,,,,,,,,T,,,,,,',
    'T,,,,b,,,,,,,,,,,,,,,T,,,,,,',
    'T,,"""""""",,,,,,,,,,T,,,,,,',
    'T,,"""""""",,,,,c,,,,1,,,,,T',
    'T,,,,,,,,,,,,,,,,,,,,T,,d,,T',
    'T,,,,,,,,,,,,,,,,,,,,T,,,,,T',
    'TTTTT....TTTTTTTTTTTTTTTTTTT',
  ],
  legend: {
    '1': staticCreature(143, 40, ['Un énorme Pokémon dort en travers du chemin.', 'Il ronfle si fort que les aiguilles des sapins tremblent.'], { asleep: true }),
    a: sign(['ROUTE 13', 'Forêt de conifères — Sud : Route 12 — Est : Route 14']),
    b: trainer('r13-ranger-elsa', 'right', 'ranger', { sight: 4 }),
    c: trainer('r13-fillette-mia', 'down', 'lass', { sight: 2 }),
    d: item('DT18'),
  },
});

export const ROUTE_14 = defineMap({
  id: 'route-14',
  name: 'Route 14',
  biome: 'snow',
  kind: 'route',
  encounters: 'route-14',
  effects: ['snow'],
  connections: { left: 'route-13', right: 'givrecime' },
  rows: [
    '##############################',
    '#,,,,,,,,,,,,,,,,,,,,,,,,,,,,#',
    '#,,"""""",,,,,,,,,,""""""",,,#',
    ',,,"""""",,,,a,,,,,""""""",,,#',
    ',,,,,,,,,,,,,,,,,,,,,,,,,,,,,#',
    ',,,,,,,,,b,,,,,,,,,,,,,,,,,,,,',
    ',,,,,,,,,,,,,,,,,,,,,,,,,c,,,,',
    '#,,,,,"""""""",,,,,,,,,,,,,,,,',
    '#,,,,,"""""""",,,,,,,,,,,,,,,,',
    '#,,,,,,,,,,,,,,,,,,,,,,,,,,d,#',
    '##############################',
  ],
  legend: {
    a: sign(['ROUTE 14', 'Col enneigé — Ouest : Route 13 — Est : Givrecime']),
    b: trainer('r14-randonneur-hugues', 'down', 'hiker', { sight: 3 }),
    c: trainer('r14-skieuse-ana', 'left', 'skier', { sight: 4 }),
    d: item('DT32'),
  },
});

export const ROUTE_22 = defineMap({
  id: 'route-22',
  name: 'Route 22',
  biome: 'sea',
  kind: 'route',
  encounters: 'route-22',
  connections: { left: 'ile-cendree', right: 'cendrecime' },
  rows: [
    '########################',
    '#~~~~~~~~~~~~~~~~~~~~~~#',
    '#~~~~~~~~~~~~~~~~~~~~~~#',
    '#~~~~~~~##~~~~~~~~~~~~~#',
    '~~~~~~~~##~~~~a~~~~~~~~~',
    '~~~~~~~~~~~~~~~~~~~~~~~~',
    '~~~~~~~~~~~~~~~~~~~~~~~~',
    '~~~~~~~~~~~~~~~~~##~~~~~',
    '#~~~~~~~~~~~~~~~~##~~~~#',
    '#~~~~b~~~~~~~~~~~~~~~~~#',
    '########################',
  ],
  legend: {
    a: trainer('r22-nageur-oscar', 'down', 'swimmer', { tile: '~', sight: 3 }),
    b: item('DT35', 1, { tile: '~' }),
  },
});

export const ILE_CENDREE = defineMap({
  id: 'ile-cendree',
  name: 'Île Cendrée',
  biome: 'ashcoast',
  kind: 'route',
  region: { x: 4, y: 29 },
  connections: { right: 'route-22' },
  rows: [
    '######################',
    '#~~~~~~~~~~~~~~~~~~~~#',
    '#~~,LLLLLLL,,,,,,,,~~#',
    '#~,,LLL1LLL,,RRRRR,,~#',
    '#~,,LLLcLLL,,RRRRR,,~#',
    '#~,,,,,,,,,,,W|2|W,,~#',
    '#~,,,,a,,,,,,,,.,,,,~~',
    '#~,,,,,,,,,,,,,.,,,~~~',
    '#~~,,,,,,,,,,,,,,,,~~~',
    '#~~~,,,,b,,,,,,,,~~~~~',
    '#~~~~~~~~~~~~~~~~~~~~#',
    '######################',
  ],
  legend: {
    '1': warp('(', 'caverne', 'caverne-interdite', 'entree'),
    '2': door('porte-labo', 'labo-abandonne', 'sortie'),
    a: sign(['ÎLE CENDRÉE', 'Zone interdite depuis l’accident. Danger.']),
    b: item('DT16'),
    c: blocker('flag:postgame', ['Des rochers instables obstruent l’entrée de la caverne.', 'Une force étrange semble émaner des profondeurs…'], { look: 'rock', tile: ',' }),
  },
});

export const LABO_ABANDONNE = defineMap({
  id: 'labo-abandonne',
  name: 'Labo abandonné',
  biome: 'lab',
  kind: 'interior',
  rows: [
    'ZZZZZZZZZZZZ',
    'ZB$_PPP_$_BZ',
    'Z__________Z',
    'Z_PP___PP__Z',
    'Z__________Z',
    'Z__________Z',
    'ZZZZ1ZZZZZZZ',
  ],
  legend: {
    '1': warp('[', 'sortie', 'ile-cendree', 'porte-labo'),
  },
});

export const CAVERNE_INTERDITE = defineMap({
  id: 'caverne-interdite',
  name: 'Caverne Interdite',
  biome: 'forbidden',
  kind: 'dungeon',
  encounters: 'caverne-interdite',
  region: { x: 4, y: 27 },
  rows: [
    '######################',
    '#,,,,,,,,#,,,,,,,,,,,#',
    '#,a,,,,,,#,,,,1,,,,b,#',
    '#,,,,,,,,#,,,,,,,,,,,#',
    '#,,,###,,#,,,,###,,,,#',
    '#,,,#,,,,,,,,,,,#,,,,#',
    '#,,,#,,,,,,,,,,,#,,,,#',
    '#,,,#####,,,#####,,,,#',
    '#~~~~,,,,,,,,,,,,~~~~#',
    '#~~~~,,,,,,,,,,,,~~~~#',
    '#,,,,,,,,,,2,,,,,,,,,#',
    '######################',
  ],
  legend: {
    '1': staticCreature(150, 70, ['Un Pokémon d’une puissance terrifiante ouvre les yeux.', 'Son regard n’a rien de naturel…'], { showIf: 'flag:postgame' }),
    '2': warp('(', 'entree', 'ile-cendree', 'caverne'),
    a: item('gem_syntherion_blade', 1, { showIf: 'flag:postgame' }),
    b: item('gem_syntherion_mind', 1, { showIf: 'flag:postgame' }),
  },
});
