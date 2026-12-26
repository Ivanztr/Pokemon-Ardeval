/**
 * Scènes d'histoire (phase 7) : lecture de data-src/dialogues/*.json et vérifications.
 * La génération s'arrête si une scène cite un personnage, une carte, un objet de carte, un dresseur,
 * un objet ou une scène qui n'existe pas, si un chemin est mal écrit, ou si une condition
 * « flag:ev:X » parle d'une scène inconnue.
 */
import { readFileSync } from 'node:fs';
import { dirname, resolve } from 'node:path';
import { fileURLToPath } from 'node:url';
import { parseCondition, checkCondition } from '../../../src/core/world/conditions';
import { BADGE_COUNT } from '../../../src/core/world/badges';
import { inBounds, type WorldMapData } from '../../../src/core/world/map-model';
import {
  STARTERS,
  TEXT_SLOTS,
  parsePath,
  rivalTrainerId,
  walkSteps,
  type StoryData,
  type StoryEvent,
  type StoryStep,
} from '../../../src/core/world/story';
import { isKnownLook } from '../art/people/known';

/** Fichiers de scènes, dans l'ordre de l'histoire. */
export const STORY_FILES = ['act1', 'act2', 'act3', 'act4', 'postgame'] as const;
const DIALOGUES_DIR = resolve(dirname(fileURLToPath(import.meta.url)), '../../../data-src/dialogues');

const ON = new Set(['enter', 'auto', 'zone', 'talk', 'call']);
const CINEMATICS = new Set(['nameEntry', 'badgesRise', 'prismWave', 'starterAwaken', 'dawn', 'credits', 'sunrise', 'portraitUnveiled']);
const DIRS = new Set(['up', 'down', 'left', 'right']);

function readJson(name: string): unknown {
  return JSON.parse(readFileSync(resolve(DIALOGUES_DIR, `${name}.json`), 'utf8'));
}

/** Lit les personnages et toutes les scènes. */
export function loadStory(errors: string[]): StoryData {
  const rawChars = readJson('characters') as Record<string, string>;
  const characters: Record<string, string> = {};
  for (const [k, v] of Object.entries(rawChars)) if (!k.startsWith('_')) characters[k] = v;
  const events: StoryEvent[] = [];
  for (const file of STORY_FILES) {
    const raw = readJson(file) as { events?: StoryEvent[] };
    if (!Array.isArray(raw.events)) {
      errors.push(`dialogues/${file}.json : tableau « events » manquant`);
      continue;
    }
    for (const e of raw.events) events.push({ ...e, file });
  }
  return { characters, events };
}

export interface StoryCheckInput {
  story: StoryData;
  maps: Map<string, WorldMapData>;
  trainerIds: Set<string>;
  itemIds: Set<string>;
}

export interface StoryCheck {
  errors: string[];
  /** Dresseurs combattus pendant une scène (ils n'ont pas besoin d'être posés sur une carte). */
  trainers: Set<string>;
}

/** Les combats d'une étape « battle » (les trois variantes de Léo pour `rival`). */
export function battleTrainers(step: Extract<StoryStep, { battle: string }>): string[] {
  return step.rival ? STARTERS.map((s) => rivalTrainerId(step.battle, s)) : [step.battle];
}

