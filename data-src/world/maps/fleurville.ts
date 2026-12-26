/**
 * Fleurville (pension, salle des concours, maison), Routes 17 et 18.
 * Bible : petit village fleuri sans arène, Pension et concours de beauté (mini-jeu) ; R17 = Falaises de
 * Ventcourt, le vent pousse le joueur, Pokémon Vol et Roucarnite (Gemme Roucarnage) ; R18 = sentier des
 * nuages vers Célestia.
 * Tableur : Évoli offert à Fleurville ; Kangourexite (Gemme Kangourex) en récompense de la Pension.
 * Nouveau (signalé) : plans, PNJ et répliques, objets au sol, niveau de l'Évoli offert (25).
 */
import { CONTEST, PENSION, defineMap, door, giftCreature, hidden, item, npc, sign, trainer, warp } from '../define';

export const FLEURVILLE = defineMap({
  id: 'fleurville',
  name: 'Fleurville',
  biome: 'flowers',
  kind: 'city',
  city: { shop: 'fleurville' },
  region: { x: 76, y: 37 },
  connections: { up: 'route-16', down: 'route-23', right: 'route-17' },
  rows: [
    'TTTTTTTTTTTT....TTTTTTTTTTTTTT',
    'T,,,,,,,,,,,....,,,,,,,,,,,,,T',
    'T,RRRRRRR,**....**,,RRRRR,,,,T',
    'T,RRRRRRR,**....**,,RRRRR,a,,T',
    'T,W||1||W,,,....,,,,W|2|W,,,,T',
    'T,,,,.,,,,,,....,,,,,,.,,,,,,T',
    'T,,,,......................,,,',
    'T*,,,,,,,,,,..,,,,,,,,,,,,,,,,',
    'T*CCCCC,,,,,..,b,,,,MMMMM,,,,,',
    'T*CCCCC,,,,,..,,,,,,MMMMM,,,,,',
    'T*W|3|W,,,,,..,,,,,,W|4|W,,,,T',
    'T,,,.,,,,,,,..,,,,,,,,.,,,,,,T',
    'T,,,....................,,,c,T',
    'T**,,,,,,,,,..,,,,,,,,,,,,**,T',
    'T**,RRRRR,,,..,,,,,,,,,,,,**,T',
    'T,,,RRRRR,,,..,,d,,,,,,,,,,,,T',
    'T,,,W|5|W,,,..,,,,,,,,,,,,e,,T',
    'T,,,,,,,,,,,..,,,,,,,,,,,,,,,T',
    'TTTTTTTTTTT....TTTTTTTTTTTTTTT',
  ],
  legend: {
    '1': door('porte-pension', 'pension-fleurville', 'sortie'),
    '2': door('porte-concours', 'salle-concours', 'sortie'),
    '3': door('porte-centre', 'centre-de-soins', 'sortie'),
    '4': door('porte-boutique', 'boutique', 'sortie'),
    '5': door('porte-maison', 'maison-fleurville', 'sortie'),
    a: sign(['SALLE DES CONCOURS', 'Concours de beauté tous les jours !']),
    b: npc('girl', 'down', ['Fleurville, c’est des fleurs à perte de vue !', 'Et le concours de beauté, bien sûr. Ton Pokémon est-il assez élégant ?'], { id: 'fleuriste' }),
    c: npc('oldman', 'left', ['La Pension garde tes Pokémon pendant que tu voyages.', 'Ils s’entraînent tout seuls, à force de marcher avec toi !'], { id: 'ancien' }),
    d: npc('woman', 'up', ['À l’est, les Falaises de Ventcourt.', 'Le vent y est si fort qu’il te pousse sans prévenir !'], { move: 'wander', id: 'promeneuse' }),
    e: hidden('max_elixir'),
  },
});

export const PENSION_FLEURVILLE = defineMap({
  id: 'pension-fleurville',
  name: 'Pension de Fleurville',
  biome: 'interior',
  kind: 'interior',
  rows: [
    'ZZZZZZZZZZZZ',
    'ZBB___+__BBZ',
    'Z__KKKKK___Z',
    'Z____1_____Z',
    'Z__________Z',
    'Z_PP____2__Z',
    'Z__________Z',
    'ZZZZ3ZZZZZZZ',
  ],
  legend: {
    '1': npc('oldwoman', 'up', 'Bienvenue à la Pension !', { id: 'gerante', name: 'Gérante', script: PENSION }),
    '2': npc('oldman', 'left', ['Ma femme adore les Pokémon.', 'Elle garde même une Kangourex qui n’a d’yeux que pour son petit.'], { id: 'mari' }),
    '3': warp('[', 'sortie', 'fleurville', 'porte-pension'),
  },
});

export const SALLE_CONCOURS = defineMap({
  id: 'salle-concours',
  name: 'Salle des concours',
  biome: 'interior',
  kind: 'interior',
  rows: [
    'ZZZZZZZZZZZZZZ',
    'Z------------Z',
    'Z------------Z',
    'Z____________Z',
    'Z_P_P_1__P_P_Z',
    'Z____________Z',
    'Z__2______3__Z',
    'Z____________Z',
    'ZZZZZ4ZZZZZZZZ',
  ],
  legend: {
    '1': npc('beauty', 'down', 'Bienvenue au concours de beauté de Fleurville !', { id: 'presentatrice', name: 'Présentatrice', script: CONTEST }),
    '2': npc('gentleman', 'right', ['Le jury note l’élégance, la forme et le lien avec le dresseur.', 'Un Pokémon heureux brille toujours plus fort !'], { id: 'jury' }),
    '3': npc('girl', 'left', ['J’ai perdu contre un Évoli. Trop mignon, impossible de lutter !'], { id: 'concurrente' }),
    '4': warp('[', 'sortie', 'fleurville', 'porte-concours'),
  },
});

