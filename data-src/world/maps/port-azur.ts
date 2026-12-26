/**
 * Port-Azur et son arène, le phare, le marché, la Route 19, l'Île Corallia (Réserve Safari) et la
 * Grotte Marine.
 * Bible : grand port, marché aux poissons, phare et plage ; arène Eau (Néréa) en aquarium ; après le
 * badge, Aubépine remet le Bracelet Prisme et la Gemme du starter (« Il te faut tous les badges. Je crois
 * en toi. ») ; le gardien du phare donne la DE Lueur.
 * Tableur : Super Canne (pêcheur, après le badge 3) ; Magicarpe vendu au marché ; échange contre un
 * Canarticho ; Carapuce offert s'il n'a pas été choisi ; Flagadoss cachée sur la plage (Cherche-Objet) ;
 * Scarabrute dans la jungle de Corallia (Déferlante).
 * Nouveau (signalé) : plans, PNJ secondaires et répliques, objets au sol, Pokémon demandé contre le
 * Canarticho (Piafabec), prix (500) et niveau (5) du Magicarpe, niveau du Carapuce offert (15).
 * Phase 7 : l'attaque de l'arène par la Team Éclipse, puis la remise du Bracelet Prisme et de la
 * Gemme par Aubépine et le combat contre Léo, sont la scène « a1-port-azur » (dialogues/act1.json).
 */
import {
  SAFARI_GATE,
  defineMap,
  door,
  giftCreature,
  giftItem,
  hidden,
  item,
  npc,
  sellCreature,
  sign,
  trade,
  trainer,
  warp,
} from '../define';

export const PORT_AZUR = defineMap({
  id: 'port-azur',
  name: 'Port-Azur',
  biome: 'beach',
  kind: 'city',
  city: { shop: 'port_azur' },
  encounters: 'port-azur',
  region: { x: 67, y: 83 },
  connections: { left: 'route-05', up: 'route-06', down: 'route-19' },
  rows: [
    'TTTTTTTTTTTTT....TTTTTTTTTTTTT',
    'T,,,,,,,,,,,,....,,,,,,,,,,,,T',
    'T,RRRRR,,GGGGGGGG,,,,,RRRRR,,T',
    'T,RRRRR,,GGGGGGGG,,,,,RRRRR,,T',
    'T,W|1|W,,W|||2||W,,,,,W|3|W,,T',
    'T,,,.,,,,,,,,.,,,,,,,,,,.,,,,T',
    'T,,,......................,,,T',
    ',,,,,,,,,,,,.,,,,,,,,,,,,,,,,T',
    ',CCCCC,,,,,,.,,,,,,,MMMMM,,,,T',
    ',CCCCC,,,,,,.,,,,,,,MMMMM,,,,T',
    ',W|4|W,,,,,,.,,,,,,,W|5|W,,,,T',
    'T,,,.,,,,,,,.,,,,,,,,,.,,,,,,T',
    'T,,,.........................T',
    'T,RRRRR,,,,,,.,,,,,,,RRRRR,,,T',
    'T,RRRRR,,d,,,.,,,,,,,RRRRR,,,T',
    'T,W|6|W,,,,,,.,,,,,,,W|7|W,,,T',
    'T,h,.,,,,,,,,.,,,,,,,,,.,,,,,T',
    'T::::::::::::.::::::::::::e::T',
    'T:::::::::::::::f::::::::::::T',
    'T:::::::::::::::::::g::::::::T',
    'T~~~~~~~~~~~~=~~~~~~~~~~~~~~~T',
    'T~~~~~~~~~~~~=~~~~~~~~~~~~~~~T',
    'T~~~~~~~~~~~~=~~~~~~~~~~~~~~~T',
    'TTTTTTTTTTT~~~~TTTTTTTTTTTTTTT',
  ],
  legend: {
    '1': door('porte-echange', 'maison-echange-port-azur', 'sortie'),
    '2': door('porte-arene', 'arene-port-azur', 'sortie'),
    '3': door('porte-marche', 'marche-port-azur', 'sortie'),
    '4': door('porte-centre', 'centre-de-soins', 'sortie'),
    '5': door('porte-boutique', 'boutique', 'sortie'),
    '6': door('porte-maison', 'maison-port-azur', 'sortie'),
    '7': door('porte-phare', 'phare-port-azur', 'sortie'),
    d: npc('sailor', 'right', ['Port-Azur, le plus grand port d’Ardéval !', 'Le marché aux poissons ouvre à l’aube. L’odeur aussi.'], { move: 'wander', id: 'marin' }),
    e: hidden('gem_pearlmit', 1, { tile: ':' }),
    f: npc('swimmer', 'down', ['Au large, la Route 19 mène à l’Île Corallia.', 'Il faut savoir nager… ou avoir un Pokémon qui nage pour toi !'], { tile: ':', id: 'baigneuse' }),
    g: npc('fisher', 'down', 'Ça mord, ça mord !', {
      tile: ':',
      id: 'pecheur',
      name: 'Pêcheur',
      script: giftItem(
        'good_rod',
        ['Tu as battu Néréa ? Alors tu mérites une vraie canne.', 'Avec la Super Canne, les gros poissons n’ont qu’à bien se tenir !'],
        ['La Super Canne te plaît ? Le port en est plein, de Pokémon.'],
        { requires: 'badge:3', notYet: ['Reviens avec le badge de Néréa, et on parlera pêche sérieuse.'] },
      ),
    }),
    h: sign(['PORT-AZUR', 'La porte de l’océan.']),
  },
});

