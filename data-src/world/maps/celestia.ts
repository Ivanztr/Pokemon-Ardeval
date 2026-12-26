/**
 * Célestia (arène-temple, Tour Prismatech, maison d'échange), Route 20, Route Victoire (2 niveaux),
 * Route 21, Plateau Aurore, salles de la Ligue et Sanctuaire Originel.
 * Bible : ville-temple au-dessus de la mer de nuages, arène Psy (Elio) dans le grand temple ; R20 =
 * plateau d'altitude, 8 badges ; Route Victoire = grotte de cristal ; R21 = toundra aux aurores ; Plateau
 * Aurore = Ligue (Vipéra, Bastien, Octavia, Azur, Valérian) ; Sanctuaire Originel sous le Plateau
 * (Mew, niv. 30, quand le Codex compte 150 Pokémon capturés, post-game).
 * Tableur : M. Mime échangé contre un Abra à Célestia ; Laissez-passer de la Ligue sur la Route 20
 * (8 badges).
 * Nouveau (signalé) : plans, PNJ et répliques, objets au sol ; salles de la Ligue en enfilade, chaque
 * porte s'ouvrant après la victoire ; le Sanctuaire s'ouvre derrière la salle de Valérian une fois le
 * Maître battu.
 * Phase 7 : temple fermé jusqu'à la fin de l'assaut de la tour (a3-tower) ; poste de police (nouveau) ;
 * étage de la Tour Prismatech et Panthéon dans maps/story.ts ; Léo à l'entrée de la Route Victoire
 * (a4-leo7) ; Mew capturable après le générique.
 * Post-game : hôte de la Ligue revanche et Orion (une fois redescendu) au Plateau Aurore ; les salles de
 * la Ligue servent aussi à la revanche ; Tour Aurore dans maps/tour-aurore.ts.
 */
import {
  LEAGUE_HOST,
  blocker,
  defineMap,
  door,
  either,
  giftItem,
  item,
  npc,
  rematch,
  sign,
  staticCreature,
  trade,
  trainer,
  warp,
  zone,
} from '../define';

export const CELESTIA = defineMap({
  id: 'celestia',
  name: 'Célestia',
  biome: 'clouds',
  kind: 'city',
  city: { shop: 'celestia' },
  region: { x: 90, y: 19 },
  connections: { down: 'route-18', up: 'route-20' },
  rows: [
    'QQQQQQQQQQQQQ....QQQQQQQQQQQQQ',
    'QQ,,,,,,,,,,,....,,,,,,,,,,,QQ',
    'Q,,GGGGGGGGG,,....,,RRRRRRR,,Q',
    'Q,,GGGGGGGGG,,....,,RRRRRRR,,Q',
    'Q,,GGGGGGGGG,,....,,RRRRRRR,,Q',
    'Q,,W|||1|||W,,....,,W||2||W,,Q',
    'Q,,,,,,g,,,,,,....,,,,,.,,,,,Q',
    'Q,a,,,,.................,,,,,Q',
    'Q,,,,,,,,,,,,,..,,,,,,,,,,,,,Q',
    'Q,CCCCC,,,,,,,..,,,,,,MMMMM,,Q',
    'Q,CCCCC,,,,b,,..,,,,,,MMMMM,,Q',
    'Q,W|3|W,,,,,,,..,,,,,,W|4|W,,Q',
    'Q,,,.,,,,,,,,,..,,,,,,,,.,,,,Q',
    'Q,,,.....................,,c,Q',
    'Q,RRRRR,,,,,,,..,,,RRRRR,,,,,Q',
    'Q,RRRRR,,,,,,,..,,,RRRRR,,,,,Q',
    'Q,W|5|W,,,,,,,..,,,W|6|W,,,,,Q',
    'Q,,,,,,,,,,,,,..,,,,,,,,,,d,,Q',
    'QQQQQQQQQQQQQ....QQQQQQQQQQQQQ',
  ],
  legend: {
    '1': door('porte-arene', 'arene-celestia', 'sortie'),
    '2': door('porte-tour', 'tour-prismatech-celestia', 'sortie'),
    '3': door('porte-centre', 'centre-de-soins', 'sortie'),
    '4': door('porte-boutique', 'boutique', 'sortie'),
    '5': door('porte-maison', 'maison-celestia', 'sortie'),
    '6': door('porte-police', 'poste-police-celestia', 'sortie'),
    a: sign(['CÉLESTIA', 'La cité au-dessus des nuages.']),
    g: blocker('flag:ev:a3-tower', ['Prêtresse : Le temple est fermé ce soir.', 'Elio médite. Il dit que la tour doit tomber avant que le temple ne s’ouvre.'], { look: 'psychic', facing: 'down', tile: '.', id: 'pretresse-porte' }),
    b: npc('psychic', 'down', ['Le grand temple abrite l’arène d’Elio.', 'Ce garçon voit l’avenir, dit-on. Il t’attendait peut-être déjà.'], { id: 'pretresse' }),
    c: npc('oldman', 'left', ['Par temps clair, on voit la mer de nuages jusqu’au Plateau Aurore.', 'C’est là-haut que siège la Ligue. Avant Valérian, il y en avait un autre… Personne ne l’a jamais vu perdre. Ni partir, d’ailleurs.'], { id: 'ancien' }),
    d: npc('kid', 'up', ['Prismatech a construit sa tour ici, juste à côté du temple.', 'Mon grand-père dit que ça porte malheur.'], { move: 'wander', id: 'gamin' }),
  },
});

