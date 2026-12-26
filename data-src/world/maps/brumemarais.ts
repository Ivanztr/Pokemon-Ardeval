/**
 * Route 8, Brumemarais (bazar, maison), la Tour des Âmes (3 étages) et la Route 9.
 * Bible : R8 = marécages sous une pluie permanente ; Brumemarais = village sur pilotis, sans arène,
 * empoisonné par les mines de Prismatech ; R9 = dunes, il faut les Lunettes Sable.
 * Tableur : Lunettes Sable au Bazar de Brumemarais ; Lentille Spectrale donnée par Sabine après son
 * combat (Acte 2) ; Poké Flûte (ici Flûte des Cimes) et Ectoplasmite (Gemme Ectoplasma) au sommet de la
 * Tour des Âmes, derrière la Lentille Spectrale.
 * Nouveau (signalé) : plans, PNJ et répliques, objets au sol ; les Lunettes Sable sont offertes par le
 * marchand du bazar.
 * Phase 7 : Sabine et les Ombres qui soignent le village (scène a2-sabine) ; l'ancien se souvient
 * d'une « chercheuse aux cheveux gris » (indice de la bible).
 */
import { blocker, defineMap, door, giftItem, item, npc, sign, trainer, warp } from '../define';

export const ROUTE_08 = defineMap({
  id: 'route-08',
  name: 'Route 8',
  biome: 'marsh',
  kind: 'route',
  encounters: 'route-08',
  weather: 'rain',
  effects: ['rain'],
  connections: { left: 'brumemarais', right: 'voltaria' },
  rows: [
    'TTTTTTTTTTTTTTTTTTTTTTTTTTTTTT',
    'T%%%%,,,,""""""",,,,%%%%%%%%%T',
    'T%%%%,,,,""""""",,,,%%%%~~~~%T',
    'T,,,,,,,,,,,,,,,,,,,,,%%~~~~%T',
    ',,,,,,,,,,,,,,,,,,,,,,%%~~~~%T',
    ',,a,,,,,,,,""""""",,,,,,c,,,%T',
    ',,,,,,,,,,,""""""",,,,,,,,,,%T',
    ',,,,,,,,,,,,,,,,,,,,,,,,,,,,,T',
    'T%%%,,,,,,,,,,b,,,,,,,,,,,,,,T',
    'T%%%,,""""""",,,,,,,,,,,,,,,,,',
    'T%%%,,""""""",,,,,,,,,,,,,,,,,',
    'T%%%,,,,,,,,,,,,,,,,""""""",,,',
    'T,,,,,,,d,,,,,,,,,,,""""""",e,',
    'T%%%%%%%%,,,,,,,,,,,,,,,,,,,,T',
    'T%%%%%%%%%%%%%%%%%%%%%%%%%%%%T',
    'TTTTTTTTTTTTTTTTTTTTTTTTTTTTTT',
  ],
  legend: {
    a: sign(['ROUTE 8', 'Ouest : Brumemarais — Est : Voltaria']),
    b: trainer('r8-ranger-maud', 'down', 'ranger', { sight: 3 }),
    c: trainer('r8-pecheur-basile', 'up', 'fisher', { sight: 0 }),
    d: trainer('r8-medium-ezra', 'right', 'psychic', { sight: 4 }),
    e: item('DT14'),
  },
});

