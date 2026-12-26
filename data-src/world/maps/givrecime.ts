/**
 * Givrecime (arène, gare du téléphérique, maison, chalet), Route 15 et le Pic Glacé, le Lac Miroir,
 * Route 16, Route 24 et le Mont Zénith (grotte gelée, falaises enneigées avec le refuge, sommet).
 * Bible : chalets au sommet et téléphérique ; arène Glace (Hilda) ; R15 = toundra ; Lac Miroir = lac de
 * montagne avec une île centrale (Léviatorite) ; R16 = champs de fleurs ; R24 = sentier gelé, post-game,
 * ouverte par le gardien du téléphérique de Givrecime ; Pic Glacé = Artikodin ; Mont Zénith = Orion,
 * trois parties (grotte gelée, falaises enneigées, sommet), Grêle permanente, un seul refuge avec un lit
 * à mi-chemin, pas de Centre ; défaite = retour au refuge.
 * Tableur : Lokhlass offert à Givrecime ; Méga Canne au pêcheur du Lac Miroir après le badge 7 ;
 * Ronflex endormi sur la Route 16 ; Gemme Léviator sur l'île du lac.
 * Nouveau (signalé) : plans, PNJ et répliques, objets au sol, niveau du Lokhlass offert (40), entrée
 * du Pic Glacé au nord de Givrecime, plan du Mont Zénith et de son refuge.
 * Post-game : le gardien de la gare ouvre la Route 24 (scène pg-gardien) ; glace et blizzard sur le Mont
 * Zénith, Ronflex endormi (niveau 66, nouveau) ; Orion au sommet (scène pg-orion), puis le beau temps.
 */
import { EVENT, bed, blocker, defineMap, door, either, giftCreature, giftItem, hidden, item, npc, ride, sign, staticCreature, trainer, warp, zone } from '../define';

export const GIVRECIME = defineMap({
  id: 'givrecime',
  name: 'Givrecime',
  biome: 'snow',
  kind: 'city',
  city: { shop: 'givrecime' },
  effects: ['snow'],
  region: { x: 44, y: 11 },
  connections: { left: 'route-14', right: 'route-15', up: 'route-24' },
  rows: [
    '##############....############',
    '#,,,,,,,,,,,,,....,,,,,,,,,7,#',
    '#,GGGGGGG,,,,,....,,,RRRRR,,,#',
    '#,GGGGGGG,,,,,....,,,RRRRR,a,#',
    '#,W||1||W,,,,,....,,,W|2|W,,,#',
    '#,,,,g,,,,,,,,....,,,,,.,,,,,#',
    ',,,,,..................,,,,,,,',
    ',,CCCCC,,,,,,,..,,,,MMMMM,,,,,',
    ',,CCCCC,,,b,,,..,,,,MMMMM,,,,,',
    ',,W|3|W,,,,,,,..,,,,W|4|W,,,,,',
    '#,,,.,,,,,,,,,..,,,,,,.,,,,,,#',
    '#,,,..................,,,,c,,#',
    '#,,,,,,,,,,,,,,,,,,,,,,,,,,,,#',
    '#,RRRRR,,,,,,,,,,,RRRRR,,,,,,#',
    '#,RRRRR,,,,,,d,,,,RRRRR,,,,,,#',
    '#,W|5|W,,,,,,,,,,,W|6|W,,,,,,#',
    '#,,,,,,,,,,,,,,,,,,,,,,,,,,e,#',
    '##############################',
  ],
  legend: {
    '1': door('porte-arene', 'arene-givrecime', 'sortie'),
    g: blocker('flag:act3', ['Hilda est partie en montagne. Elle ne rentrera pas avant quelques jours.', 'Elle dit qu’on ne grimpe pas vers le sommet sans savoir d’où l’on vient.'], { look: 'skier', facing: 'down', tile: '.', id: 'garde-arene' }),
    '2': door('porte-gare', 'gare-givrecime', 'sortie'),
    '3': door('porte-centre', 'centre-de-soins', 'sortie'),
    '4': door('porte-boutique', 'boutique', 'sortie'),
    '5': door('porte-maison', 'maison-givrecime', 'sortie'),
    '6': door('porte-chalet', 'chalet-givrecime', 'sortie'),
    '7': warp('(', 'pic', 'pic-glace', 'entree'),
    a: sign(['GIVRECIME', 'Les chalets au sommet du monde.']),
    b: npc('skier', 'down', ['Ici, on skie avant d’apprendre à marcher !', 'Hilda, la Championne, est la meilleure skieuse de la région.'], { id: 'skieuse' }),
    c: npc('oldman', 'left', ['Au nord, la Route 24 grimpe vers le Mont Zénith.', 'Le gardien du téléphérique en garde l’accès. Personne n’y monte plus.', 'Un soir, j’ai cru y voir une lumière. Ma femme a dit : « C’est l’ancien Champion, celui qui a disparu. » Elle plaisantait, je crois.'], { id: 'ancien' }),
    d: npc('kid', 'down', ['À l’est, la toundra mène au Lac Miroir.', 'On dit qu’une île flotte au milieu du lac !'], { move: 'wander', id: 'gamine' }),
    e: hidden('pp_up'),
  },
});