export const ARENE_CELESTIA = defineMap({
  id: 'arene-celestia',
  name: 'Arène de Célestia',
  biome: 'sanctuary',
  kind: 'interior',
  // Énigme (spec) : téléporteurs et salles en miroir. Quatre salles identiques ; le reflet d'Elio
  // fait tout à l'envers (indice : « droite, gauche, puis le ciel » → gauche, droite, haut).
  // Un mauvais téléporteur ramène à l'entrée.
  rows: [
    'ZZZZZZZZZZZZZ',
    'ZZZZZ_1_ZZZZZ',
    'ZZZZZ___ZZZZZ',
    'ZZZZZ_x_ZZZZZ',
    'ZZZZZZZZZZZZZ',
    'Z3_h_?Z?_k_?Z',
    'Zg___dZj___lZ',
    'Z?_e_?Z?_i_?Z',
    'ZZZZZZZZZZZZZ',
    'Z?_n_?Z?_r_2Z',
    'Zm___oZq___sZ',
    'Z?_p_?Z?_t_?Z',
    'ZZZZZZZZZZZZZ',
    'Z_____u_____Z',
    'Z___4___5___Z',
    'ZZZZZZ6ZZZZZZ',
  ],
  legend: {
    '1': trainer('elio', 'down', 'elio', { tile: '_', sight: 0 }),
    '2': trainer('arene-celestia-medium-luce', 'left', 'psychic', { tile: '_', sight: 1 }),
    '3': trainer('arene-celestia-medium-oriane', 'right', 'psychic', { tile: '_', sight: 1 }),
    '4': sign(['ARÈNE DE CÉLESTIA', 'Champion : Elio, l’enfant qui voit l’avenir.', 'Gravé dessous : « Mon reflet fait tout à l’envers. Moi, je vais à droite, puis à gauche, puis vers le ciel. »'], { tile: 'S' }),
    '5': npc('guide', 'left', ['Salut, futur champion !', 'Toutes les salles se ressemblent, comme dans un miroir. Lis bien la plaque de l’entrée !', 'Elio maîtrise le Psy. L’Insecte, le Spectre et les Ténèbres le troublent.'], { tile: '_', id: 'guide' }),
    '6': warp('[', 'sortie', 'celestia', 'porte-arene'),
    u: warp('E', 'hall', 'arene-celestia', 'r1-bas'),
    p: warp('E', 'r1-bas', 'arene-celestia', 'hall'),
    n: warp('E', 'r1-haut', 'arene-celestia', 'sortie'),
    m: warp('E', 'r1-gauche', 'arene-celestia', 'r2-bas'),
    o: warp('E', 'r1-droite', 'arene-celestia', 'sortie'),
    t: warp('E', 'r2-bas', 'arene-celestia', 'r1-gauche'),
    r: warp('E', 'r2-haut', 'arene-celestia', 'r4-bas'),
    q: warp('E', 'r2-gauche', 'arene-celestia', 'sortie'),
    s: warp('E', 'r2-droite', 'arene-celestia', 'r3-bas'),
    e: warp('E', 'r3-bas', 'arene-celestia', 'r2-droite'),
    h: warp('E', 'r3-haut', 'arene-celestia', 'elio'),
    g: warp('E', 'r3-gauche', 'arene-celestia', 'sortie'),
    d: warp('E', 'r3-droite', 'arene-celestia', 'sortie'),
    i: warp('E', 'r4-bas', 'arene-celestia', 'r2-haut'),
    k: warp('E', 'r4-haut', 'arene-celestia', 'sortie'),
    j: warp('E', 'r4-gauche', 'arene-celestia', 'sortie'),
    l: warp('E', 'r4-droite', 'arene-celestia', 'sortie'),
    x: warp('E', 'elio', 'arene-celestia', 'r3-haut'),
  },
});