export const BRUMEMARAIS = defineMap({
  id: 'brumemarais',
  name: 'Brumemarais',
  biome: 'marsh',
  kind: 'city',
  city: { shop: 'brumemarais' },
  weather: 'rain',
  effects: ['fog'],
  region: { x: 58, y: 51 },
  connections: { left: 'route-09', right: 'route-08' },
  rows: [
    'TTTTTTTTTTTTTTTTTTTTTTTTTTTTTT',
    'T%%%%%%%%%%%%%%%%%%%%%%%%%%%%T',
    'T%RRRRR%%%%%%RRRRRRR%%%%%%%%%T',
    'T%RRRRR%%%%%%RRRRRRR%%a,,,,,,T',
    'T%W|1|W%%%%%%RRRRRRR%,,,,,,,,,',
    'T%%%=%%%%%%%%W||2||W%,,,,,,,,,',
    'T~~~=~~~~~~~~~~~=~~~~,,,,,,,,,',
    'T~~~=====,,,,,,,=====,,,,,,,,,',
    'T~~~~~~~=,CCCCC,,,,,,,MMMMM,,T',
    'T%%%%%%%=,CCCCC,,,b,,,MMMMM,,T',
    'T%RRRRR%=,W|3|W,,,,,,,W|4|W,,T',
    'T%RRRRR%=,,,.,,,,,,,,,,,.,,,,T',
    ',,W|5|W%=.................,,,T',
    ',,,,.,,,=.,,,,,,,,,,,,,,,,c,,T',
    ',,,,.....,,,,,,,,,d,,,,,,,,,,T',
    ',e,,,,,,,,,,,,,,,,,,,,,,,,,,,T',
    'T%%%%%%%%%%%%%%%%%%%%%%%%%%%%T',
    'TTTTTTTTTTTTTTTTTTTTTTTTTTTTTT',
  ],
  legend: {
    '1': door('porte-bazar', 'bazar-brumemarais', 'sortie'),
    '2': door('porte-tour', 'tour-des-ames-1', 'sortie'),
    '3': door('porte-centre', 'centre-de-soins', 'sortie'),
    '4': door('porte-boutique', 'boutique', 'sortie'),
    '5': door('porte-maison', 'maison-brumemarais', 'sortie'),
    a: sign(['BRUMEMARAIS', 'Le village sur pilotis.']),
    b: npc('oldman', 'down', [
      'Avant, le marais grouillait de Pokémon.',
      'Depuis l’ouverture des mines, l’eau a une drôle d’odeur…',
      'Bien avant les mines, une chercheuse aux cheveux gris venait étudier nos Pokémon. Gentille, polie…',
      'Elle en emportait toujours quelques-uns « pour les soigner ». On ne les a jamais revus.',
    ], { id: 'ancien' }),
    c: npc('woman', 'left', ['Mon fils tousse depuis des semaines.', 'Le Centre de Soins est débordé de villageois malades.'], { id: 'mere' }),
    d: npc('kid', 'down', ['La Tour des Âmes, c’est là qu’on se souvient des Pokémon disparus.', 'Il paraît que des fantômes bloquent le dernier étage !'], { move: 'wander', id: 'gamin' }),
    e: sign(['ROUTE 9', 'Ouest : Dunesol', 'Attention : tempête de sable permanente.']),
  },
});

export const BAZAR_BRUMEMARAIS = defineMap({
  id: 'bazar-brumemarais',
  name: 'Bazar de Brumemarais',
  biome: 'interior',
  kind: 'interior',
  rows: [
    'ZZZZZZZZZZ',
    'ZBBB_BBBBZ',
    'Z__KKKK__Z',
    'Z___1____Z',
    'Z________Z',
    'Z_P____P_Z',
    'Z________Z',
    'ZZZ2ZZZZZZ',
  ],
  legend: {
    '1': npc('merchant', 'up', 'Bienvenue au bazar ! On trouve de tout, ici.', {
      id: 'marchand',
      name: 'Marchand',
      script: giftItem(
        'sand_goggles',
        ['Tu pars vers Dunesol ? Sans protection, la tempête de la Route 9 t’aveuglera.', 'Prends ces Lunettes Sable. Les clients se font rares, autant qu’elles servent !'],
        ['Les Lunettes Sable te vont bien ! Le désert n’a qu’à bien se tenir.'],
      ),
    }),
    '2': warp('[', 'sortie', 'brumemarais', 'porte-bazar'),
  },
});

export const MAISON_BRUMEMARAIS = defineMap({
  id: 'maison-brumemarais',
  name: 'Brumemarais',
  biome: 'interior',
  kind: 'interior',
  rows: [
    'ZZZZZZZZZZ',
    'ZB+__+__BZ',
    'Z________Z',
    'Z__PP____Z',
    'Z__PP_1__Z',
    'Z_______2Z',
    'Z________Z',
    'ZZZ3ZZZZZZ',
  ],
  legend: {
    '1': npc('botanist', 'down', [
      'Je soigne les villageois avec les herbes du marais.',
      'Les Ombres m’en apportent parfois, en cachette. Des terroristes, vraiment ? Ils toussent comme nous.',
    ], { id: 'guerisseuse', name: 'Guérisseuse' }),
    '2': npc('oldwoman', 'left', ['Mon mari travaillait aux mines. Il n’en parle jamais.'], { id: 'grand-mere' }),
    '3': warp('[', 'sortie', 'brumemarais', 'porte-maison'),
  },
});

export const TOUR_DES_AMES_1 = defineMap({
  id: 'tour-des-ames-1',
  name: 'Tour des Âmes',
  biome: 'tower',
  kind: 'dungeon',
  encounters: 'tour-des-ames',
  effects: ['fog'],
  region: { x: 56, y: 49 },
  rows: [
    'ZZZZZZZZZZZZZZZZ',
    'Z2____________aZ',
    'Z_NN_NN__NN_NN_Z',
    'Z______________Z',
    'Z_NN_NN__NN_NN_Z',
    'Z______________Z',
    'Z_NN_NN__NN_NN_Z',
    'Z____b_________Z',
    'Z______________Z',
    'ZZZZZZZ1ZZZZZZZZ',
  ],
  legend: {
    '1': warp('[', 'sortie', 'brumemarais', 'porte-tour'),
    '2': warp('/', 'haut', 'tour-des-ames-2', 'bas'),
    a: item('DT47'),
    b: npc('oldwoman', 'up', ['Chaque tombe porte le nom d’un Pokémon aimé.', 'Ici, personne n’est oublié.'], { tile: '_', id: 'visiteuse' }),
  },
});

