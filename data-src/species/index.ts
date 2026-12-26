/** Rassemble les familles des 151 créatures. Le numéro n reprend le rôle du numéro n du tableur. */
import type { FamilySrc } from './define';
import { FAMILIES_1 } from './families-1';
import { FAMILIES_2 } from './families-2';
import { FAMILIES_3 } from './families-3';
import { FAMILIES_4 } from './families-4';
import { FAMILIES_5 } from './families-5';

export const FAMILIES_SRC: readonly FamilySrc[] = [
  ...FAMILIES_1,
  ...FAMILIES_2,
  ...FAMILIES_3,
  ...FAMILIES_4,
  ...FAMILIES_5,
];