export const ARENE_PORT_AZUR = defineMap({
  id: 'arene-port-azur',
  name: 'Arène de Port-Azur',
  biome: 'beach',
  kind: 'interior',
  // Énigme (spec) : bassins à courants qui emportent le joueur. Un seul enchaînement de courants
  // mène au bassin de Néréa ; les autres ramènent au bord.
  rows: [
    'ZZZZZZZZZZZZZZZ',
    'ZZZZZZ_1_ZZZZZZ',
    'ZZZZZZZ_ZZZZZZZ',
    'ZZZZZZZ_ZZZZZZZ',
    'ZY)))))_)))))VZ',
    'ZYZZZZZZZZZZZVZ',
    'ZYZZZZZZZZZZZVZ',
    'ZYZZZZZZZZZZZVZ',
    'ZY]]]____2)))VZ',
    'ZVZZZZZYZZZZZVZ',
    'ZVZZZZZYZZZZZVZ',
    'ZVZZZZZYZZZZZVZ',
    'Z___________3_Z',
    'Z__4_____5____Z',
    'ZZZZZZZ6ZZZZZZZ',
  ],
  legend: {
    '1': trainer('nerea', 'down', 'nerea', { tile: '_', sight: 0 }),
    '2': trainer('arene-port-azur-nageur-malo', 'left', 'swimmer', { tile: '_', sight: 2 }),
    '3': trainer('arene-port-azur-nageuse-lina', 'left', 'swimmer', { tile: '_', sight: 3 }),
    '4': sign(['ARÈNE DE PORT-AZUR', 'Championne : Néréa, la vague déferlante.', '« Ne lutte pas contre le courant : choisis-le. »'], { tile: 'S' }),
    '5': npc('guide', 'left', ['Salut, futur champion !', 'Les courants t’emportent jusqu’au prochain bord. Observe bien où chacun mène !', 'Néréa surfe sur l’Eau. La Plante et l’Électrik font tanguer son équipe.'], { tile: '_', id: 'guide' }),
    '6': warp('[', 'sortie', 'port-azur', 'porte-arene'),
  },
});

