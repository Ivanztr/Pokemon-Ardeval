/** L'histoire s'ouvre dans le bon ordre, et l'histoire seule suffit à atteindre le générique. */
import { describe, expect, it } from 'vitest';
import { mapIds, simulate } from './helpers';

describe('Ouverture de la région', () => {
  const { opened, problems } = simulate({ trackMaps: true });
  const at = (map: string) => opened.get(map)!;

  it('ouvre toutes les cartes (l’arène de la Tour Aurore, avec la réceptionniste)', () => {
    expect(problems).toEqual([]);
    expect(mapIds.filter((id) => !opened.has(id))).toEqual(['tour-aurore-arene']);
  });

  it('garde les secrets de l’histoire pour plus tard', () => {
    // Mewtwo : jamais avant le générique (il dévoilerait l'acte 4).
    expect(at('caverne-interdite').postgame).toBe(true);
    expect(at('pics-orageux').act3).toBe(true);
    expect(at('pantheon').after).toBe('a4-pantheon');
    for (const id of ['ligue-vipera', 'ligue-valerian', 'route-victoire-1', 'route-21', 'plateau-aurore', 'sanctuaire-originel']) {
      expect(at(id).badges, id).toBe(8);
    }
  });

  it('garde le Mont Zénith fermé jusqu’à l’accord du gardien', () => {
    for (const id of ['mont-zenith-1', 'mont-zenith-2', 'mont-zenith-3', 'refuge-zenith']) expect(at(id).after, id).toBe('pg-gardien');
  });

  it('ouvre les arènes avec la région', () => {
    const badges = ['roccabrune', 'sylvebois', 'port-azur', 'voltaria', 'dunesol', 'cendrecime', 'givrecime', 'celestia'].map((c) => at(`arene-${c}`).badges);
    // Une arène ne demande jamais plus de badges que ceux des arènes précédentes.
    badges.forEach((b, i) => expect(b, `arène ${i + 1}`).toBeLessThanOrEqual(i));
  });
});

describe('Histoire seule', () => {
  it('se termine sans aucun détour (ni dresseurs facultatifs, ni objets au sol)', () => {
    const game = simulate({ optional: false, stopAtCredits: true });
    expect(game.problems).toEqual([]);
    expect(game.credits).toBe(true);
  });
});
