/** Rassemble les 165 attaques et expose le type MoveId (union de tous les identifiants). */
import { NORMAL_MOVES } from './normal';
import { ELECTRIC_MOVES, FIRE_MOVES, GRASS_MOVES, ICE_MOVES, WATER_MOVES } from './elements-a';
import { FIGHTING_MOVES, FLYING_MOVES, GROUND_MOVES, POISON_MOVES, PSYCHIC_MOVES } from './elements-b';
import {
  BUG_MOVES,
  DARK_MOVES,
  DRAGON_MOVES,
  FAIRY_MOVES,
  GHOST_MOVES,
  ROCK_MOVES,
  STEEL_MOVES,
} from './elements-c';

export const MOVES_SRC = [
  ...NORMAL_MOVES,
  ...FIRE_MOVES,
  ...WATER_MOVES,
  ...GRASS_MOVES,
  ...ELECTRIC_MOVES,
  ...ICE_MOVES,
  ...FIGHTING_MOVES,
  ...POISON_MOVES,
  ...GROUND_MOVES,
  ...FLYING_MOVES,
  ...PSYCHIC_MOVES,
  ...BUG_MOVES,
  ...ROCK_MOVES,
  ...GHOST_MOVES,
  ...DRAGON_MOVES,
  ...DARK_MOVES,
  ...STEEL_MOVES,
  ...FAIRY_MOVES,
] as const;

export type MoveId = (typeof MOVES_SRC)[number]['id'];

/** Attaque utilisée automatiquement quand plus aucune attaque n'a de PP ; jamais apprise. */
export const STRUGGLE_ID: MoveId = 'desperate_struggle';
