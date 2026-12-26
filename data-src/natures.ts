/**
 * Les 25 natures : une stat ×1,1 et une stat ×0,9, ou aucune (5 natures neutres).
 * Grille classique : chacune des 5 stats (hors PV) est augmentée par 4 natures et baissée par 4 natures.
 * Noms originaux (donnée nouvelle, à reporter dans la bible).
 */
import type { NatureData } from '../src/data/schema';

export const NATURES_SRC: NatureData[] = [
  // Attaque +
  { id: 'fiery', name: 'Fougueux', up: 'atk', down: 'def' },
  { id: 'stubborn', name: 'Têtu', up: 'atk', down: 'spe' },
  { id: 'brawler', name: 'Bagarreur', up: 'atk', down: 'spa' },
  { id: 'cheeky', name: 'Effronté', up: 'atk', down: 'spd' },
  // Défense +
  { id: 'peaceful', name: 'Paisible', up: 'def', down: 'atk' },
  { id: 'sturdy', name: 'Robuste', up: 'def', down: 'spe' },
  { id: 'vigilant', name: 'Vigilant', up: 'def', down: 'spa' },
  { id: 'carefree', name: 'Insouciant', up: 'def', down: 'spd' },
  // Vitesse +
  { id: 'agile', name: 'Agile', up: 'spe', down: 'atk' },
  { id: 'impatient', name: 'Impatient', up: 'spe', down: 'def' },
  { id: 'cheerful', name: 'Enjoué', up: 'spe', down: 'spa' },
  { id: 'scatterbrained', name: 'Étourdi', up: 'spe', down: 'spd' },
  // Attaque Spéciale +
  { id: 'studious', name: 'Studieux', up: 'spa', down: 'atk' },
  { id: 'dreamy', name: 'Rêveur', up: 'spa', down: 'def' },
  { id: 'methodical', name: 'Méthodique', up: 'spa', down: 'spe' },
  { id: 'exalted', name: 'Exalté', up: 'spa', down: 'spd' },
  // Défense Spéciale +
  { id: 'wise', name: 'Sage', up: 'spd', down: 'atk' },
  { id: 'sensitive', name: 'Sensible', up: 'spd', down: 'def' },
  { id: 'composed', name: 'Posé', up: 'spd', down: 'spe' },
  { id: 'proud', name: 'Fier', up: 'spd', down: 'spa' },
  // Neutres
  { id: 'balanced', name: 'Équilibré', up: null, down: null },
  { id: 'placid', name: 'Placide', up: null, down: null },
  { id: 'serene', name: 'Serein', up: null, down: null },
  { id: 'ordinary', name: 'Ordinaire', up: null, down: null },
  { id: 'fickle', name: 'Changeant', up: null, down: null },
];
