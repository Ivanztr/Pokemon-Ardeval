import { describe, expect, it } from 'vitest';
import { PAL, PALETTE_COLORS } from '../data-src/palette';
import { PEOPLE, PROPS } from '../data-src/people';
import { BIOMES } from '../data-src/world/biomes';
import { MAPS_SRC } from '../data-src/world/index';
import { Canvas, TILE, pack } from '../scripts/lib/art/canvas';
import { paintMap } from '../scripts/lib/art/map-painter';
import { BODIES, HEADS } from '../scripts/lib/art/people/body';
import { DIRECTIONS, FRAME, paintPerson } from '../scripts/lib/art/people/compose';
import { HAIR, HATS } from '../scripts/lib/art/people/hair';
import { paintPropSheet } from '../scripts/lib/art/people/props';
import { PEOPLE_IDS } from '../scripts/lib/art/people/sheet';
import { parseMapSource } from '../scripts/lib/world/compile-map';
import { TILESET_COLUMNS, compileBiome } from '../scripts/lib/world/visuals';
import { readPng } from '../scripts/dev/read-png';
import { behaviorAt } from '../src/core/world/map-model';
import { integerScale } from '../src/config';
import people from '../src/data/people.json';
import { isKnownLook, personFrame, propFrame } from '../src/systems/looks';

const opaque = (c: Canvas) => c.data.filter((v) => (v & 0xff) === 0xff);
const allowed = new Set(PALETTE_COLORS.map(pack));

describe('palette', () => {
  it('compte 64 couleurs différentes, chaque gamme allant du sombre au clair', () => {
    expect(new Set(PALETTE_COLORS).size).toBe(64);
    const light = (c: string) => [1, 3, 5].reduce((s, i, k) => s + Number.parseInt(c.slice(i, i + 2), 16) * [0.3, 0.59, 0.11][k]!, 0);
    for (const [name, ramp] of Object.entries(PAL)) {
      // Les deux roses suivent les quatre peaux.
      const colors = name === 'skin' ? ramp.slice(0, 4) : ramp;
      colors.slice(1).forEach((c, i) => expect(light(c), `${name} ${i + 1}`).toBeGreaterThan(light(colors[i]!)));
    }
  });
});

describe('personnages de la carte', () => {
  it('utilise des gabarits de 16 pixels de large', () => {
    const rows = [
      ...Object.values(HEADS).flat(),
      ...Object.values(BODIES).flatMap((b) => [...b.front, ...b.back, ...b.side].flat()),
      ...[...Object.values(HAIR), ...Object.values(HATS)].flatMap((h) => [...h.front, ...h.back, ...h.side]),
    ];
    for (const r of rows) expect(r.length, r).toBe(16);
    for (const b of Object.values(BODIES)) for (const f of [...b.front, ...b.back, ...b.side]) expect(f).toHaveLength(8);
  });

  it('dessine chacun avec la palette commune, les pieds au sol, sans rien rogner', () => {
    for (const [id, p] of Object.entries(PEOPLE)) {
      for (const dir of DIRECTIONS) {
        for (const step of [0, 1, 2]) {
          const c = paintPerson(p, dir, step);
          const label = `${id} ${dir} ${step}`;
          expect(opaque(c).length, label).toBeGreaterThan(120);
          for (const v of opaque(c)) expect(allowed.has(v), `${label} : couleur hors palette`).toBe(true);
          const last = Math.max(...Array.from({ length: FRAME }, (_, y) => (Array.from({ length: FRAME }, (_, x) => c.get(x, y) & 0xff).includes(0xff) ? y : 0)));
          expect(last, `${label} : pieds`).toBeGreaterThanOrEqual(FRAME - 2);
        }
      }
    }
  });

  it('anime la marche et distingue les directions', () => {
    for (const [id, p] of Object.entries(PEOPLE)) {
      const seen = DIRECTIONS.map((dir) => paintPerson(p, dir, 0).data.join());
      expect(new Set(seen).size, id).toBe(4);
      if (p.mount) continue;
      for (const dir of DIRECTIONS) expect(new Set([0, 1, 2].map((s) => paintPerson(p, dir, s).data.join())).size, `${id} ${dir}`).toBe(3);
    }
  });

  it('donne à chacun une silhouette différente des autres', () => {
    const fronts = Object.entries(PEOPLE).map(([id, p]) => [id, paintPerson(p, 'down', 0)] as const);
    fronts.forEach(([a, ca], i) => {
      for (const [b, cb] of fronts.slice(i + 1)) {
        let diff = 0;
        ca.data.forEach((v, k) => (diff += v === cb.data[k] ? 0 : 1));
        expect(diff, `${a} et ${b}`).toBeGreaterThan(12);
      }
    });
  });

  it('a un sommaire à jour et une image pour chaque apparence', () => {
    expect(people).toEqual({ people: PEOPLE_IDS, props: PROPS });
    expect(personFrame('player', 'down', 0)).toBe(0);
    expect(personFrame('player', 'right', 2)).toBe(11);
    expect(personFrame('sphere', 'down', 0)).toBeNull();
    expect(propFrame('sphere')).toBe(0);
    expect(isKnownLook('creature:25')).toBe(true);
    expect(isKnownLook('inconnu')).toBe(false);
    const sheet = paintPropSheet();
    PROPS.forEach((name, i) => {
      // Les ombres sont translucides ; tout le reste est opaque.
      const alpha = name.startsWith('shadow') ? 0x55 : 0xff;
      let count = 0;
      for (let y = 0; y < FRAME; y++) for (let x = 0; x < FRAME; x++) if ((sheet.get(i * FRAME + x, y) & 0xff) === alpha) count++;
      expect(count, name).toBeGreaterThan(20);
    });
  });
});