export const ARENE_GIVRECIME = defineMap({
  id: 'arene-givrecime',
  name: 'Arène de Givrecime',
  biome: 'snow',
  kind: 'interior',
  // Énigme (spec) : glissades sur la glace et blocs à pousser. On glisse jusqu'au prochain
  // obstacle : il faut pousser le bloc (Poussée) pour se créer un point d'arrêt devant Hilda.
  rows: [
    '###############',
    '######,1,######',
    '#######,#######',
    '#IIIIIIIIIIIII#',
    '#IIIIII#IIIIII#',
    '#IIIIIIIIIIIII#',
    '#II#IIIIIIII#I#',
    '#IIIIIIIIIIIII#',
    '#IIIII#IIIIIII#',
    '#IIIIIIIIII#II#',
    '#IIIIIIIIIIIII#',
    '#,,,,,,,O,,,,,#',
    '#2,,,,,,,,,,,3#',
    '#,,4,,,,,,,5,,#',
    '#######6#######',
  ],
  legend: {
    '1': trainer('hilda', 'down', 'hilda', { sight: 0 }),
    '2': trainer('arene-givrecime-skieuse-nina', 'right', 'skier', { sight: 3 }),
    '3': trainer('arene-givrecime-skieur-erik', 'left', 'skier', { sight: 3 }),
    '4': sign(['ARÈNE DE GIVRECIME', 'Championne : Hilda, la reine des glaces.', '« Sur la glace, on ne s’arrête que contre un obstacle. »'], { tile: 'S' }),
    '5': npc('guide', 'left', ['Salut, futur champion !', 'Sur la glace, tu glisses jusqu’au prochain obstacle. Pas d’obstacle ? Fabrique-le : ce bloc se pousse !', 'Hilda gèle tout. Le Feu, le Combat, la Roche et l’Acier la font fondre.'], { id: 'guide' }),
    '6': warp('[', 'sortie', 'givrecime', 'porte-arene'),
  },
});

export const GARE_GIVRECIME = defineMap({
  id: 'gare-givrecime',
  name: 'Gare du téléphérique — Givrecime',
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
    '1': npc('worker', 'down', 'Téléphérique pour Cendrecime !', {
      id: 'conducteur',
      name: 'Conducteur',
      script: ride('gare-cendrecime', 'sortie', ['Départ pour Cendrecime. On y va ?'], 'La cabine redescend des neiges vers les forêts, puis la caldeira fumante…', 'cable_car_pass'),
    }),
    '2': npc('oldman', 'down', ['Je suis le gardien du téléphérique… et de la Route 24.', 'Le sentier du Mont Zénith est fermé. Là-haut, la grêle ne cesse jamais.', 'Seul un dresseur d’exception, reconnu par tous les Champions, pourrait y monter.'], { id: 'gardien', name: 'Gardien', script: EVENT('pg-gardien') }),
    '3': warp('[', 'sortie', 'givrecime', 'porte-gare'),
  },
});