export const TOUR_DES_AMES_2 = defineMap({
  id: 'tour-des-ames-2',
  name: 'Tour des Âmes',
  biome: 'tower',
  kind: 'dungeon',
  encounters: 'tour-des-ames',
  effects: ['fog'],
  rows: [
    'ZZZZZZZZZZZZZZZZ',
    'Z1____NN______2Z',
    'Z_____NN_______Z',
    'Z_NNN____NNNN__Z',
    'Z______a_______Z',
    'Z__NNNNN___NN__Z',
    'Z__________b___Z',
    'Z_NN____NNN____Z',
    'Z_____c________Z',
    'ZZZZZZZZZZZZZZZZ',
  ],
  legend: {
    '1': warp('/', 'bas', 'tour-des-ames-1', 'haut'),
    '2': warp('/', 'haut', 'tour-des-ames-3', 'bas'),
    a: trainer('tour-medium-agathe', 'down', 'psychic', { tile: '_', sight: 3 }),
    b: trainer('tour-medium-silas', 'left', 'psychic', { tile: '_', sight: 4 }),
    c: item('ether', 1, { tile: '_' }),
  },
});

export const TOUR_DES_AMES_3 = defineMap({
  id: 'tour-des-ames-3',
  name: 'Tour des Âmes — sommet',
  biome: 'tower',
  kind: 'dungeon',
  encounters: 'tour-des-ames',
  effects: ['fog'],
  rows: [
    'ZZZZZZZZZZZZZZZZ',
    'Z_____NNNN____aZ',
    'Z______b_______Z',
    'Z____NN__NN____Z',
    'ZZZZZZZ1ZZZZZZZZ',
    'Z______________Z',
    'Z_NN__NNNN__NN_Z',
    'Z______________Z',
    'Z_NN________NN2Z',
    'ZZZZZZZZZZZZZZZZ',
  ],
  legend: {
    '2': warp('/', 'bas', 'tour-des-ames-2', 'haut'),
    '1': blocker('item:spectral_lens', ['Une silhouette spectrale barre l’escalier.', 'Impossible de distinguer ce que c’est…'], { look: 'ghost', tile: '_' }),
    a: item('gem_miasmire', 1, { tile: '_' }),
    b: npc('oldman', 'down', 'Tu as vu au-delà des apparences…', {
      tile: '_',
      id: 'ermite',
      name: 'Vieil ermite',
      script: giftItem(
        'summit_flute',
        ['Les âmes d’ici sont apaisées. Merci, jeune dresseur.', 'Prends cette Flûte des Cimes : son chant réveille même les Pokémon les plus endormis.'],
        ['On dit que des Ronflex dorment en travers des Routes 13 et 16. Ma flûte saura les tirer du sommeil.'],
      ),
    }),
  },
});

export const ROUTE_09 = defineMap({
  id: 'route-09',
  name: 'Route 9',
  biome: 'desert',
  kind: 'route',
  encounters: 'route-09',
  weather: 'sand',
  effects: ['sand'],
  connections: { left: 'dunesol', right: 'brumemarais' },
  rows: [
    '################################',
    '#::::::::::::::::::::::::#:::::#',
    '#::""""""::::::::""""""::#:::::#',
    '#::""""""::::a:::""""""::#:::::#',
    '#::::::::::::::::::::::::#:::::#',
    '#:::::::::b::::::::::::::#:::::#',
    '#::::""""""""::::::::::::#::::::',
    '#::::""""""""::::::::::::1::::::',
    ':::::::::::::::::c:::::::#::::::',
    ':::::::::::::::::::::::::#::::::',
    '::::""""""""::::::::d::::#:::::#',
    '::::"""""""":::::::::::::#:::::#',
    '#::::::::::::::::::::::::#:::::#',
    '#:::""""""::::::"""""":::#:::::#',
    '#:e:""""""::::::""""""::f#:::::#',
    '################################',
  ],
  legend: {
    '1': blocker('item:sand_goggles', ['Une tempête de sable aveuglante souffle sur la route.', 'Impossible d’avancer sans protéger ses yeux !'], { look: null, tile: ':' }),
    a: sign(['ROUTE 9', 'Ouest : Dunesol — Est : Brumemarais']),
    b: trainer('r9-randonneur-karim', 'down', 'hiker', { sight: 3 }),
    c: trainer('r9-archeologue-nadia', 'left', 'archeologist', { sight: 4 }),
    d: item('DT42'),
    e: item('hyper_potion'),
    f: item('DT23'),
  },
});