export const TOUR_PRISMATECH_CELESTIA = defineMap({
  id: 'tour-prismatech-celestia',
  name: 'Tour Prismatech',
  biome: 'lab',
  kind: 'interior',
  rows: [
    'ZZZZZZZZZZZZ',
    'ZB$_ZuZ__BBZ',
    'Z____1_____Z',
    'Z__KKKK____Z',
    'Z__2_______Z',
    'Z__________Z',
    'ZZZZ3ZZZZZZZ',
  ],
  legend: {
    u: door('etage', 'tour-prismatech-celestia-2', 'escalier'),
    '1': blocker('item:prismatech_pass', ['Garde : Les étages sont réservés à la direction de Prismatech.'], { look: 'guard', facing: 'down', tile: '_' }),
    '2': npc('clerk', 'down', ['Bienvenue à la Tour Prismatech de Célestia.', 'M. Fontaine vient souvent ici. Il dit que l’air des sommets l’inspire.'], { id: 'accueil' }),
    '3': warp('[', 'sortie', 'celestia', 'porte-tour'),
  },
});

export const MAISON_CELESTIA = defineMap({
  id: 'maison-celestia',
  name: 'Célestia',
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
    '1': npc('psychic', 'down', 'Les Pokémon Psy me fascinent.', {
      id: 'medium',
      name: 'Séléna',
      script: trade(63, 122, {
        ask: ['Tu aurais un Abra ? Je te l’échange contre mon M. Mime !'],
        done: ['Merci ! M. Mime adore les tours de passe-passe. Méfie-toi de ses murs invisibles !'],
        refused: ['Dommage… Je garde mon M. Mime, alors.'],
        after: ['Abra dort tout le temps. C’est très reposant.'],
      }),
    }),
    '2': warp('[', 'sortie', 'celestia', 'porte-maison'),
  },
});