export const MAISON_GIVRECIME = defineMap({
  id: 'maison-givrecime',
  name: 'Givrecime',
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
    '1': npc('oldwoman', 'down', 'J’ai recueilli un Lokhlass échoué sur la rive du lac.', {
      id: 'aubergiste',
      name: 'Solveig',
      script: giftCreature(
        131,
        40,
        ['Il est guéri, mais il se languit des grands espaces.', 'Emmène-le avec toi : il te portera sur les flots.'],
        ['Lokhlass chante parfois, le soir. C’est qu’il est heureux.'],
      ),
    }),
    '2': warp('[', 'sortie', 'givrecime', 'porte-maison'),
  },
});

export const CHALET_GIVRECIME = defineMap({
  id: 'chalet-givrecime',
  name: 'Givrecime',
  biome: 'interior',
  kind: 'interior',
  rows: [
    'ZZZZZZZZZZ',
    'ZB+____BBZ',
    'Z________Z',
    'Z__PP____Z',
    'Z__PP_1__Z',
    'Z________Z',
    'ZZZ2ZZZZZZ',
  ],
  legend: {
    '1': npc('skier', 'down', ['Le Pic Glacé, à l’est, est le domaine d’un Pokémon de glace légendaire.', 'Les anciens disent qu’il veille sur une réserve de Prismite.'], { id: 'moniteur' }),
    '2': warp('[', 'sortie', 'givrecime', 'porte-chalet'),
  },
});

export const ROUTE_15 = defineMap({
  id: 'route-15',
  name: 'Route 15',
  biome: 'tundra',
  kind: 'route',
  encounters: 'route-15',
  effects: ['snow'],
  connections: { left: 'givrecime', right: 'lac-miroir' },
  rows: [
    '##############################',
    '#,,,,,,,,,,,,,,,,,,,,,,,,,,,,#',
    '#,,"""",,,,,,,,,,,""""""",,,,#',
    '#,,"""",,,,,a,,,,,""""""",,,,#',
    '#,,,,,,,,,,,,,,,,,,,,,,,,,,,,#',
    '#,,,,,,,b,,,,,,,,,,,,,,,,,,,,#',
    ',,,,,,,,,,,,,,,,,,,,,,,,,,,,,#',
    ',,,,,""""""""",,,,,,,,,,,,,,,,',
    ',,,,,""""""""",,,,,,,,,c,,,,,,',
    ',,,,,,,,,,,,,,,,,,,,,,,,,,,,,,',
    '#,,,,,,,,,,,,,,,,,,,,,,,,,,,,,',
    '#,,,,,,,,,,,,,,,,,,,,,,,,,d,,#',
    '##############################',
  ],
  legend: {
    a: sign(['ROUTE 15', 'Toundra — Ouest : Givrecime — Est : Lac Miroir']),
    b: trainer('r15-ranger-yann', 'down', 'ranger', { sight: 3 }),
    c: trainer('r15-skieuse-ingrid', 'left', 'skier', { sight: 4 }),
    d: item('DT08'),
  },
});

export const PIC_GLACE = defineMap({
  id: 'pic-glace',
  name: 'Pic Glacé',
  biome: 'snow',
  kind: 'dungeon',
  encounters: 'pic-glace',
  weather: 'hail',
  effects: ['hail'],
  region: { x: 51, y: 15 },
  rows: [
    '######################',
    '#,,,,,,,,,1,,,,,,,,,,#',
    '#,,,,,,,,,,,,,,,,,,,,#',
    '#,,IIIIIIIIIIIIIIII,,#',
    '#,,IIIIIII#IIIIIIII,,#',
    '#,,IIIIIIIIIIIIIIII,,#',
    '#,,,,,,,,,,,,,,,,,,,,#',
    '#,a,,,,,,,,,,,,,,,b,,#',
    '#,,,,,,,,,,,,,,,,,,,,#',
    '#,,,,,,,,,,2,,,,,,,,,#',
    '######################',
  ],
  legend: {
    '1': staticCreature(144, 50, ['Un Pokémon de glace aux ailes de cristal plane au-dessus du pic.'], { showIf: 'flag:postgame' }),
    '2': warp('(', 'entree', 'givrecime', 'pic'),
    a: item('DT26'),
    b: trainer('pic-skieur-sven', 'left', 'skier', { sight: 4 }),
  },
});

