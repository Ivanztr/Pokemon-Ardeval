/**
 * Décors et effets : un fond de combat par biome, un effet pour chaque type et chaque catégorie, une
 * planche conforme à son catalogue, des ambiances et des effets au sol pris dans la palette commune.
 */
import { describe, expect, it, vi } from 'vitest';

// Les effets importent Phaser, qui a besoin d'un navigateur : ici, seuls leurs dessins comptent.
vi.mock('phaser', () => {
  const stub: unknown = new Proxy(class {}, {
    get: (target, key) => (key === 'prototype' ? target.prototype : stub),
  });
  return { default: stub };
});

import { PALETTE_COLORS } from '../data-src/palette';
import { flattenBackdrop, paintBackdrop } from '../scripts/lib/art/battle/backdrops';
import { paintFxSheet } from '../scripts/lib/art/battle/fx-sheet';
import { BattleEngine } from '../src/core/battle/engine';
import { memberSpecs, trainerBattle, trainerInfo, trainerRules, trainerTeam } from '../src/core/battle/setup';
import { Rng } from '../src/core/rng';
import { BIOMES, MOVES, TRAINERS, TYPES } from '../src/data';
import { AMBIENCES, BIOME_AMBIENCE, ambienceOf, blizzard, fogBanks, hail, rain, sand, sunMotes } from '../src/ui/ambience/kinds';
import { ParticleField, type Paint } from '../src/ui/ambience/particles';
import { drawSunRays } from '../src/ui/ambience/weather';
import { BACKDROP, BACKDROP_IMAGE_HEIGHT, planeRect, platformRect } from '../src/ui/battle/backdrop-layout';
import { FX_NAMES, FX_SHEET, FX_SPRITES, fxCell, type FxName } from '../src/ui/battle/fx/catalogue';
import type { FxPaint } from '../src/ui/battle/fx/paint';
import { impactFx, statusFx } from '../src/ui/battle/fx/pick';
import { TYPE_TONES, drawBurst, drawCast, drawHeal, drawStat, drawStatus } from '../src/ui/battle/fx/reactions';
import { drawThrown } from '../src/ui/battle/fx/safari';
import { DRAIN, EXPLOSION, PLAIN_HIT, TYPE_FX, type FxScript } from '../src/ui/battle/fx/styles';

const css = (color: number): string => `#${color.toString(16).padStart(6, '0')}`;
const palette = new Set(PALETTE_COLORS.map((c) => c.toLowerCase()));

/** Faux pinceau : il compte les dessins et retient les couleurs et les fautes. */
class Probe implements FxPaint {
  readonly colors = new Set<string>();
  readonly faults = new Set<string>();
  drawn = 0;

  private check(what: string, color: number | undefined, numbers: readonly number[]): void {
    this.drawn += 1;
    if (color !== undefined) this.colors.add(css(color));
    if (numbers.some((n) => !Number.isFinite(n))) this.faults.add(`${what} : nombre invalide`);
  }

  rect(x: number, y: number, w: number, h: number, color: number, alpha = 1): void {
    this.check('rect', color, [x, y, w, h, alpha]);
  }

  sprite(name: FxName, frame: number, x: number, y: number, o: { tint?: number; alpha?: number; turn?: number } = {}): void {
    this.check(name, o.tint, [frame, x, y, o.alpha ?? 1, o.turn ?? 0]);
    const grey = 'tint' in FX_SPRITES[name];
    if (grey && o.tint === undefined) this.faults.add(`${name} : dessin gris sans couleur`);
    if (!Number.isInteger(o.turn ?? 0)) this.faults.add(`${name} : tourné hors de la grille des pixels`);
  }

  back(color: number, alpha: number): void {
    this.check('voile', color, [alpha]);
  }

  front(color: number, alpha: number): void {
    this.check('voile', color, [alpha]);
  }

  get strangers(): string[] {
    return [...this.colors].filter((c) => !palette.has(c));
  }
}

