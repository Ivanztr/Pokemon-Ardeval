/**
 * Dunesol (arène-pyramide, bazar, forge), les Ruines de Dunesol (2 niveaux), Routes 10 et 11.
 * Bible : oasis, bazar, arène Sol (Samira) dans une pyramide ; ruines aux fresques du Prisme brisé en
 * huit fragments, dont la partie sur les badges est effacée ; R10 = Canyon Écarlate, rochers (Force) en
 * option ; R11 = pentes volcaniques.
 * Tableur : DE Poussée au Bazar de Dunesol ; Bottes Ignifugées au forgeron après le badge 5 (nécessaires
 * pour la Route 11) ; fossiles et Ptéraïte (Gemme Ptéra, quête des fossiles) dans les ruines.
 * Nouveau (signalé) : plans, PNJ et répliques, objets au sol, quête des fossiles = montrer un Ptéra
 * à l'archéologue des ruines. Les sables mouvants et les dalles de l'arène arrivent en phase 7.
 */
import { PZ, defineMap, door, giftItem, hidden, item, npc, plate, questGift, sign, trainer, warp } from '../define';

export const DUNESOL = defineMap({
  id: 'dunesol',
  name: 'Dunesol',
  biome: 'desert',
  kind: 'city',
  city: { shop: 'dunesol' },
  weather: 'sand',
  region: { x: 35, y: 41 },
  connections: { left: 'route-10', right: 'route-09' },
  rows: [
    '################################',
    '#:::::::::::::::::::::::::::7::#',
    '#::GGGGGGG:::::::::::RRRRR:::::#',
    '#::GGGGGGG:::TT~~TT::RRRRR::a::#',
    '#::W||1||W:::T~~~~T::W|2|W:::::#',
    '#:::::.::::::T~~~~T::::.:::::::#',
    '#:::::.::::::TT~~TT::::.::::::::',
    '#:::::..................::::::::',
    '::::::::::::::::.:::::::::::::::',
    '::CCCCC:::::::::.:::::MMMMM:::::',
    '::CCCCC::::b::::.:::::MMMMM::::#',
    '::W|3|W:::::::::.:::::W|4|W::::#',
    '#:::.:::::::::::.:::::::::.::::#',
    '#:::.......................::::#',
    '#::::::::::c:::::::::::::::::::#',
    '#::RRRRR::::::::::::RRRRR::::::#',
    '#::RRRRR::::::::::::RRRRR::d:::#',
    '#::W|5|W::::::::::::W|6|W::::::#',
    '#:::::::::::::::::::::::::::::e#',
    '################################',
  ],
  legend: {
    '1': door('porte-arene', 'arene-dunesol', 'sortie'),
    '2': door('porte-bazar', 'bazar-dunesol', 'sortie'),
    '3': door('porte-centre', 'centre-de-soins', 'sortie'),
    '4': door('porte-boutique', 'boutique', 'sortie'),
    '5': door('porte-forge', 'forge-dunesol', 'sortie'),
    '6': door('porte-maison', 'maison-dunesol', 'sortie'),
    '7': warp('(', 'ruines', 'ruines-dunesol-1', 'entree'),
    a: sign(['RUINES DE DUNESOL', 'Site archéologique. Ne touchez pas aux fresques !']),
    b: npc('woman', 'right', ['L’oasis est la seule source d’eau à des lieues.', 'Sans elle, Dunesol n’existerait pas.'], { tile: ':', id: 'porteuse' }),
    c: npc('archeologist', 'down', ['Samira est une archéologue de renom.', 'Son arène est bâtie dans une pyramide qu’elle a elle-même fouillée !'], { tile: ':', id: 'touriste' }),
    d: npc('kid', 'left', ['À l’ouest, le Canyon Écarlate. Des rochers bouchent un raccourci.', 'Il faut de la force pour les pousser !'], { tile: ':', move: 'wander', id: 'gamin' }),
    e: hidden('max_ether', 1, { tile: ':' }),
  },
});

