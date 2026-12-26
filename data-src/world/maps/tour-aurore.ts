/**
 * Tour Aurore (post-game), à côté de la Ligue : hall d'accueil et arène de l'étage.
 * Cahier des charges : 7 combats sans soin au niveau 50, Points Aurore à échanger, Maître au 49e combat.
 * Nouveau (signalé) : plans, PNJ et répliques. On ne monte à l'arène qu'avec la réceptionniste ; les
 * adversaires y entrent pendant la série (src/scenes/overworld/tower.ts).
 */
import { TOWER_DESK, TOWER_EXCHANGE, defineMap, npc, sign, warp } from '../define';

export const TOUR_AURORE = defineMap({
  id: 'tour-aurore',
  name: 'Tour Aurore',
  biome: 'crystal',
  kind: 'interior',
  rows: [
    'ZZZZZZZZZZZZZ',
    'ZAB_1_r_2_BAZ',
    'Z__KKK_KKK__Z',
    'Z___________Z',
    'Z_S__---__S_Z',
    'Z____---____Z',
    'Z_3__---__4_Z',
    'Z____---____Z',
    'ZZZZZZ5ZZZZZZ',
  ],
  legend: {
    '1': npc('clerk', 'down', [], { tile: '_', id: 'reception', name: 'Réceptionniste', script: TOWER_DESK }),
    '2': npc('merchant', 'down', [], { tile: '_', id: 'echanges', name: 'Comptoir', script: TOWER_EXCHANGE }),
    r: sign(['TOUR AURORE — TABLEAU D’HONNEUR', 'Le record de la maison tient depuis plus de quinze ans.', 'À côté du chiffre, le nom a été effacé.'], { tile: '$', id: 'tableau' }),
    '3': npc('veteran', 'right', ['Sept combats, et pas une potion. J’ai tenu jusqu’au cinquième !', 'Le secret ? Garder en réserve celui qui connaît le plus de tours.'], { tile: '_', id: 'aguerri-tour' }),
    '4': npc('gentleman', 'left', ['Les points s’échangent au comptoir : boosts, vitamines, Super Bonbons, et même des Disques Techniques.', 'J’économise pour la Secousse Majeure. Encore trois séries !'], { tile: '_', id: 'gentleman-tour' }),
    '5': warp('[', 'sortie', 'plateau-aurore', 'porte-tour'),
  },
});

export const TOUR_AURORE_ARENE = defineMap({
  id: 'tour-aurore-arene',
  name: 'Tour Aurore — arène',
  biome: 'aurora',
  kind: 'interior',
  effects: ['aurora'],
  rows: [
    'ZZZZZZZZZZZ',
    'ZA_______AZ',
    'Z_________Z',
    'Z__-----__Z',
    'Z__-----__Z',
    'Z__-----__Z',
    'Z_________Z',
    'ZA_______AZ',
    'ZZZZZ1ZZZZZ',
  ],
  legend: {
    '1': warp('[', 'sortie', 'tour-aurore', 'sortie'),
  },
});
