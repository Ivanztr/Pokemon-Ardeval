import { readFileSync, readdirSync } from 'node:fs';
import { describe, expect, it } from 'vitest';
import { cleanName, NAME_MAX } from '../src/core/player-name';
import { parseTiledMap, type WorldMapData } from '../src/core/world/map-model';
import {
  eventCondition,
  eventFlag,
  fillText,
  parsePath,
  rivalStarter,
  rivalTrainerId,
  walkSteps,
  type StoryData,
  type StoryStep,
} from '../src/core/world/story';
import type { TiledMap } from '../src/core/world/tiled';
import { loadStory, validateStory } from '../scripts/lib/story/validate-story';

describe('Histoire : outils', () => {
  it('les chemins de marche se lisent lettre par lettre', () => {
    expect(parsePath('u3 l2')).toEqual(['up', 'up', 'up', 'left', 'left']);
    expect(parsePath('d1 r')).toEqual(['down', 'right']);
    expect(() => parsePath('x2')).toThrow();
    expect(() => parsePath('')).toThrow();
    expect(() => parsePath('u0')).toThrow();
  });

  it('Léo prend le starter qui a l’avantage (bible)', () => {
    expect(rivalStarter(1)).toBe(4);
    expect(rivalStarter(4)).toBe(7);
    expect(rivalStarter(7)).toBe(1);
    expect(rivalTrainerId('leo-3', 1)).toBe('leo-3-s4');
  });

  it('une scène non répétable n’est jouée qu’une fois', () => {
    expect(eventFlag('a1-rival')).toBe('ev:a1-rival');
    expect(eventCondition({ id: 'a1-rival', on: 'auto', if: 'flag:starter', steps: [] })).toBe('flag:starter & !flag:ev:a1-rival');
    expect(eventCondition({ id: 'helene', on: 'talk', repeat: true, steps: [] })).toBe('');
  });

  it('les trous des répliques sont remplis', () => {
    const ctx = { player: 'Ivan', starter: 'Bulbizarre', partner: 'Rocky', rivalStarter: 'Flambelier', badges: 3 };
    expect(fillText('{player} et {partner} ({starter}) : {badges} badges. Léo a {rivalStarter}.', ctx)).toBe(
      'Ivan et Rocky (Bulbizarre) : 3 badges. Léo a Flambelier.',
    );
  });

  it('le nom du joueur est nettoyé et limité', () => {
    expect(cleanName('  Ivan  ', 'Ash')).toBe('Ivan');
    expect(cleanName('   ', 'Ash')).toBe('Ash');
    expect(cleanName('Maximilien', 'Ash')).toHaveLength(NAME_MAX);
    expect(cleanName('Jean   Luc', 'Ash')).toBe('Jean Luc');
  });

  it('walkSteps visite aussi les sous-blocs', () => {
    const steps: StoryStep[] = [{ if: 'badge:1', then: [{ flag: 'x' }], else: [{ flag: 'y' }] }, { choose: 'Oui ?', yes: [{ flag: 'z' }] }];
    const seen: string[] = [];
    walkSteps(steps, (s) => {
      if ('flag' in s) seen.push(s.flag);
    });
    expect(seen).toEqual(['x', 'y', 'z']);
  });
});

describe('Histoire : données', () => {
  const maps = new Map<string, WorldMapData>();
  for (const file of readdirSync('public/maps').filter((f) => f.endsWith('.json'))) {
    const id = file.replace(/\.json$/, '');
    maps.set(id, parseTiledMap(id, JSON.parse(readFileSync(`public/maps/${file}`, 'utf8')) as TiledMap));
  }
  const trainerIds = new Set((JSON.parse(readFileSync('src/data/trainers.json', 'utf8')) as Array<{ id: string }>).map((t) => t.id));
  const itemIds = new Set((JSON.parse(readFileSync('src/data/items.json', 'utf8')) as Array<{ id: string }>).map((i) => i.id));
  const errors: string[] = [];
  const story = loadStory(errors);

  it('les scènes des actes 1 à 4 et du post-game sont valides', () => {
    expect(errors).toEqual([]);
    expect(validateStory({ story, maps, trainerIds, itemIds }).errors).toEqual([]);
  });

  it('les grands moments de la bible sont là, dans l’ordre des actes', () => {
    const ids = story.events.map((e) => e.id);
    for (const id of ['a1-intro', 'a1-rival', 'a1-port-azur', 'a2-voltaria-show', 'a2-kael', 'a3-helene', 'a3-tower', 'a4-pantheon', 'a4-sanctuaire', 'epilogue', 'pg-kael']) {
      expect(ids).toContain(id);
    }
    expect(ids.indexOf('a2-kael')).toBeGreaterThan(ids.indexOf('a1-port-azur'));
    expect(ids.indexOf('a4-pantheon')).toBeGreaterThan(ids.indexOf('a3-tower'));
  });

  it('les combats d’une scène laissent souffler : jamais plus de deux d’affilée sans soin', () => {
    for (const e of story.events) {
      let row = 0;
      walkSteps(e.steps, (s) => {
        if ('heal' in s) row = 0;
        if ('battle' in s) row += 1;
        expect(row, e.id).toBeLessThanOrEqual(2);
      });
    }
  });

  it('une scène qui suit un Champion soigne l’équipe avant de la faire combattre', () => {
    for (const e of story.events) {
      if (e.on !== 'auto' || !/badge:|beat:/.test(e.if ?? '')) continue;
      let healed = false;
      walkSteps(e.steps, (s) => {
        if ('heal' in s) healed = true;
        if ('battle' in s) expect(healed, e.id).toBe(true);
      });
    }
  });

  it('chaque combat contre Léo existe pour les trois starters', () => {
    for (let n = 1; n <= 7; n++) for (const s of [1, 4, 7]) expect(trainerIds.has(rivalTrainerId(`leo-${n}`, s))).toBe(true);
  });

  it('le validateur repère une scène cassée', () => {
    const broken: StoryData = {
      characters: story.characters,
      events: [
        {
          id: 'cassee',
          on: 'enter',
          map: 'clairpre',
          steps: [{ say: 'inconnu', text: 'Bonjour {joueur}' }, { walk: 'fantome', path: 'u2' }, { battle: 'personne' }, { give: 'rien' }],
        },
      ],
    };
    const found = validateStory({ story: broken, maps, trainerIds, itemIds }).errors.join('\n');
    expect(found).toContain('personnage inconnu');
    expect(found).toContain('trou inconnu');
    expect(found).toContain('acteur inconnu');
    expect(found).toContain('dresseur inconnu');
    expect(found).toContain('objet inconnu');
  });
});
