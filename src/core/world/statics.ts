/**
 * Créatures fixes (Ronflex endormis, légendaires) : aucune ne se perd pour de bon.
 *
 * Capturée, elle ne revient jamais. Mise K.O. ou laissée derrière soi, elle s'éloigne, puis revient :
 *  - un légendaire, dès qu'on quitte la carte et qu'on y repasse ;
 *  - un Ronflex qui barrait une route, seulement après le générique (la route reste ouverte).
 * Sans cette règle, un seul combat raté rendrait impossibles les 151 et Mew (règle nouvelle, phase 9).
 */
import type { BattleOutcome } from '../battle/types';
import type { WorldMapData } from './map-model';

/** Valeur du drapeau d'une créature fixe partie sans avoir été capturée. */
export const STATIC_AWAY = 'away';

export type StaticFlag = true | typeof STATIC_AWAY;

/** Drapeau à poser après le combat ; null si elle reste là (défaite du joueur). */
export function staticFlagAfter(outcome: BattleOutcome): StaticFlag | null {
  if (outcome === 'lose') return null;
  return outcome === 'caught' ? true : STATIC_AWAY;
}

/** Drapeaux des créatures qui reviennent quand on entre sur cette carte. */
export function returningStatics(
  map: Pick<WorldMapData, 'id' | 'objects'>,
  flags: Readonly<Record<string, boolean | number | string>>,
  flagOf: (map: string, id: string) => string,
): string[] {
  return map.objects.flatMap((o) => {
    if (o.type !== 'static') return [];
    const flag = flagOf(map.id, o.id);
    if (flags[flag] !== STATIC_AWAY) return [];
    return o.asleep && flags.postgame !== true ? [] : [flag];
  });
}