export const PHARE_PORT_AZUR = defineMap({
  id: 'phare-port-azur',
  name: 'Phare de Port-Azur',
  biome: 'interior',
  kind: 'interior',
  rows: [
    'ZZZZZZZZZZ',
    'Z/______BZ',
    'Z________Z',
    'Z___1____Z',
    'Z________Z',
    'Z__PP____Z',
    'Z________Z',
    'ZZZZ2ZZZZZ',
  ],
  legend: {
    '1': npc('oldman', 'down', 'Le phare guide les bateaux depuis cent ans.', {
      id: 'gardien',
      name: 'Gardien du phare',
      script: giftItem(
        'DE02',
        ['Tu explores les grottes ? Il y fait noir comme dans un four.', 'Prends cette DE : Lueur éclaire les galeries les plus sombres.'],
        ['Lueur s’utilise hors combat avec le Badge Marée. Un phare de poche, en somme !'],
      ),
    }),
    '2': warp('[', 'sortie', 'port-azur', 'porte-phare'),
  },
});

export const MARCHE_PORT_AZUR = defineMap({
  id: 'marche-port-azur',
  name: 'Marché aux poissons',
  biome: 'interior',
  kind: 'interior',
  rows: [
    'ZZZZZZZZZZZZZZ',
    'ZB__1____2__BZ',
    'Z_KKKKK_KKKK_Z',
    'Z____________Z',
    'Z_____3______Z',
    'Z____________Z',
    'Z____________Z',
    'ZZZZZ4ZZZZZZZZ',
  ],
  legend: {
    '1': npc('merchant', 'down', 'Approchez, approchez !', {
      id: 'marchand',
      name: 'Marchand',
      script: sellCreature(129, 5, 500, {
        ask: ['J’ai un Magicarpe tout frais ! Il ne sait pas faire grand-chose… pour l’instant.', 'Je te le laisse à 500 pièces. Une affaire !'],
        done: ['Merci ! Sois patient avec lui : il te surprendra.'],
        refused: ['Tant pis ! Repasse si tu changes d’avis.'],
      }),
    }),
    '2': npc('woman', 'down', ['Poissons du jour : arrivage de la Route 19 !', 'Les marins disent que des Pokémon rares nagent près de Corallia.'], { id: 'poissonniere' }),
    '3': npc('man', 'up', ['Avant, la mer était plus calme.', 'Depuis que Prismatech fore la côte, les courants sont étranges.'], { id: 'client' }),
    '4': warp('[', 'sortie', 'port-azur', 'porte-marche'),
  },
});

export const MAISON_ECHANGE_PORT_AZUR = defineMap({
  id: 'maison-echange-port-azur',
  name: 'Port-Azur',
  biome: 'interior',
  kind: 'interior',
  rows: [
    'ZZZZZZZZZZ',
    'ZBB_____BZ',
    'Z________Z',
    'Z__PP_1__Z',
    'Z__PP____Z',
    'Z________Z',
    'Z________Z',
    'ZZZ2ZZZZZZ',
  ],
  legend: {
    '1': npc('girl', 'down', 'Je collectionne les Pokémon à plumes.', {
      id: 'collectionneuse',
      name: 'Coralie',
      script: trade(21, 83, {
        ask: ['Tu aurais un Piafabec ? Je te l’échange contre mon Canarticho !'],
        done: ['Merci ! Prends soin de Canarticho, et ne touche pas à son poireau !'],
        refused: ['Oh… Une autre fois, peut-être.'],
        after: ['Piafabec et moi, on s’entend à merveille !'],
      }),
    }),
    '2': warp('[', 'sortie', 'port-azur', 'porte-echange'),
  },
});

export const MAISON_PORT_AZUR = defineMap({
  id: 'maison-port-azur',
  name: 'Port-Azur',
  biome: 'interior',
  kind: 'interior',
  rows: [
    'ZZZZZZZZZZ',
    'ZB__+___BZ',
    'Z________Z',
    'Z__PP____Z',
    'Z__PP_1__Z',
    'Z________Z',
    'Z________Z',
    'ZZZ2ZZZZZZ',
  ],
  legend: {
    '1': npc('sailor', 'down', 'J’ai repêché ce petit dans un filet.', {
      id: 'marin',
      name: 'Loïc',
      script: giftCreature(
        7,
        15,
        ['Ce Carapuce rêve de grand large, comme toi.', 'Emmène-le dans ton voyage !'],
        ['Carapuce t’obéit bien ? Il n’en faisait qu’à sa tête avec moi !'],
        { requires: 'flag:starter & !starter:7', notYet: ['Tu as déjà un Carapuce ! Deux, ce serait de la gourmandise.'] },
      ),
    }),
    '2': warp('[', 'sortie', 'port-azur', 'porte-maison'),
  },
});