export const ROUTE_20 = defineMap({
  id: 'route-20',
  name: 'Route 20',
  biome: 'plateau',
  kind: 'route',
  encounters: 'route-20',
  connections: { down: 'celestia' },
  rows: [
    '########################',
    '###########1############',
    '#z,,,,,,,,,2,,,,,,,,,,,#',
    '#,,"""""",,,,,,"""""",,#',
    '#,,"""""",,a,,,"""""",,#',
    '#,,,,,,,,,,,,,,,,,,,,,,#',
    '#,,,,,,,,,,,,,,,,,b,,,,#',
    '#,,,""""""",,,,,,,,,,,,#',
    '#,,,""""""",,,,,c,,,,,,#',
    '#,,,,,,,,,,,,,,,,,,,,d,#',
    '##########....##########',
  ],
  legend: {
    '1': warp('(', 'victoire', 'route-victoire-1', 'entree'),
    '2': blocker('item:league_pass', ['Garde : Halte ! Seuls les dresseurs munis du Laissez-passer de la Ligue peuvent entrer.'], { look: 'guard', facing: 'down', tile: ',' }),
    z: zone('a4-leo7', { w: 22 }),
    a: trainer('r20-aguerri-victor', 'down', 'veteran', { sight: 3 }),
    b: trainer('r20-aguerrie-diane', 'left', 'veteran', { sight: 4 }),
    c: npc('guard', 'down', 'Je délivre les laissez-passer de la Ligue.', {
      id: 'garde-ligue',
      name: 'Garde de la Ligue',
      script: giftItem(
        'league_pass',
        ['Huit badges ! Les huit Champions t’ont reconnu.', 'Voici ton Laissez-passer de la Ligue. La Route Victoire t’attend.'],
        ['Montre ton Laissez-passer à l’entrée de la Route Victoire. Bonne chance !'],
        { requires: 'badges:8', notYet: ['Il faut les huit badges d’Ardéval pour obtenir le Laissez-passer de la Ligue.'] },
      ),
    }),
    d: sign(['ROUTE 20', 'Plateau d’altitude — Nord : Route Victoire — Sud : Célestia']),
  },
});

export const ROUTE_VICTOIRE_1 = defineMap({
  id: 'route-victoire-1',
  name: 'Route Victoire',
  biome: 'crystal',
  kind: 'dungeon',
  encounters: 'route-victoire',
  region: { x: 80, y: 10 },
  rows: [
    '^^^^^^^^^^^^^^^^^^^^^^^^',
    '^,,,,,,,,,,,,,,,,,,,,2,^',
    '^,^^^^^^,,,,,,^^^^^^,,,^',
    '^,^,,,,,,,a,,,,,,,^,,,,^',
    '^,^,,O,,,,,,,,,,,,^,,,,^',
    '^,,,,,,,^^^^^^,,,,,,,,,^',
    '^,,,b,,,^,,,,^,,,,,,c,,^',
    '^^^^^^,,^,,,,^,,^^^^^^^^',
    '^,,,,,,,,,,,,,,,,,,,,,,^',
    '^,,,,,,,,,,,,d,,,,,,,,,^',
    '^,,,,,,,,,,1,,,,,,,,,,,^',
    '^^^^^^^^^^^^^^^^^^^^^^^^',
  ],
  legend: {
    '1': warp('(', 'entree', 'route-20', 'victoire'),
    '2': warp('/', 'haut', 'route-victoire-2', 'bas'),
    a: trainer('victoire-aguerri-roland', 'down', 'veteran', { sight: 4 }),
    b: trainer('victoire-aguerrie-tess', 'right', 'veteran', { sight: 3 }),
    c: item('DT38'),
    d: trainer('victoire-karateka-ken', 'down', 'blackbelt', { sight: 3 }),
  },
});

export const ROUTE_VICTOIRE_2 = defineMap({
  id: 'route-victoire-2',
  name: 'Route Victoire',
  biome: 'crystal',
  kind: 'dungeon',
  encounters: 'route-victoire',
  rows: [
    '^^^^^^^^^^^^^^^^^^^^',
    '^,,,,,,,,,2,,,,,,,,^',
    '^,^^^^,,,,,,,,^^^^,^',
    '^,^,,,,,a,,,,,,,^,,^',
    '^,,,,,^^^^^^,,,,,,,^',
    '^,,b,,,,,,,,,,,,,,,^',
    '^,,,,,,,,,,,,,,,1,,^',
    '^^^^^^^^^^^^^^^^^^^^',
  ],
  legend: {
    '1': warp('/', 'bas', 'route-victoire-1', 'haut'),
    '2': warp('(', 'sortie', 'route-21', 'victoire'),
    a: item('DT49'),
    b: item('DT46'),
  },
});