export const LAC_MIROIR = defineMap({
  id: 'lac-miroir',
  name: 'Lac Miroir',
  biome: 'lake',
  kind: 'route',
  encounters: 'lac-miroir',
  region: { x: 61, y: 25 },
  connections: { left: 'route-15', down: 'route-16' },
  rows: [
    'TTTTTTTTTTTTTTTTTTTTTTTTTTTTTT',
    'T,,,,,,,,,,,,,,,,,,,,,,,,,,,,T',
    'T,"""",,~~~~~~~~~~~~~~~~,,,,,T',
    'T,"""",~~~~~~~~~~~~~~~~~~,a,,T',
    'T,,,,,~~~~~~~~~~~~~~~~~~~~,,,T',
    'T,,,,~~~~~~~~::~~~~~~~~~~~,,,T',
    'T,,,,~~~~~~~~:b~~~~~~~~~~~,c,T',
    ',,,,,~~~~~~~~~~~~~~~~d~~~~,,,T',
    ',,e,,~~~~~~~~~~~~~~~~~~~~~,,,T',
    ',,,,,,~~~~~~~~~~~~~~~~~~~,,,,T',
    ',,,,,,,~~~~~~~~~~~~~~~~~,,,,,T',
    'T,"""",,,,~~~~~~~~~~~,,""""",T',
    'T,"""",,,,,,,,,,,,,,,,""""",,T',
    'T,,,,,,,,,,,f,,,,,,,,,,,,,,,,T',
    'TTTTTTTTTTTT....TTTTTTTTTTTTTT',
  ],
  legend: {
    a: sign(['LAC MIROIR', 'Par temps calme, le lac reflète les sommets comme un miroir.']),
    b: item('gem_abysspike', 1, { tile: ':' }),
    c: npc('oldwoman', 'left', ['Au centre du lac, il y a une petite île.', 'Les pêcheurs disent qu’un trésor y brille au fond de l’eau.'], { id: 'promeneuse' }),
    d: trainer('lac-nageuse-alice', 'left', 'swimmer', { tile: '~', sight: 4 }),
    e: trainer('lac-pecheur-remi', 'right', 'fisher', { sight: 2 }),
    f: npc('fisher', 'up', 'Le Lac Miroir cache des Pokémon que personne n’a jamais vus.', {
      id: 'pecheur',
      name: 'Pêcheur',
      script: giftItem(
        'super_rod',
        ['Le Badge Glacier ! Tu es un vrai dresseur, toi.', 'Prends ma Méga Canne : avec elle, tu ferreras les monstres des profondeurs.'],
        ['Avec la Méga Canne, lance ta ligne au milieu du lac. Bonne pêche !'],
        { requires: 'badge:7', notYet: ['Ma Méga Canne ? Je ne la confie qu’à un dresseur qui a battu Hilda.'] },
      ),
    }),
  },
});

