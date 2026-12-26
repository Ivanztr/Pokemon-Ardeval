/**
 * Cartes ajoutées pour l'histoire (phase 7). Toutes nouvelles (signalées dans docs/phase-7-nouveautes.md).
 * - Étage du siège de Prismatech (Voltaria) : deux gardes, dont un avec Amplificateur (tableur :
 *   « Garde Prismatech (Siège) »), et le bureau de Fontaine (scène a2-siege).
 * - Sommet de la Tour Prismatech de Célestia : Ombres de l'assaut, un garde, et Fontaine (scène a3-tower).
 * - Poste de police de Célestia : Fontaine en cellule après son arrestation, indice sur l'appel anonyme.
 * - Panthéon, entre la salle du Maître et le Sanctuaire Originel : portrait voilé (indice sur Orion),
 *   sceau ouvert par les huit badges (scène a4-pantheon).
 */
import { EVENT, blocker, defineMap, door, either, npc, sign, trainer, warp, zone } from '../define';

export const PRISMATECH_VOLTARIA_2 = defineMap({
  id: 'prismatech-voltaria-2',
  name: 'Prismatech — direction',
  biome: 'lab',
  kind: 'interior',
  rows: [
    'ZZZZZZZZZZZZZZ',
    'ZB$__f_____$BZ',
    'Z__KKKKK_____Z',
    'Z_______g____Z',
    'ZZZZZZ__ZZZZZZ',
    'Z____________Z',
    'Z_h_________sZ',
    'Z____________Z',
    'ZZZZZZZZZZZZZZ',
  ],
  legend: {
    f: npc('fontaine', 'down', ['Je n’ai rien d’autre à vous dire.', 'Sortez de mon bureau.'], {
      tile: '_',
      id: 'fontaine',
      name: 'Fontaine',
      script: EVENT('a2-siege'),
      showIf: '!flag:act3',
    }),
    g: trainer('garde-siege', 'left', 'guard_prisma', { tile: '_', sight: 3 }),
    h: trainer('garde-siege-hugo', 'right', 'guard_prisma', { tile: '_', sight: 5 }),
    s: warp('/', 'escalier', 'prismatech-voltaria', 'etage'),
  },
});

export const TOUR_PRISMATECH_CELESTIA_2 = defineMap({
  id: 'tour-prismatech-celestia-2',
  name: 'Tour Prismatech — sommet',
  biome: 'lab',
  kind: 'interior',
  rows: [
    'ZZZZZZZZZZZZ',
    'ZB$_f____$BZ',
    'Z__KKKK____Z',
    'Z__________Z',
    'ZZZZz_ZZZZZZ',
    'Z_y______m_Z',
    'Z______c___Z',
    'Z_________sZ',
    'ZZZZZZZZZZZZ',
  ],
  legend: {
    f: npc('fontaine', 'down', ['Qui êtes-vous ?! Sortez de mon bureau !'], {
      tile: '_',
      id: 'fontaine',
      name: 'Fontaine',
      showIf: 'flag:ev:a3-celestia & !flag:fontaine:arrested',
    }),
    z: zone('a3-tower', { w: 2, tile: '_' }),
    y: trainer('ombre-tour-yanis', 'right', 'ombre', { tile: '_', sight: 4, showIf: 'flag:ev:a3-celestia' }),
    m: trainer('garde-tour-marc', 'left', 'guard_prisma', { tile: '_', sight: 3, showIf: 'flag:ev:a3-celestia' }),
    c: trainer('ombre-tour-clara', 'left', 'ombre_f', { tile: '_', sight: 4, showIf: 'flag:ev:a3-celestia' }),
    s: warp('/', 'escalier', 'tour-prismatech-celestia', 'etage'),
  },
});

export const POSTE_POLICE_CELESTIA = defineMap({
  id: 'poste-police-celestia',
  name: 'Poste de police de Célestia',
  biome: 'interior',
  kind: 'interior',
  rows: [
    'ZZZZZZZZZZ',
    'ZB$__Z_f_Z',
    'Z_p__ZKKKZ',
    'Z________Z',
    'Z________Z',
    'ZZZZ1ZZZZZ',
  ],
  legend: {
    f: npc('fontaine', 'down', ['Vous n’avez arrêté que la marionnette.', 'Ceux qui tirent les ficelles ne se salissent jamais les mains.'], {
      tile: '_',
      id: 'fontaine',
      name: 'Fontaine',
      showIf: 'flag:ev:a3-tower',
    }),
    p: npc('police', 'down', 'Rien à signaler.', { tile: '_', id: 'policier', name: 'Policier', script: EVENT('police-celestia') }),
    '1': warp('[', 'sortie', 'celestia', 'porte-police'),
  },
});

export const PANTHEON = defineMap({
  id: 'pantheon',
  name: 'Panthéon',
  biome: 'sanctuary',
  kind: 'interior',
  rows: [
    'ZZZZZZ1ZZZZZZ',
    'ZS___A2A___SZ',
    'Z___________Z',
    'Zb_________cZ',
    'Z___________Z',
    'Zd_________eZ',
    'Z___________Z',
    'ZS_________SZ',
    'Z___________Z',
    'ZZZZZZ3ZZZZZZ',
  ],
  legend: {
    '1': door('sortie-haut', 'sanctuaire-originel', 'entree'),
    '2': blocker('flag:pantheon:open', ['Une porte scellée par une lumière tremblante.', 'Huit creux en forme d’étoile y sont gravés.'], { look: null, tile: '_', id: 'sceau' }),
    '3': warp('[', 'entree', 'ligue-valerian', 'suite'),
    b: sign(['« Valérian — Maître de la Ligue d’Ardéval. »', 'Quinze ans de règne. Aucune défaite à domicile… jusqu’à aujourd’hui.'], { tile: 'N', id: 'portrait-valerian' }),
    c: either(
      sign(['Un portrait recouvert d’un voile épais.', 'Sur la plaque, le nom a été effacé. On devine seulement : « Maître de la Ligue — invaincu ».'], { tile: 'N', id: 'portrait-voile', showIf: '!flag:legend' }),
      sign(['« Orion — Maître de la Ligue d’Ardéval. »', 'Le voile a été retiré. Sur le tableau, il sourit à peine.', 'À côté de lui, on a peint quelqu’un d’autre. C’est toi.'], { tile: 'N', id: 'portrait-orion', showIf: 'flag:legend' }),
    ),
    d: sign(['« Aux huit Champions d’arène, gardiens des fragments. »', 'Huit noms sont gravés, puis huit autres, puis huit autres encore…'], { tile: 'N', id: 'plaque-champions' }),
    e: sign(['« Le lien, et non la force. »', 'Devise des fondateurs de la Ligue.'], { tile: 'N', id: 'devise' }),
  },
});