export const ROUTE_19 = defineMap({
  id: 'route-19',
  name: 'Route 19',
  biome: 'sea',
  kind: 'route',
  encounters: 'route-19',
  connections: { up: 'port-azur', down: 'ile-corallia' },
  rows: [
    '##########~~~~##########',
    '#~~~~~~~~~~~~~~~~~~~~~~#',
    '#~~~~~~~~~~~~~~~~~~~~~~#',
    '#~~~~a~~~~~~~~~~~~~~~~~#',
    '#~~~~~~~~~~~~~~~~~~~~~~#',
    '#~~~~~~~~~~~~~~###~~~~~#',
    '#~~~~~~~~~~~~~~#1#~~~~~#',
    '#~~~~~~~~~~~~~~::b~~~~~#',
    '#~~~~~~~~~~~~~~~~~~~~~~#',
    '#~~~~~~~~~~~~~~~~~~~~~~#',
    '#~~~~~~~~~~~~~~~~~c~~~~#',
    '#~~~~~~~~~~~~~~~~~~~~~~#',
    '#~~~~~~~~~~~~~~~~~~~~~~#',
    '#~~~~~~~~~~~~~~~~~~~~~~#',
    '#~~~~~~~~~~~~~~~~~~~~~~#',
    '##########~~~~##########',
  ],
  legend: {
    '1': warp('(', 'grotte', 'grotte-marine', 'entree'),
    a: trainer('r19-nageuse-perle', 'right', 'swimmer', { tile: '~' }),
    b: item('DT10', 1, { tile: ':' }),
    c: trainer('r19-nageur-kai', 'left', 'swimmer', { tile: '~' }),
  },
});

export const ILE_CORALLIA = defineMap({
  id: 'ile-corallia',
  name: 'Île Corallia',
  biome: 'jungle',
  kind: 'route',
  region: { x: 90, y: 93 },
  connections: { up: 'route-19' },
  rows: [
    '###########~~~~###########',
    '#~~~~~~~~~~~~~~~~~~~~~~~~#',
    '#~~~~~~~~~~~~~~~~~~~~~~~~#',
    '#~~~:::::::::::::::::::~~#',
    '#~~::::::::a::::::::::::~#',
    '#~~:TTTTTTTTT::TTTTTTTT:~#',
    '#~~:T,,,,,,,T::T,,,,,,T:~#',
    '#~~:T,RRRRR,T::T,b,,,,T:~#',
    '#~~:T,RRRRR,T::T,,,,,,T:~#',
    '#~~:T,W|1|W,T::T,,,,,,T:~#',
    '#~~:T,,,.,,,T::T,,,,c,T:~#',
    '#~~:T,,,.,,,T::T,,,,,,T:~#',
    '#~~:TTTT.TTTT::TTT,TTTT:~#',
    '#~~::::::::::::::::::::~~#',
    '#~~~::::::::::::::::::~~~#',
    '#~~~~~~~~~~~~~~~~~~~~~~~~#',
    '##########################',
  ],
  legend: {
    '1': door('porte-safari', 'accueil-safari', 'sortie'),
    a: sign(['ÎLE CORALLIA', 'Réserve Safari : capturez des Pokémon rares !']),
    b: trainer('corallia-ranger-jade', 'down', 'ranger', { sight: 3 }),
    c: item('gem_acridor'),
  },
});

