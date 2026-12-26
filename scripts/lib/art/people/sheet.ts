/** Planche des personnages : une ligne par personnage, 4 directions × 3 images. */
import { PEOPLE } from '../../../../data-src/people';
import { Canvas } from '../canvas';
import { DIRECTIONS, FRAME, STEPS, paintGhost, paintPerson } from './compose';

/** Ordre des lignes : les personnages, puis le spectre. */
export const PEOPLE_IDS: readonly string[] = [...Object.keys(PEOPLE), 'ghost'];

export function paintPeopleSheet(): Canvas {
  const sheet = new Canvas(FRAME * DIRECTIONS.length * STEPS, FRAME * PEOPLE_IDS.length);
  PEOPLE_IDS.forEach((id, row) => {
    DIRECTIONS.forEach((dir, d) => {
      for (let step = 0; step < STEPS; step++) {
        const image = id === 'ghost' ? paintGhost(dir, step) : paintPerson(PEOPLE[id]!, dir, step);
        sheet.blit(image, (d * STEPS + step) * FRAME, row * FRAME);
      }
    });
  });
  return sheet;
}
