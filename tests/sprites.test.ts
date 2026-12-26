import { describe, expect, it } from 'vitest';
import { CREATURE_CELL, buildCreatureSprites, renderMega, renderPokemon, scale2x } from '../scripts/lib/creatures/render';
import { Canvas } from '../scripts/lib/creatures/raster';
import { MEGA_FILES, loadSources } from '../scripts/lib/creatures/sources';
import { readPng } from '../scripts/lib/world/png';
import { AWAKENINGS, CREATURES } from '../src/data';

const src = loadSources();
const VIEWS = ['face', 'dos'] as const;

describe('sprites des Pokémon', () => {
  it('a une image de face et de dos pour chaque Pokémon et chaque forme Méga', () => {
    expect(src.errors).toEqual([]);
    expect(Object.keys(MEGA_FILES).sort()).toEqual(AWAKENINGS.map((a) => a.id).sort());
    for (const view of VIEWS) {
      expect(CREATURES.filter((c) => !src.pokemon(c.id, view)).map((c) => c.id), view).toEqual([]);
      expect(AWAKENINGS.filter((a) => !src.mega(a.id, view)).map((a) => a.id), view).toEqual([]);
    }
  });

  it('donne à chaque forme Méga l’image de son espèce', () => {
    for (const a of AWAKENINGS) expect(Number.parseInt(MEGA_FILES[a.id]!, 10), a.name).toBe(a.species);
  });

  it('garde tous les pixels du fichier fourni, sans rien rogner', () => {
    for (const { id } of CREATURES) {
      for (const view of VIEWS) {
        const { data } = src.pokemon(id, view)!;
        let opaque = 0;
        for (let i = 3; i < data.length; i += 4) if (data[i]! > 127) opaque++;
        expect(renderPokemon(src, id, view)!.count(), `n° ${id} ${view}`).toBe(opaque);
      }
    }
  });

  it('pose chaque dessin au bas de sa case', () => {
    const cells = [
      ...CREATURES.flatMap((c) => VIEWS.map((view) => renderPokemon(src, c.id, view)!)),
      ...AWAKENINGS.flatMap((a) => VIEWS.map((view) => renderMega(src, a.id, view)!)),
    ];
    for (const cv of cells) {
      expect(cv.size).toBe(CREATURE_CELL);
      const b = cv.bounds()!;
      expect(b.y1).toBeGreaterThanOrEqual(CREATURE_CELL - 2);
      expect(Math.abs(b.x0 - (CREATURE_CELL - 1 - b.x1))).toBeLessThanOrEqual(1);
    }
  });

  it('agrandit deux fois sans inventer de couleur', () => {
    const cv = new Canvas(3);
    cv.set(1, 0, [255, 0, 0]);
    cv.set(0, 1, [255, 0, 0]);
    cv.set(1, 1, [0, 0, 255]);
    const big = scale2x(cv);
    expect(big.size).toBe(6);
    // Deux voisins rouges : le coin haut gauche du point bleu prend leur couleur.
    expect(big.get(2, 2)).toEqual([255, 0, 0]);
    expect(big.get(3, 2)).toEqual([0, 0, 255]);
    // Deux voisins vides : le coin opposé s'arrondit.
    expect(big.get(3, 3)).toBeNull();
    expect(big.get(5, 5)).toBeNull();
  });

  it('fissure les formes de l’Éveil Forcé, et elles seules', () => {
    const { outputs } = buildCreatureSprites([1], AWAKENINGS);
    const sheet = readPng(outputs['public/sprites/awakened.png']!);
    const cell = (index: number) => {
      const out: number[] = [];
      for (let y = 0; y < CREATURE_CELL; y++) {
        const at = ((Math.floor(index / 16) * CREATURE_CELL + y) * sheet.width + (index % 16) * CREATURE_CELL) * 4;
        out.push(...sheet.data.subarray(at, at + CREATURE_CELL * 4));
      }
      return out;
    };
    AWAKENINGS.forEach((a, i) => {
      for (const view of [0, 1]) {
        const [plain, cracked] = [cell(i * 4 + view), cell(i * 4 + view + 2)];
        const changed = plain.filter((v, k) => k % 4 === 0 && (v !== cracked[k] || plain[k + 1] !== cracked[k + 1])).length;
        expect(changed, `${a.name} : fissures`).toBeGreaterThan(20);
        // Les fissures restent dans le dessin.
        expect(plain.filter((v, k) => k % 4 === 3 && v !== cracked[k]), a.name).toEqual([]);
      }
    });
  });

  it('produit les mêmes octets à chaque build', () => {
    const args = [CREATURES.map((c) => c.id), AWAKENINGS] as const;
    const a = buildCreatureSprites(...args);
    const b = buildCreatureSprites(...args);
    expect(a.errors).toEqual([]);
    for (const key of Object.keys(a.outputs)) expect(a.outputs[key]!.equals(b.outputs[key]!)).toBe(true);
  });
});