export const ROUTE_16 = defineMap({
  id: 'route-16',
  name: 'Route 16',
  biome: 'flowers',
  kind: 'route',
  encounters: 'route-16',
  connections: { up: 'lac-miroir', down: 'fleurville' },
  rows: [
    'TTTTTTTTTTTT....TTTTTTTT',
    'T,,,,,,,,,,,....,,,,,,,T',
    'T,******,,,,,,,,,,a,,,,T',
    'T,******,,,b,,,,,******T',
    'T,,,,,,,,,,,,,,,,******T',
    'TTTTTTTTTTT1TTTTTTTTTTTT',
    'T,,,,,,,,,,,,,,,,,,,,,,T',
    'T,"""""",,,,,,,,"""""",T',
    'T,"""""",,,,c,,,"""""",T',
    'T,,,,,,,,,,,,,,,,,,,,,,T',
    'T,******,,,,,,,,,,,,d,,T',
    'TTTTTTTTTTTT....TTTTTTTT',
  ],
  legend: {
    '1': staticCreature(143, 40, ['Un énorme Pokémon dort au milieu des fleurs.', 'Impossible de passer tant qu’il ronfle !'], { asleep: true }),
    a: sign(['ROUTE 16', 'Champs de fleurs — Nord : Lac Miroir — Sud : Fleurville']),
    b: trainer('r16-gentleman-octave', 'down', 'gentleman', { sight: 3 }),
    c: trainer('r16-fillette-capucine', 'up', 'lass', { sight: 3 }),
    d: item('DT19'),
  },
});

export const ROUTE_24 = defineMap({
  id: 'route-24',
  name: 'Route 24',
  biome: 'snow',
  kind: 'route',
  effects: ['snow'],
  connections: { down: 'givrecime' },
  rows: [
    '####################',
    '#,,,,,,,,1,,,,,,,,,#',
    '#,,,,,,,,,,,,,,,,,,#',
    '#,,"""",,,,,,"""",,#',
    '#,,"""",,a,,,"""",,#',
    '#,,,,,,,,,,,,,,,,,,#',
    '#,,,,,,,,,,,,,,,b,,#',
    '#########2##########',
    '#,,,,,,,,,,,,,,,,,,#',
    '#,,c,,,,,,,,,,,,,,,#',
    '#,,,,,,,,,,,,,,,,,,#',
    '########....########',
  ],
  legend: {
    '1': warp('(', 'zenith', 'mont-zenith-1', 'entree'),
    '2': blocker('flag:orion_open', ['Gardien : Le sentier du Mont Zénith est fermé.', 'Seul un dresseur reconnu par tous les Champions pourra passer.'], { look: 'guard', facing: 'down', tile: ',' }),
    a: trainer('r24-randonneur-boris', 'down', 'hiker', { sight: 3 }),
    b: item('DT37'),
    c: sign(['ROUTE 24', 'Sentier gelé — Nord : Mont Zénith — Sud : Givrecime']),
  },
});

export const MONT_ZENITH_1 = defineMap({
  id: 'mont-zenith-1',
  name: 'Mont Zénith — grotte gelée',
  biome: 'snow',
  kind: 'dungeon',
  encounters: 'mont-zenith',
  weather: 'hail',
  effects: ['hail', 'blizzard'],
  refuge: true,
  region: { x: 33, y: 3 },
  // Une nappe de glace barre toute la grotte : on glisse jusqu'au prochain rocher.
  rows: [
    '######################',
    '#,,,,,,,,,,,,,,,,,,2,#',
    '#,,,,,,,,,,,,,,,,,,,,#',
    '#I#IIII#IIIII#IIIII#I#',
    '#IIIII#IIII#IIIII#III#',
    '#II#IIIIIIIIII#IIIIII#',
    '#IIIIII#III#IIIII#III#',
    '#,,,,,,,,,,,,,,,,,,,,#',
    '#,,,,,a,,,,,,,,,,,,,,#',
    '#,,,,,,,,,,1,,,,,,,,,#',
    '######################',
  ],
  legend: {
    '1': warp('(', 'entree', 'route-24', 'zenith'),
    '2': warp('(', 'haut', 'mont-zenith-2', 'bas'),
    a: item('DT39'),
  },
});

