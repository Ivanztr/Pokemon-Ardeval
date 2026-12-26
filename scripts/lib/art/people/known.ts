/** Apparences connues au moment de la construction (avant l'écriture de src/data/people.json). */
import { PROPS } from '../../../../data-src/people';
import { isLookIn } from '../../../../src/systems/looks';
import { PEOPLE_IDS } from './sheet';

export const isKnownLook = (look: string): boolean => isLookIn(look, PEOPLE_IDS, PROPS);