export function validateStory(input: StoryCheckInput): StoryCheck {
  const { story, maps } = input;
  const errors: string[] = [];
  const trainers = new Set<string>();
  const byId = new Map<string, StoryEvent>();
  for (const e of story.events) {
    if (byId.has(e.id)) errors.push(`Scène ${e.id} définie deux fois`);
    byId.set(e.id, e);
  }

  // Où chaque scène peut se jouer : sa carte, ou celles de ses déclencheurs et PNJ.
  const contexts = new Map<string, Set<string>>();
  const addContext = (id: string, map: string) => contexts.set(id, new Set([...(contexts.get(id) ?? []), map]));
  const conditions: Array<{ where: string; cond: string }> = [];
  for (const model of maps.values()) {
    for (const o of model.objects) {
      const where = `Carte ${model.id}, ${o.id}`;
      if (o.showIf) conditions.push({ where, cond: o.showIf });
      if (o.type === 'blocker') conditions.push({ where, cond: o.unless });
      if (o.type === 'npc' && o.script && 'requires' in o.script && o.script.requires) conditions.push({ where, cond: o.script.requires });
      if (o.type === 'trigger') {
        const e = byId.get(o.event);
        if (!e) errors.push(`${where} : scène inconnue « ${o.event} »`);
        else if (e.on !== 'zone') errors.push(`${where} : la scène ${o.event} n'est pas de type « zone »`);
        addContext(o.event, model.id);
      }
      if (o.type === 'npc' && o.script?.kind === 'event') {
        const e = byId.get(o.script.event);
        if (!e) errors.push(`${where} : scène inconnue « ${o.script.event} »`);
        else if (e.on !== 'talk') errors.push(`${where} : la scène ${o.script.event} n'est pas de type « talk »`);
        addContext(o.script.event, model.id);
      }
    }
  }
  for (const e of story.events) if (e.map) addContext(e.id, e.map);
  // Les scènes appelées héritent des cartes de leurs appelants.
  for (let pass = 0; pass < 4; pass++) {
    for (const e of story.events) {
      walkSteps(e.steps, (s) => {
        if ('run' in s) for (const m of contexts.get(e.id) ?? []) addContext(s.run, m);
      });
    }
  }

  const called = new Set<string>();
  for (const e of story.events) {
    const where = `Scène ${e.id} (${e.file ?? '?'})`;
    if (!ON.has(e.on)) errors.push(`${where} : déclencheur « ${e.on} » inconnu`);
    if ((e.on === 'enter' || e.on === 'auto') && !e.map) errors.push(`${where} : carte manquante`);
    if (e.map && !maps.has(e.map)) errors.push(`${where} : carte inconnue « ${e.map} »`);
    if ((e.on === 'zone' || e.on === 'talk') && !contexts.has(e.id)) errors.push(`${where} : aucun ${e.on === 'zone' ? 'déclencheur' : 'PNJ'} ne lance cette scène`);
    if (e.if) conditions.push({ where, cond: e.if });
    if (!Array.isArray(e.steps) || e.steps.length === 0) {
      errors.push(`${where} : aucune étape`);
      continue;
    }
    // Cartes où se joue l'étape en cours : celles du contexte, puis la carte d'arrivée après un « teleport »
    // (les étapes sont parcourues dans l'ordre du script).
    let mapsHere = [...(contexts.get(e.id) ?? [])].map((m) => maps.get(m)).filter((m): m is WorldMapData => Boolean(m));
    const spawned = new Set<string>();
    walkSteps(e.steps, (s) => {
      if ('spawn' in s) spawned.add(s.spawn);
    });
    const actorOk = (name: string) =>
      name === 'player' || spawned.has(name) || (mapsHere.length > 0 && mapsHere.every((m) => m.objects.some((o) => o.id === name)));
    walkSteps(e.steps, (s) => checkStep(s));

    function checkStep(s: StoryStep): void {
      if ('say' in s) {
        if (s.say !== '' && s.say !== 'player' && !(s.say in story.characters)) errors.push(`${where} : personnage inconnu « ${s.say} »`);
        for (const line of Array.isArray(s.text) ? s.text : [s.text]) {
          if (typeof line !== 'string' || line.length === 0) errors.push(`${where} : réplique vide`);
          for (const m of line.matchAll(/\{([^}]*)\}/g)) {
            if (!(TEXT_SLOTS as readonly string[]).includes(m[1]!)) errors.push(`${where} : trou inconnu « {${m[1]}} »`);
          }
        }
      } else if ('spawn' in s) {
        if (!isKnownLook(s.look)) errors.push(`${where} : apparence inconnue « ${s.look} »`);
        for (const m of mapsHere) if (!inBounds(m, s.at[0], s.at[1])) errors.push(`${where} : ${s.spawn} hors de la carte ${m.id}`);
      } else if ('walk' in s) {
        if (!actorOk(s.walk)) errors.push(`${where} : acteur inconnu « ${s.walk} »`);
        try {
          parsePath(s.path);
        } catch (err) {
          errors.push(`${where} : ${(err as Error).message}`);
        }
      } else if ('face' in s) {
        if (!actorOk(s.face)) errors.push(`${where} : acteur inconnu « ${s.face} »`);
        if ('dir' in s && !DIRS.has(s.dir)) errors.push(`${where} : direction « ${s.dir} » inconnue`);
        if ('toward' in s && !actorOk(s.toward)) errors.push(`${where} : acteur inconnu « ${s.toward} »`);
      } else if ('despawn' in s) {
        if (!spawned.has(s.despawn)) errors.push(`${where} : « ${s.despawn} » n'a pas été créé par la scène`);
      } else if ('setLook' in s) {
        if (!actorOk(s.setLook)) errors.push(`${where} : acteur inconnu « ${s.setLook} »`);
        if (!isKnownLook(s.look)) errors.push(`${where} : apparence inconnue « ${s.look} »`);
      } else if ('emote' in s) {
        if (!actorOk(s.emote)) errors.push(`${where} : acteur inconnu « ${s.emote} »`);
      } else if ('battle' in s) {
        for (const id of battleTrainers(s)) {
          if (!input.trainerIds.has(id)) errors.push(`${where} : dresseur inconnu « ${id} »`);
          trainers.add(id);
        }
      } else if ('give' in s) {
        if (!input.itemIds.has(s.give)) errors.push(`${where} : objet inconnu « ${s.give} »`);
      } else if ('badge' in s) {
        if (!Number.isInteger(s.badge) || s.badge < 1 || s.badge > BADGE_COUNT) errors.push(`${where} : badge ${s.badge} inconnu`);
      } else if ('teleport' in s) {
        const m = maps.get(s.teleport);
        if (!m) errors.push(`${where} : carte inconnue « ${s.teleport} »`);
        else {
          if (!inBounds(m, s.at[0], s.at[1])) errors.push(`${where} : case hors de ${s.teleport}`);
          mapsHere = [m];
        }
      } else if ('if' in s) {
        conditions.push({ where, cond: s.if });
      } else if ('cinematic' in s) {
        if (!CINEMATICS.has(s.cinematic)) errors.push(`${where} : cinématique « ${s.cinematic} » inconnue`);
      } else if ('run' in s) {
        const target = byId.get(s.run);
        if (!target) errors.push(`${where} : scène appelée inconnue « ${s.run} »`);
        else if (target.on !== 'call') errors.push(`${where} : ${s.run} n'est pas de type « call »`);
        called.add(s.run);
      }
    }
  }
  for (const e of story.events) if (e.on === 'call' && !called.has(e.id)) errors.push(`Scène ${e.id} : jamais appelée`);

  // Conditions : syntaxe, objets, et « flag:ev:X » vers des scènes existantes.
  for (const { where, cond } of conditions) {
    try {
      const terms = parseCondition(cond);
      checkCondition({ badges: [], bag: {}, flags: {}, caught: 0, partySpecies: [] }, terms);
      for (const t of terms) {
        if (t.key === 'item' && !input.itemIds.has(t.value)) errors.push(`${where} : objet inconnu dans « ${cond} »`);
        if (t.key === 'flag' && t.value.startsWith('ev:') && !byId.has(t.value.slice(3))) {
          errors.push(`${where} : scène inconnue dans la condition « ${cond} »`);
        }
      }
    } catch (err) {
      errors.push(`${where} : ${(err as Error).message}`);
    }
  }
  return { errors, trainers };
}
