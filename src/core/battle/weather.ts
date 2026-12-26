/**
 * Météo : Soleil, Pluie, Tempête de Sable, Grêle.
 *
 * Soleil : Feu ×1,5, Eau ×0,5. Pluie : Eau ×1,5, Feu ×0,5.
 * Sable  : 1/16 des PV max en fin de tour, sauf Roche, Sol et Acier ; Déf Spé ×1,5 pour les Roche.
 * Grêle  : 1/16 des PV max en fin de tour, sauf Glace.
 * Durée  : 5 tours si une attaque la lance, tout le combat si c'est un talent ou la zone.
 */
import type { TypeId, Weather } from '../../data/schema';
import type { Battler } from './types';

export const WEATHER_MOVE_TURNS = 5;

export const WEATHER_NAMES: Record<Weather, string> = {
  sun: 'Soleil',
  rain: 'Pluie',
  sand: 'Tempête de Sable',
  hail: 'Grêle',
};

export const WEATHER_START: Record<Weather, string> = {
  sun: 'Le soleil brille intensément !',
  rain: 'Il commence à pleuvoir !',
  sand: 'Une tempête de sable se lève !',
  hail: 'Il commence à grêler !',
};

export const WEATHER_CONTINUE: Record<Weather, string> = {
  sun: 'Le soleil brille toujours.',
  rain: 'La pluie continue de tomber.',
  sand: 'La tempête de sable fait rage.',
  hail: 'La grêle continue de tomber.',
};

export const WEATHER_END: Record<Weather, string> = {
  sun: 'Le soleil redevient normal.',
  rain: "La pluie s'arrête.",
  sand: 'La tempête de sable se calme.',
  hail: "La grêle s'arrête.",
};

/** Message de dégâts de fin de tour. */
export const WEATHER_HURT: Partial<Record<Weather, (name: string) => string>> = {
  sand: (name) => `La tempête de sable blesse ${name} !`,
  hail: (name) => `La grêle frappe ${name} !`,
};

/** Multiplicateur de dégâts de la météo pour une attaque de ce type. */
export function weatherDamageMultiplier(weather: Weather | null, moveType: TypeId | null): number {
  if (!weather || !moveType) return 1;
  if (weather === 'sun') return moveType === 'fire' ? 1.5 : moveType === 'water' ? 0.5 : 1;
  if (weather === 'rain') return moveType === 'water' ? 1.5 : moveType === 'fire' ? 0.5 : 1;
  return 1;
}

/** Types qui ne subissent pas les dégâts de cette météo. */
export const WEATHER_IMMUNE_TYPES: Record<Weather, readonly TypeId[]> = {
  sun: [],
  rain: [],
  sand: ['rock', 'ground', 'steel'],
  hail: ['ice'],
};

/** Vrai si la météo blesse cette créature en fin de tour. */
export function takesWeatherDamage(b: Battler, weather: Weather | null): boolean {
  if (weather !== 'sand' && weather !== 'hail') return false;
  return !b.types.some((t) => WEATHER_IMMUNE_TYPES[weather].includes(t));
}

/** Défense Spéciale ×1,5 des types Roche sous la Tempête de Sable. */
export function sandSpDefBoost(b: Battler, weather: Weather | null): number {
  return weather === 'sand' && b.types.includes('rock') ? 1.5 : 1;
}

/** Précision d'une attaque selon la météo (undefined : pas de changement ; null : ne rate pas). */
export function weatherAccuracy(
  table: Partial<Record<Weather, number | null>> | null,
  weather: Weather | null,
): number | null | undefined {
  if (!table || !weather || !(weather in table)) return undefined;
  return table[weather];
}