export const ROUTE_21 = defineMap({
  id: 'route-21',
  name: 'Route 21',
  biome: 'aurora',
  kind: 'route',
  encounters: 'route-21',
  effects: ['aurora'],
  connections: { up: 'plateau-aurore' },
  rows: [
    '##########....##########',
    '#,,,,,,,,,....,,,,,,,,,#',
    '#,,"""""",,,,,,"""""",,#',
    '#,,"""""",,a,,,"""""",,#',
    '#,,,,,,,,,,,,,,,,,,,,,,#',
    '#,,,,,,,,,,,,,,,,,b,,,,#',
    '#,,,""""""",,,,,,,,,,,,#',
    '#,,,""""""",,,,,c,,,,,,#',
    '#,,,,,,,,,,,,,,,,,,,,d,#',
    '###########1############',
  ],
  legend: {
    '1': warp('(', 'victoire', 'route-victoire-2', 'sortie'),
    a: trainer('r21-aguerri-lucas', 'down', 'veteran', { sight: 3 }),
    b: trainer('r21-skieuse-freya', 'left', 'skier', { sight: 4 }),
    c: sign(['ROUTE 21', 'Toundra aux aurores — Nord : Plateau Aurore']),
    d: item('DT15'),
  },
});

export const PLATEAU_AURORE = defineMap({
  id: 'plateau-aurore',
  name: 'Plateau Aurore',
  biome: 'plateau',
  kind: 'city',
  city: { shop: 'plateau_aurore' },
  effects: ['aurora'],
  region: { x: 68, y: 5 },
  connections: { down: 'route-21' },
  rows: [
    '##########################',
    '#,,,,,,,,,,,,,,,,,,,GGGGG#',
    '#,,,,,GGGGGGGGGGGGG,GGGGG#',
    '#,,,,,GGGGGGGGGGGGG,GGGGG#',
    '#,,,,,GGGGGGGGGGGGG,GGGGG#',
    '#,,,,,W|||||1|||||W,W|4|W#',
    '#,a,,,,,,o,,.,h,,,,t,,.,,#',
    '#,,,,,,................,,#',
    '#,CCCCC,,,,,.,,,,MMMMM,,,#',
    '#,CCCCC,,,,,.,,,,MMMMM,,,#',
    '#,W|2|W,,,,,.,,,,W|3|W,,,#',
    '#,,,.,,,,,,,.,,,,,,.,,,,,#',
    '#,,,..........,,,,,,,,,,,#',
    '#,,,,,,,,,,,,,,,,,,,,,b,,#',
    '###########....###########',
  ],
  legend: {
    '1': door('porte-ligue', 'ligue-vipera', 'entree'),
    '2': door('porte-centre', 'centre-de-soins', 'sortie'),
    '3': door('porte-boutique', 'boutique', 'sortie'),
    '4': door('porte-tour', 'tour-aurore', 'sortie'),
    t: sign(['TOUR AURORE', 'Sept combats, aucun soin, niveau 50 pour tous.']),
    h: npc('host', 'down', ['Bonjour, Maître. La Ligue d’Ardéval vous salue.'], { id: 'hote-ligue', name: 'Hôte de la Ligue', script: LEAGUE_HOST, showIf: 'flag:postgame' }),
    o: npc('orion', 'down', [], { id: 'orion', name: 'Orion', script: rematch('orion-revanche'), showIf: 'flag:legend' }),
    a: sign(['LIGUE D’ARDÉVAL', 'Conseil 4 : Vipéra, Bastien, Octavia, Azur — Maître : Valérian']),
    b: npc('veteran', 'left', ['Les aurores ne s’éteignent jamais, au Plateau.', 'Dans la Ligue, on ne revient pas en arrière. Prépare-toi bien !'], { id: 'aguerri' }),
  },
});

/**
 * Une salle de la Ligue : le membre au centre, la porte suivante s'ouvre après sa défaite.
 * Pendant un défi de la Ligue revanche (« league:run »), il laisse la place à son combat de revanche, et la
 * porte se referme jusqu'à sa nouvelle défaite.
 */