export const MAISON_FLEURVILLE = defineMap({
  id: 'maison-fleurville',
  name: 'Fleurville',
  biome: 'interior',
  kind: 'interior',
  rows: [
    'ZZZZZZZZZZ',
    'ZBB__+__BZ',
    'Z_3______Z',
    'Z__PP_1__Z',
    'Z__PP____Z',
    'Z______4_Z',
    'ZZZ2ZZZZZZ',
  ],
  legend: {
    '1': npc('woman', 'down', 'Mon Évoli a eu des petits !', {
      id: 'eleveuse',
      name: 'Rose',
      script: giftCreature(
        133,
        25,
        ['Celui-ci adore les voyages. Tu veux bien t’en occuper ?', 'Évoli peut évoluer de mille façons… À toi de voir laquelle !'],
        ['Évoli a déjà changé ? Il grandit si vite.'],
      ),
    }),
    // Trois évolutions, donc trois petits : un seul ne permettrait pas de compléter le Codex.
    '3': npc('oldman', 'right', 'Rose t’a confié un petit ? Le deuxième dort encore.', {
      id: 'grand-pere',
      name: 'Anselme',
      script: giftCreature(
        133,
        25,
        ['Huit badges ! Alors le deuxième petit sera entre de bonnes mains.', 'Il est plus calme que l’autre. Il regarde tomber la pluie pendant des heures.'],
        ['Mon petit a trouvé sa voie ? J’en étais sûr.'],
        { requires: 'badges:8', notYet: ['Il est encore un peu jeune. Reviens quand tu auras les huit badges, il sera prêt.'] },
      ),
    }),
    '4': npc('girl', 'left', 'Moi, je m’occupe du dernier petit !', {
      id: 'petite-fille',
      name: 'Margaux',
      script: giftCreature(
        133,
        25,
        ['C’est toi qui as sauvé tout le monde ? Alors c’est toi qu’il attendait.', 'Prends bien soin de lui. Et montre-lui la mer, il en rêve !'],
        ['Tu lui as montré la mer ?'],
        { requires: 'flag:postgame', notYet: ['Il ne veut suivre qu’un vrai héros. Tu en es un, toi ? Pas encore, hein !'] },
      ),
    }),
    '2': warp('[', 'sortie', 'fleurville', 'porte-maison'),
  },
});

export const ROUTE_17 = defineMap({
  id: 'route-17',
  name: 'Route 17',
  biome: 'cliffs',
  kind: 'route',
  encounters: 'route-17',
  region: { x: 82, y: 31 },
  connections: { left: 'fleurville', up: 'route-18' },
  rows: [
    '########....############',
    '#,,,,,,,....,,,,,,,,,,,#',
    '#,"""""",,,,,,,,,,,,a,,#',
    '#,,b,,,,,,,,,,,,,,,,,,,#',
    '#}}}}}}}}}}}}},,,,,,,,,#',
    '#,,,,,,,,,,,,,,,,,,,,,,#',
    ',,,,,,,,,,,,,,,,,,,,,,,#',
    ',,,,,{{{{{{{{{{{{{{{,,,#',
    ',,,,,,,,,,,,,,c,,,,,,,,#',
    ',,,,"""""",,,,,,,,"""",#',
    '#,,,""""""",,,,,,,,,,,,#',
    '#,########,,,,########,#',
    '#,#}}}}}}}}}}}}}}}}}d#,#',
    '#,,,,,,,,,,,,,,,,,,,,,,#',
    '########################',
  ],
  legend: {
    a: sign(['ROUTE 17', 'Falaises de Ventcourt — Ouest : Fleurville — Nord : Route 18', 'Attention aux rafales !']),
    b: trainer('r17-ranger-aria', 'right', 'ranger', { sight: 4 }),
    c: trainer('r17-medium-cyrus', 'left', 'psychic', { sight: 4 }),
    d: item('gem_highsoar'),
  },
});

export const ROUTE_18 = defineMap({
  id: 'route-18',
  name: 'Route 18',
  biome: 'clouds',
  kind: 'route',
  encounters: 'route-18',
  connections: { down: 'route-17', up: 'celestia' },
  rows: [
    'QQQQQQQQ....QQQQQQQQ',
    'QQ,,,,,,....,,,,,,QQ',
    'Q,,"""",,,,,,"""",,Q',
    'Q,,"""",,a,,,"""",,Q',
    'QQ,,,,,,,,,,,,,,,,QQ',
    'QQQQQ,,,,,,,QQQQQQQQ',
    'QQQ,,,,,,b,,,,,QQQQQ',
    'QQ,,"""""""""",,,QQQ',
    'QQ,,"""""""""",,,QQQ',
    'QQQ,,,,,,,,,,c,,QQQQ',
    'QQQQQQ,,,,,,,,d,QQQQ',
    'QQQQQQQQ....QQQQQQQQ',
  ],
  legend: {
    a: sign(['ROUTE 18', 'Sentier des nuages — Nord : Célestia — Sud : Route 17']),
    b: trainer('r18-medium-astrid', 'down', 'psychic', { sight: 3 }),
    c: trainer('r18-fillette-celeste', 'left', 'lass', { sight: 3 }),
    d: item('DT44'),
  },
});