const SIDES = [
  { from: { x: 62, y: 88 }, to: { x: 180, y: 42 }, dir: 1 },
  { from: { x: 180, y: 42 }, to: { x: 62, y: 88 }, dir: -1 },
] as const;

function run(script: FxScript): Probe {
  const probe = new Probe();
  for (const side of SIDES) for (let i = 0; i <= 40; i++) script.draw(probe, i / 40, side);
  return probe;
}

describe('fonds de combat', () => {
  it('en peint un, complet, pour chaque biome', () => {
    for (const { id } of BIOMES) {
      const image = paintBackdrop(id);
      expect([image.width, image.height], id).toEqual([BACKDROP.width, BACKDROP_IMAGE_HEIGHT]);
      for (const water of [false, true]) {
        const flat = flattenBackdrop(image, water);
        let holes = 0;
        for (let y = 0; y < BACKDROP.height; y++) for (let x = 0; x < flat.width; x++) if ((flat.get(x, y) & 0xff) !== 0xff) holes++;
        expect(holes, `${id}, eau : ${water}`).toBe(0);
      }
    }
  });

  it('range plans et socles sans qu’ils se chevauchent', () => {
    const rects = [...BACKDROP.planes.map(planeRect), ...(['player', 'foe'] as const).flatMap((s) => [platformRect(s, false), platformRect(s, true)])];
    rects.forEach((a, i) => {
      expect(a.x + a.w).toBeLessThanOrEqual(BACKDROP.width);
      expect(a.y + a.h).toBeLessThanOrEqual(BACKDROP_IMAGE_HEIGHT);
      for (const b of rects.slice(i + 1)) expect(a.x < b.x + b.w && b.x < a.x + a.w && a.y < b.y + b.h && b.y < a.y + a.h).toBe(false);
    });
  });
});

describe('effets d’attaque', () => {
  it('peint la planche prévue par le catalogue', () => {
    const sheet = paintFxSheet();
    expect([sheet.width, sheet.height]).toEqual([FX_SHEET.width, FX_SHEET.height]);
    for (const name of FX_NAMES) {
      for (let f = 0; f < FX_SPRITES[name].frames; f++) {
        const { x, y, w, h } = fxCell(name, f);
        let count = 0;
        for (let j = 0; j < h; j++) for (let i = 0; i < w; i++) if ((sheet.get(x + i, y + j) & 0xff) > 0) count++;
        expect(count, `${name} ${f}`).toBeGreaterThan(3);
      }
    }
  });

  it('a un effet propre à chaque type, physique, spécial et de statut', () => {
    const seen = new Set<FxScript['draw']>();
    for (const type of TYPES) {
      for (const category of ['physical', 'special', 'status'] as const) {
        const script = TYPE_FX[type.id][category];
        const probe = run(script);
        const label = `${type.id} ${category}`;
        expect(probe.drawn, label).toBeGreaterThan(40);
        expect([...probe.faults], label).toEqual([]);
        expect(probe.strangers, label).toEqual([]);
        expect(script.ms, label).toBeGreaterThan(200);
        expect(script.ms, label).toBeLessThan(1500);
        expect(script.hit, label).toBeGreaterThan(0);
        expect(script.hit, label).toBeLessThanOrEqual(1);
        seen.add(script.draw);
      }
    }
    expect(seen.size).toBe(TYPES.length * 3);
  });

  it('sait jouer les 165 attaques', () => {
    for (const move of MOVES) {
      const probe = run(move.category === 'status' ? statusFx(move.id) : impactFx(move.id, move.type));
      expect(probe.drawn, move.id).toBeGreaterThan(40);
      expect([...probe.faults, ...probe.strangers], move.id).toEqual([]);
    }
    for (const script of [PLAIN_HIT, EXPLOSION, DRAIN]) expect([...run(script).faults, ...run(script).strangers]).toEqual([]);
  });

  it('garde les réactions dans la palette', () => {
    const probe = new Probe();
    const at = SIDES[0].to;
    for (let i = 0; i <= 40; i++) {
      const t = i / 40;
      for (const type of TYPES) drawCast(probe, t, at, type.id);
      for (const status of ['brn', 'par', 'frz', 'slp', 'psn', 'tox', null] as const) drawStatus(probe, t, at, status);
      for (const up of [true, false]) drawStat(probe, t, at, up);
      drawHeal(probe, t, at);
      for (const [light] of Object.values(TYPE_TONES)) drawBurst(probe, t, at, light);
      for (const kind of ['bait', 'rock'] as const) drawThrown(probe, t, kind, SIDES[0].from, at);
    }
    expect([...probe.faults]).toEqual([]);
    expect(probe.strangers).toEqual([]);
  });

  it('indique à l’écran l’attaque lancée et celle qui touche', () => {
    const rng = new Rng(7);
    const data = TRAINERS[0]!;
    const party = trainerTeam(memberSpecs(TRAINERS.at(-1)!.team), rng);
    const engine = new BattleEngine(trainerBattle({ party, bag: {} }, trainerInfo(data), trainerTeam(memberSpecs(data.team), rng), trainerRules(null)), rng);
    const events = engine.start();
    for (let i = 0; i < 40 && engine.pending.kind !== 'over'; i++) {
      events.push(...(engine.pending.kind === 'replace' ? engine.submitReplacement(party.findIndex((c) => c.hp > 0)) : engine.submitAction({ kind: 'move', index: 0, awaken: false })));
    }
    const known = new Set(MOVES.map((m) => m.id));
    const attacks = events.flatMap((e) => (e.kind === 'anim' && e.anim === 'attack' ? [e.move] : []));
    expect(attacks.length).toBeGreaterThan(0);
    for (const id of attacks) expect(known.has(id ?? ''), String(id)).toBe(true);
  });
});