export const ARENE_DUNESOL = defineMap({
  id: 'arene-dunesol',
  name: 'Arène de Dunesol',
  biome: 'desert',
  kind: 'interior',
  // Énigme (spec) : sables mouvants et dalles de pyramide à marcher dans le bon ordre
  // (soleil, lune, étoile, œil : indiqué par la fresque). Le sable renvoie à l'entrée.
  rows: [
    'AAAAAAAAAAAAAAA',
    'AAAAAA:1:AAAAAA',
    'AAAAAAA:AAAAAAA',
    'AAAAAAAAAAAAAAA',
    'A2:::::::::::pA',
    'A:@@:@@:@@:@@:A',
    'A:@@:@@:@@:@@:A',
    'Aq:::::s::::::A',
    'A:@@:@@:@@:@@:A',
    'A:@@:@@:@@:@@:A',
    'A3:::::::::::rA',
    'A@@@@@@:@@@@@@A',
    'A:::::::::::::A',
    'A:4:::f:::::5:A',
    'AAAAAAA6AAAAAAA',
  ],
  overlays: [
    {
      if: PZ('arene-dunesol', 'dalles'),
      rows: [
        '               ',
        '               ',
        '               ',
        '       :       ',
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
    '1': trainer('samira', 'down', 'samira', { tile: ':', sight: 0 }),
    '2': trainer('arene-dunesol-archeologue-omar', 'down', 'archeologist', { tile: ':', sight: 2 }),
    '3': trainer('arene-dunesol-archeologue-lila', 'right', 'archeologist', { tile: ':', sight: 3 }),
    '4': sign(['ARÈNE DE DUNESOL', 'Championne : Samira, la gardienne des sables.'], { tile: 'S' }),
    '5': npc('guide', 'left', ['Salut, futur champion !', 'Gare aux sables mouvants : ils te recrachent à l’entrée. Et une dalle dans le désordre, tout s’éteint !', 'Samira manie le Sol. L’Eau, la Plante et la Glace la font vaciller.'], { tile: ':', id: 'guide' }),
    '6': warp('[', 'sortie', 'dunesol', 'porte-arene'),
    f: sign(['Une fresque de la pyramide :', '« Le soleil naît, la lune le suit, les étoiles s’éveillent… et l’œil s’ouvre enfin. »'], { tile: 'S', id: 'fresque' }),
    p: plate('dalles', 1, '☼', { id: 'dalle-soleil' }),
    q: plate('dalles', 2, '☽', { id: 'dalle-lune' }),
    r: plate('dalles', 3, '★', { id: 'dalle-etoile' }),
    s: plate('dalles', 4, '◆', { id: 'dalle-oeil' }),
  },
});

export const BAZAR_DUNESOL = defineMap({
  id: 'bazar-dunesol',
  name: 'Bazar de Dunesol',
  biome: 'interior',
  kind: 'interior',
  rows: [
    'ZZZZZZZZZZZZ',
    'ZBBB__BBBB_Z',
    'Z__KKKKK___Z',
    'Z____1_____Z',
    'Z__________Z',
    'Z_PP____2__Z',
    'Z__________Z',
    'ZZZZ3ZZZZZZZ',
  ],
  legend: {
    '1': npc('merchant', 'up', 'Tapis, épices, poteries… et un trésor rien que pour toi !', {
      id: 'marchand',
      name: 'Marchand',
      script: giftItem(
        'DE04',
        ['Tu as l’air costaud. Cette DE contient Poussée : elle déplace les plus gros rochers.', 'Avec le Badge Dune, tes Pokémon pourront s’en servir hors combat.'],
        ['Poussée t’ouvrira bien des raccourcis dans le Canyon Écarlate !'],
      ),
    }),
    '2': npc('oldwoman', 'left', ['Ces épices viennent d’au-delà des dunes.', 'Le marchand dit qu’elles réveilleraient un Ronflex. J’en doute !'], { id: 'cliente' }),
    '3': warp('[', 'sortie', 'dunesol', 'porte-bazar'),
  },
});

export const FORGE_DUNESOL = defineMap({
  id: 'forge-dunesol',
  name: 'Forge de Dunesol',
  biome: 'interior',
  kind: 'interior',
  rows: [
    'ZZZZZZZZZZ',
    'ZLL__1__BZ',
    'Z________Z',
    'Z_PP_____Z',
    'Z________Z',
    'Z________Z',
    'ZZZ2ZZZZZZ',
  ],
  legend: {
    '1': npc('smith', 'down', 'Le fer se travaille à chaud !', {
      id: 'forgeron',
      name: 'Forgeron',
      script: giftItem(
        'fireproof_boots',
        ['Le Badge Dune ! Samira t’a reconnu, alors je te fais confiance.', 'Ces Bottes Ignifugées résistent à la roche brûlante de la Route 11.'],
        ['Avec mes bottes, même le Cœur du Volcan ne te brûlera pas les pieds.'],
        { requires: 'badge:5', notYet: ['Mes Bottes Ignifugées, je ne les donne qu’aux dresseurs reconnus par Samira.'] },
      ),
    }),
    '2': warp('[', 'sortie', 'dunesol', 'porte-forge'),
  },
});

export const MAISON_DUNESOL = defineMap({
  id: 'maison-dunesol',
  name: 'Dunesol',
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
    '1': npc('oldman', 'down', ['Les fresques des ruines parlent d’un prisme brisé en huit morceaux.', 'La fin de l’histoire a été grattée… On se demande bien par qui.'], { id: 'ancien' }),
    '2': warp('[', 'sortie', 'dunesol', 'porte-maison'),
  },
});

const FRESQUE_1 = ['Une fresque usée par les siècles.', '« Jadis, un Prisme Originel veillait sur Ardéval. Un jour, il se brisa en huit fragments. »'];
const FRESQUE_2 = [
  'La fresque montre huit éclats confiés à huit gardiens, aux quatre coins de la région.',
  'Une dernière phrase commence par « Réunis entre les mains de celui que… », puis la pierre a été soigneusement grattée.',
];
const FRESQUE_3 = ['Une silhouette veille au cœur d’un sanctuaire.', 'Le reste de la peinture s’est effrité.'];

export const RUINES_DUNESOL_1 = defineMap({
  id: 'ruines-dunesol-1',
  name: 'Ruines de Dunesol',
  biome: 'ruins',
  kind: 'dungeon',
  encounters: 'ruines-dunesol',
  region: { x: 38, y: 38 },
  rows: [
    '####################',
    '#a,,,,,,,,,,,,,,,b,#',
    '#,AA,,AA,,,,AA,,AA,#',
    '#,,,,,,,,c,,,,,,,,,#',
    '#,AA,,AA,,,,AA,,AA,#',
    '#,,,,,,,,,,,,,,,,,,#',
    '#####,,,####,,,#####',
    '#,,,,,,,,,,,,,,,,,2#',
    '#,d,,,,,,,,,,,,e,,,#',
    '#,,,,,,,,,,,,,,,,,,#',
    '#########1##########',
  ],
  legend: {
    '1': warp('(', 'entree', 'dunesol', 'ruines'),
    '2': warp('/', 'bas', 'ruines-dunesol-2', 'haut'),
    a: sign(FRESQUE_1, { tile: 'S' }),
    b: sign(FRESQUE_2, { tile: 'S' }),
    c: npc('archeologist', 'down', 'Ces ruines regorgent de fossiles !', {
      id: 'archeologue',
      name: 'Archéologue en chef',
      script: questGift(142, 'gem_fossifly', {
        ask: ['Tu as ranimé un Ptéra ? Montre-le-moi !', 'Je cherche à comprendre comment ces Pokémon volaient il y a des millénaires.'],
        given: ['Fascinant ! Ses ailes sont intactes. Tiens, j’ai trouvé cette Gemme près de ses restes.', 'Elle lui revient de droit.'],
        after: ['Grâce à toi, ma thèse avance enfin. Merci !'],
      }),
    }),
    d: trainer('ruines-archeologue-felix', 'right', 'archeologist', { sight: 4 }),
    e: trainer('ruines-medium-selma', 'left', 'psychic', { sight: 4 }),
  },
});

export const RUINES_DUNESOL_2 = defineMap({
  id: 'ruines-dunesol-2',
  name: 'Ruines de Dunesol — crypte',
  biome: 'ruins',
  kind: 'dungeon',
  encounters: 'ruines-dunesol',
  rows: [
    '####################',
    '#1,,,,,,,,,,,,,,,,,#',
    '#,AAAA,,,,,,,,AAAA,#',
    '#,A,,,,,,,,,,,,,,A,#',
    '#,A,a,,,,c,,,,,b,A,#',
    '#,A,,,,,,,,,,,,,,A,#',
    '#,AAAAAAA,,AAAAAAA,#',
    '#,,,,,,,,,,,,,,,,,,#',
    '#,,,,,,,,,d,,,,,,,,#',
    '####################',
  ],
  legend: {
    '1': warp('/', 'haut', 'ruines-dunesol-1', 'bas'),
    a: item('jaw_fossil'),
    b: item('old_amber'),
    c: sign(FRESQUE_3, { tile: 'S' }),
    d: item('DT43'),
  },
});

export const ROUTE_10 = defineMap({
  id: 'route-10',
  name: 'Route 10',
  biome: 'canyon',
  kind: 'route',
  encounters: 'route-10',
  connections: { right: 'dunesol', up: 'route-11' },
  rows: [
    '####....####################',
    '#,,,....,,,,,,,,,,,,,,,,,,,#',
    '#,,,,,,,,,,,""""""",,,,a,,,#',
    '#,,,"""",,,,""""""",,,,,,,,#',
    '#,,,"""",,b,,,,,,,,,,,,,,,,#',
    '#,,,,,,,,,,,,,,,,,,,,,,,,,,#',
    '######O##############,,,,,,#',
    '#,,,,,,,,,,,,,,,,,,,,,,,,,,#',
    '#,,"""""",,,,,,,,,c,,,,,,,,,',
    '#,,"""""",,,,,,,,,,,,,,,,,,,',
    '#,,,,,,,,,,,,"""""""",,,,,,,',
    '#,d,,,,,,,,,,"""""""",,,,,,,',
    '#,,,,,,,,,,,,,,,,,,,,,,,e,,#',
    '############################',
  ],
  legend: {
    a: sign(['ROUTE 10', 'Canyon Écarlate — Est : Dunesol — Nord : Route 11']),
    b: trainer('r10-randonneur-gilles', 'down', 'hiker', { sight: 3 }),
    c: trainer('r10-karateka-ryo', 'left', 'blackbelt', { sight: 4 }),
    d: item('DT25'),
    e: item('DT48'),
  },
});

export const ROUTE_11 = defineMap({
  id: 'route-11',
  name: 'Route 11',
  biome: 'volcano',
  kind: 'route',
  encounters: 'route-11',
  effects: ['heat'],
  connections: { down: 'route-10', up: 'cendrecime' },
  rows: [
    '##########....##########',
    '#,,,,,,,,,....,,,,,,,,,#',
    '#,"""",,,,....,,,,"""",#',
    '#,"""",,,,,,,,,,c,"""",#',
    '#,,,,,,b,,,,,,,,,,,,,,,#',
    '#,,,,,,,,,,,,,,,,,,,,,,#',
    '#LL,,,,,,,,,,,,,,,,,,LL#',
    '#HHHHHHHHHHHHHHHHHHHHHH#',
    '#HHHHHHHHHHHHHHHHHHHHHH#',
    '#LL,,,,,,,,,,,,,,,,,,LL#',
    '#,,,,,,,,,,,,,,,a,,,,,,#',
    '#,"""",,,,,,,,,,,,"""",#',
    '#,"""",,,,,,,,,,,,"""",#',
    '#,,,,,,,,,,,,,,,,,,,,d,#',
    '###....#################',
  ],
  legend: {
    a: sign(['ROUTE 11', 'Pentes volcaniques — Nord : Cendrecime', 'Roche brûlante : chaussures adaptées obligatoires.']),
    b: trainer('r11-randonneur-ike', 'down', 'hiker', { sight: 3 }),
    c: trainer('r11-ranger-sol', 'left', 'ranger', { sight: 4 }),
    d: item('DT34'),
  },
});