const leagueRoom = (opts: {
  id: string;
  name: string;
  biome: string;
  trainerId: string;
  look: string;
  from: { map: string; warp: string };
  next: { map: string; warp: string };
}) =>
  defineMap({
    id: opts.id,
    name: opts.name,
    biome: opts.biome,
    kind: 'interior',
    rows: [
      'ZZZZZ2ZZZZZ',
      'ZAA__b__AAZ',
      'Z_________Z',
      'Z____1____Z',
      'Z_________Z',
      'ZAA_____AAZ',
      'Z_________Z',
      'ZZZZZ3ZZZZZ',
    ],
    legend: {
      '1': either(
        trainer(opts.trainerId, 'down', opts.look, { tile: '_', sight: 3, id: opts.trainerId, showIf: '!flag:league:run' }),
        trainer(`ligue2-${opts.trainerId}`, 'down', opts.look, { tile: '_', sight: 3, id: `ligue2-${opts.trainerId}`, showIf: 'flag:league:run' }),
      ),
      '2': door('suite', opts.next.map, opts.next.warp),
      '3': warp('[', 'entree', opts.from.map, opts.from.warp),
      b: either(
        blocker(`flag:beat:${opts.trainerId}`, ['La porte est scellée.'], { look: null, tile: '_' }),
        blocker(`flag:beat:ligue2-${opts.trainerId}`, ['La porte est scellée.'], { look: null, tile: '_', id: 'sceau-revanche', showIf: 'flag:league:run' }),
      ),
    },
  });

export const LIGUE_VIPERA = leagueRoom({
  id: 'ligue-vipera',
  name: 'Ligue — salle de Vipéra',
  biome: 'forbidden',
  trainerId: 'vipera',
  look: 'vipera',
  from: { map: 'plateau-aurore', warp: 'porte-ligue' },
  next: { map: 'ligue-bastien', warp: 'entree' },
});

export const LIGUE_BASTIEN = leagueRoom({
  id: 'ligue-bastien',
  name: 'Ligue — salle de Bastien',
  biome: 'canyon',
  trainerId: 'bastien',
  look: 'bastien',
  from: { map: 'ligue-vipera', warp: 'suite' },
  next: { map: 'ligue-octavia', warp: 'entree' },
});

export const LIGUE_OCTAVIA = leagueRoom({
  id: 'ligue-octavia',
  name: 'Ligue — salle d’Octavia',
  biome: 'tower',
  trainerId: 'octavia',
  look: 'octavia',
  from: { map: 'ligue-bastien', warp: 'suite' },
  next: { map: 'ligue-azur', warp: 'entree' },
});

export const LIGUE_AZUR = leagueRoom({
  id: 'ligue-azur',
  name: 'Ligue — salle d’Azur',
  biome: 'crystal',
  trainerId: 'azur',
  look: 'azur',
  from: { map: 'ligue-octavia', warp: 'suite' },
  next: { map: 'ligue-valerian', warp: 'entree' },
});

export const LIGUE_VALERIAN = leagueRoom({
  id: 'ligue-valerian',
  name: 'Ligue — salle du Maître',
  biome: 'aurora',
  trainerId: 'valerian',
  look: 'valerian',
  from: { map: 'ligue-azur', warp: 'suite' },
  next: { map: 'pantheon', warp: 'entree' },
});

export const SANCTUAIRE_ORIGINEL = defineMap({
  id: 'sanctuaire-originel',
  name: 'Sanctuaire Originel',
  biome: 'sanctuary',
  kind: 'dungeon',
  encounters: 'sanctuaire-originel',
  region: { x: 68, y: 4 },
  rows: [
    'ZZZZZZZZZZZZZ',
    'ZZZZZ_1_ZZZZZ',
    'ZZZZ_____ZZZZ',
    'ZA_________AZ',
    'Z___________Z',
    'ZA_________AZ',
    'Z___________Z',
    'ZA____a____AZ',
    'Z___________Z',
    'ZZZZZZ2ZZZZZZ',
  ],
  legend: {
    '1': staticCreature(151, 30, ['Un petit Pokémon rose flotte au-dessus de l’autel, comme s’il t’attendait.'], { showIf: 'flag:postgame & caught:150' }),
    '2': warp('[', 'entree', 'pantheon', 'sortie-haut'),
    a: sign(['Une inscription ancienne :', '« Là où dort le souffle originel, le Prisme naquit. »'], { tile: 'S' }),
  },
});