describe('ambiances et météo', () => {
  const region = { width: 240, height: 160, horizon: 51 };

  it('restent dans la palette et dessinent toujours quelque chose', () => {
    for (const [name, kind] of Object.entries({ ...AMBIENCES, rain, sand, hail, sunMotes, blizzard, fogBanks })) {
      const probe = new Probe();
      const field = new ParticleField(kind, region);
      for (let i = 0; i < 400; i++) {
        field.update(16);
        if (i % 7 === 0) field.shift(3, -2);
        field.draw(probe);
      }
      expect(probe.drawn, name).toBeGreaterThan(200);
      expect([...probe.faults, ...probe.strangers], name).toEqual([]);
      const none = new Probe();
      field.strength = 0;
      field.draw(none);
      expect(none.drawn, name).toBe(0);
    }
    const rays = new Probe();
    for (let i = 0; i < 40; i++) drawSunRays(rays as Paint, i * 250, 1, 116);
    expect(rays.strangers).toEqual([]);
  });

  it('donnent une ambiance à chaque paysage, et seulement les plus calmes à l’intérieur', () => {
    const quiet = new Set(['city', 'interior', 'lab']);
    for (const { id } of BIOMES) expect(ambienceOf(id) === null, id).toBe(quiet.has(id));
    for (const id of Object.keys(BIOME_AMBIENCE)) expect(BIOMES.some((b) => b.id === id), id).toBe(true);
    for (const id of ['snow', 'forest', 'flowers', 'desert']) expect(ambienceOf(id, true), id).toBeNull();
  });

  it('prend les couleurs des pas dans la palette', () => {
    for (const b of BIOMES) {
      expect(b.grass, b.id).toHaveLength(4);
      expect(b.dust, b.id).toHaveLength(2);
      for (const color of [...b.grass, ...b.dust, b.print]) expect(palette.has(color.toLowerCase()), `${b.id} ${color}`).toBe(true);
    }
  });
});