export const ACCUEIL_SAFARI = defineMap({
  id: 'accueil-safari',
  name: 'Réserve Safari — accueil',
  biome: 'interior',
  kind: 'interior',
  rows: [
    'ZZZZZZZZZZZZ',
    'ZBB__1___BBZ',
    'Z___KKKK___Z',
    'Z_________2Z',
    'Z__________Z',
    'Z__________Z',
    'Z__________Z',
    'ZZZZ3ZZZZZZZ',
  ],
  legend: {
    '1': npc('ranger', 'down', 'Bienvenue !', { id: 'guichet', name: 'Garde de la Réserve', script: SAFARI_GATE }),
    '2': npc('ranger', 'left', ['Dans la Réserve, pas de combat : lancez des Sphères Safari.', 'Un Caillou rend le Pokémon plus facile à attraper… mais plus prompt à fuir.', 'L’Appât le calme, mais il devient plus dur à capturer.'], { id: 'conseiller' }),
    '3': warp('[', 'sortie', 'ile-corallia', 'porte-safari'),
  },
});

export const RESERVE_SAFARI = defineMap({
  id: 'reserve-safari',
  name: 'Réserve Safari',
  biome: 'jungle',
  kind: 'route',
  encounters: 'reserve-safari',
  rows: [
    'TTTTTTTTTTTTTTTTTTTTTTTTTTTT',
    'T,,,,,,,,,,,,,,,,,,,,,,,,,,T',
    'T,"""""""",,,~~~~,,,"""""",T',
    'T,"""""""",,~~~~~~,,"""""a,T',
    'T,"""""""",,~~~~~~,,"""""",T',
    'T,,,,,,,,,,,,~~~~,,,,,,,,,,T',
    'T,,TTT,,,,,,,,,,,,,,,,TTT,,T',
    'T,,TTT,""""""""""""",,TTT,,T',
    'T,,,,,,""""""""""""",,,,,,,T',
    'T,b,,,,""""""""""""",,,,,c,T',
    'T,,,,,,,,,,,,,,,,,,,,,,,,,,T',
    'T,"""""",,TTTTTTTT,,"""""",T',
    'T,"""""",,,,,,,,,,,,"""""",T',
    'T,,,,,,,,,,,,,,,,,,,,,,,,,,T',
    'TTTTTTTTTTTT,1,TTTTTTTTTTTTT',
  ],
  legend: {
    '1': warp('[', 'entree', 'accueil-safari', 'sortie'),
    a: item('DT12', 1, { tile: '"' }),
    b: sign(['RÉSERVE SAFARI', 'Chaque pas compte : surveillez votre compteur !']),
    c: item('max_revive'),
  },
});

export const GROTTE_MARINE = defineMap({
  id: 'grotte-marine',
  name: 'Grotte Marine',
  biome: 'cave',
  kind: 'dungeon',
  encounters: 'grotte-marine',
  region: { x: 74, y: 92 },
  rows: [
    '######################',
    '#,,,,,~~~~~~~~~~,,,a,#',
    '#,,,,,~~~~~~~~~~,,,,,#',
    '#,,b,,~~~~~~~~~~,,,,,#',
    '#,,,,,~~~~~~~~~~##,,,#',
    '###~~~~~~~~~~~~~~~~~~#',
    '#~~~~~~~~~~~~~~~~~~~~#',
    '#~~~~~~~~~~~~~~~~~~~~#',
    '#~~~~~~~~~####~~~~~~~#',
    '#~~~~~~~~~#,,#~~~~~~~#',
    '#~~~~~~~~~#c,#~~~~~~~#',
    '#~~~~~~~~~#,,#~~~~~~~#',
    '#,,,,~~~~~~~~~~~~,,,,#',
    '#,,,,~~~~~~~~~~~~,,,,#',
    '#,,,,,,,,,,1,,,,,,,,,#',
    '######################',
  ],
  legend: {
    '1': warp('(', 'entree', 'route-19', 'grotte'),
    a: item('DT11'),
    b: trainer('grotte-pecheur-yvon', 'right', 'fisher', { sight: 3 }),
    c: item('water_stone'),
  },
});
