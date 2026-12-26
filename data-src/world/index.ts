/**
 * Toutes les cartes d'Ardéval (phase 6), le point de départ et le Centre de Soins générique.
 * Chaque module de data-src/world/maps/ exporte ses cartes ; elles sont toutes listées ici.
 */
import type { MapSrc } from './define';
import * as brumemarais from './maps/brumemarais';
import * as celestia from './maps/celestia';
import * as cendrecime from './maps/cendrecime';
import * as clairpre from './maps/clairpre';
import * as dunesol from './maps/dunesol';
import * as fleurville from './maps/fleurville';
import * as generic from './maps/generic';
import * as givrecime from './maps/givrecime';
import * as portAzur from './maps/port-azur';
import * as roccabrune from './maps/roccabrune';
import * as story from './maps/story';
import * as sylvebois from './maps/sylvebois';
import * as tourAurore from './maps/tour-aurore';
import * as voltaria from './maps/voltaria';

const modules: Array<Record<string, MapSrc>> = [generic, clairpre, roccabrune, sylvebois, portAzur, voltaria, brumemarais, dunesol, cendrecime, givrecime, fleurville, celestia, tourAurore, story];

export const MAPS_SRC: MapSrc[] = modules.flatMap((m) => Object.values(m));

/** Nouvelle partie : dans la maison du joueur, à Clairpré. */
export const START = { map: 'maison-joueur', x: 6, y: 5 };

/** Réapparition après une défaite : devant l'infirmière du Centre de Soins générique. */
export const HEAL_CENTRE = { map: 'centre-de-soins', x: 6, y: 3 };

/** Réapparition après une défaite sur le Mont Zénith : près du lit du refuge (bible). */
export const REFUGE = { map: 'refuge-zenith', x: 2, y: 2 };