export const MONT_ZENITH_2 = defineMap({
  id: 'mont-zenith-2',
  name: 'Mont Zénith — falaises enneigées',
  biome: 'snow',
  kind: 'dungeon',
  encounters: 'mont-zenith',
  weather: 'hail',
  effects: ['hail', 'blizzard'],
  refuge: true,
  rows: [
    '######################',
    '#####,,,,,,,,,,,,,,2,#',
    '#####,,###,IIII###,,,#',
    '#d,,,,,###,IIII###,,,#',
    '#,,IIII,,,,IIII,,,,,,#',
    '#,,IIII,vvvvvvvvvv,,,#',
    '#,,,,,,,,,,,RRRRR,,,,#',
    '#,,a,,,,,,,,RRRRR,,,,#',
    '#,,,,,###,,,W|1|W,,,,#',
    '#,,,,,###,,,,,,,,,,,,#',
    '#,,IIIIII,,,,,,,,,b,,#',
    '#,,3,,,,,,,###,,,,,,,#',
    '######################',
  ],
  legend: {
    '1': door('porte-refuge', 'refuge-zenith', 'sortie'),
    '2': warp('(', 'haut', 'mont-zenith-3', 'bas'),
    '3': warp('(', 'bas', 'mont-zenith-1', 'haut'),
    a: sign(['REFUGE DU MONT ZÉNITH', 'Un lit chaud à mi-chemin du sommet. Il n’y en a pas d’autre.']),
    b: item('max_revive'),
    d: staticCreature(143, 66, ['Un Ronflex dort sous la neige. Il n’a pas l’air d’avoir froid.'], { asleep: true, id: 'marmontagne' }),
  },
});

export const MONT_ZENITH_3 = defineMap({
  id: 'mont-zenith-3',
  name: 'Mont Zénith — sommet',
  biome: 'snow',
  kind: 'dungeon',
  encounters: 'mont-zenith',
  weather: 'hail',
  effects: ['hail', 'blizzard'],
  // La grêle n'a jamais cessé ici… jusqu'à la défaite d'Orion.
  calmIf: 'flag:pg:calm',
  refuge: true,
  // Tout en haut, une corniche étroite au-dessus du vide : Orion y attend, de dos.
  rows: [
    'QQQQQQQQQQQQQQQQQQQQQQ',
    'QQQQQQQQ,,o,,QQQQQQQQQ',
    '########,,,,,#########',
    '##########z###########',
    '#######,,,,,,,########',
    '#,,,,,,IIIIIIII,,,,,,#',
    '#,,,,,,II#IIIII,,,,,,#',
    '#,,,,,,IIIII#II,,,,,,#',
    '#,,,a,,,,,,,,,,,,,,,,#',
    '#,,c,,,,,,,,,,,,,,2,,#',
    '######################',
  ],
  legend: {
    '2': warp('(', 'bas', 'mont-zenith-2', 'haut'),
    a: item('DT50'),
    c: either(
      sign(['SOMMET DU MONT ZÉNITH', 'Le point culminant d’Ardéval. La grêle n’y cesse jamais.'], { id: 'panneau', showIf: '!flag:pg:calm' }),
      sign(['SOMMET DU MONT ZÉNITH', 'Le point culminant d’Ardéval. Quelqu’un a barré la deuxième ligne, et dessiné un soleil.'], { id: 'panneau-soleil', showIf: 'flag:pg:calm' }),
    ),
    o: npc('orion', 'up', ['…'], { id: 'orion', name: 'Orion', showIf: '!flag:legend' }),
    z: zone('pg-orion'),
  },
});

export const REFUGE_ZENITH = defineMap({
  id: 'refuge-zenith',
  name: 'Refuge du Mont Zénith',
  biome: 'interior',
  kind: 'interior',
  rows: [
    'ZZZZZZZZZZ',
    'ZB1__P__BZ',
    'Z________Z',
    'Z__PP__2_Z',
    'Z________Z',
    'ZZZ3ZZZZZZ',
  ],
  legend: {
    '1': bed(),
    '2': npc('hiker', 'left', ['Bienvenue au refuge. Repose-toi autant qu’il le faut.', 'Si la montagne te met à terre, c’est ici que tu te réveilleras.'], { id: 'gardien', name: 'Gardien du refuge' }),
    '3': warp('[', 'sortie', 'mont-zenith-2', 'porte-refuge'),
  },
});