describe('cartes dessinées', () => {
  // La carte coupe à la taille tout personnage posé sur l'eau (src/scenes/overworld/actor.ts).
  it('ne met dans l’eau que des nageurs', () => {
    const swimmers = MAPS_SRC.flatMap((source) => {
      const { model } = parseMapSource(source, []);
      return model.objects.filter((o) => (o.type === 'npc' || o.type === 'trainer') && behaviorAt(model, o.x, o.y) === 'water');
    });
    expect(swimmers).toHaveLength(6);
    for (const o of swimmers) expect('look' in o && o.look, o.id).toBe('swimmer');
  });

  it('retrouve, tuile par tuile, la carte peinte', () => {
    for (const id of ['clairpre', 'centre-de-soins']) {
      const model = parseMapSource(MAPS_SRC.find((m) => m.id === id)!, []).model;
      const theme = BIOMES[model.biome]!;
      const built = compileBiome(theme, [model]);
      const png = readPng(built.png);
      const { decor, tops } = built.maps.get(id)!;
      for (const [layer, pick] of [[decor, 'below'], [tops, 'above']] as const) {
        const painted = paintMap(model, theme, 0)[pick];
        let wrong = 0;
        layer.forEach((gid, i) => {
          const [ox, oy] = [(i % model.width) * TILE, Math.floor(i / model.width) * TILE];
          for (let y = 0; y < TILE; y++) {
            for (let x = 0; x < TILE; x++) {
              const p = ((Math.floor((gid - 1) / TILESET_COLUMNS) * TILE + y) * png.width + ((gid - 1) % TILESET_COLUMNS) * TILE + x) * 4;
              const got = gid === 0 ? 0 : ((png.data[p]! << 24) | (png.data[p + 1]! << 16) | (png.data[p + 2]! << 8) | png.data[p + 3]!) >>> 0;
              if (got !== painted.get(ox + x, oy + y)) wrong++;
            }
          }
        });
        expect(wrong, `${id} ${pick}`).toBe(0);
      }
      for (const [tile, frames] of built.animations) {
        expect(frames, `tuile ${tile}`).toHaveLength(4);
        expect(frames[0]!.tileid).toBe(tile);
        for (const f of frames) expect(f.tileid).toBeLessThan(built.count);
      }
    }
  });
});

describe('affichage net', () => {
  it('agrandit toujours un nombre entier de fois', () => {
    expect(integerScale(960, 640)).toBe(4);
    expect(integerScale(1919, 1079)).toBe(6);
    expect(integerScale(1920, 1200)).toBe(7);
    expect(integerScale(100, 100)).toBe(1);
  });
});
