/**
 * Sauvegarde dans localStorage : un seul objet JSON `{ version, savedAt, state }`.
 *
 * Chaque changement du format de GameState incrémente SAVE_VERSION et ajoute une migration
 * dans MIGRATIONS (version n → n + 1). Au chargement, les migrations manquantes sont appliquées
 * dans l'ordre, puis l'état est vérifié : une sauvegarde abîmée est refusée sans faire planter le jeu.
 */
import { hasCreature, hasMove, hasNature } from '../data';
import { MAX_MOVES } from '../core/creature/move-slot';
import { maxHp, type CreatureInstance } from '../core/creature/instance';
import { FRIENDSHIP_MAX, FRIENDSHIP_MIN } from '../core/stats/friendship';
import { LEVEL_MAX, LEVEL_MIN, isValidEvs, isValidIvs } from '../core/stats/stats';
import { VOLUME_MAX, defaultOptions, type GameState } from './game-state';
import { PARTY_MAX } from './party';
import { PC_BOXES, PC_BOX_SIZE } from './pc-storage';
import { createWorldState } from './world';

export const SAVE_KEY = 'ardeval.save';
export const SAVE_VERSION = 4;

export interface SaveFile {
  version: number;
  savedAt: string;
  state: GameState;
}

/** Ce dont la sauvegarde a besoin : localStorage, ou un faux stockage dans les tests. */
export interface StorageLike {
  getItem(key: string): string | null;
  setItem(key: string, value: string): void;
  removeItem(key: string): void;
}

/** Migration d'un état brut de la version n vers n + 1. */
export type Migration = (state: Record<string, unknown>) => Record<string, unknown>;

/**
 * Migrations du format de sauvegarde. Clé = version de départ.
 * 1 → 2 (phase 6) : ajout de `world` (mode de déplacement, Centre de Soins, Envol, pension, Safari).
 * 2 → 3 (phase 7) : les légendaires et la Caverne Interdite attendent le drapeau « postgame » (posé
 *   après le générique) au lieu de la victoire contre Valérian : une partie qui l'a déjà battu le reçoit.
 * 3 → 4 (phase 8) : options complètes. `animations` (oui/non) devient `animationSpeed` ; volumes de la
 *   musique et des effets sonores.
 */
export const MIGRATIONS: Record<number, Migration> = {
  1: (s) => ({ ...s, world: createWorldState() }),
  2: (s) => {
    const flags = isRecord(s.flags) ? s.flags : {};
    return flags['beat:valerian'] ? { ...s, flags: { ...flags, postgame: true } } : s;
  },
  3: (s) => {
    const { animations, ...old } = isRecord(s.options) ? s.options : {};
    return { ...s, options: { ...defaultOptions(), ...old, animationSpeed: animations === false ? 'off' : 'normal' } };
  },
};

export type LoadResult = { ok: true; save: SaveFile; migratedFrom: number | null } | { ok: false; error: string };

export function serializeSave(state: GameState, now: Date = new Date()): string {
  const file: SaveFile = { version: SAVE_VERSION, savedAt: now.toISOString(), state };
  return JSON.stringify(file);
}

export function writeSave(storage: StorageLike, state: GameState, now: Date = new Date()): void {
  storage.setItem(SAVE_KEY, serializeSave(state, now));
}

export function hasSave(storage: StorageLike): boolean {
  return storage.getItem(SAVE_KEY) !== null;
}

export function deleteSave(storage: StorageLike): void {
  storage.removeItem(SAVE_KEY);
}

export function readSave(storage: StorageLike): LoadResult {
  const raw = storage.getItem(SAVE_KEY);
  if (raw === null) return { ok: false, error: 'Aucune sauvegarde.' };
  return parseSave(raw);
}

const isRecord = (v: unknown): v is Record<string, unknown> => typeof v === 'object' && v !== null && !Array.isArray(v);

export function parseSave(raw: string, migrations: Record<number, Migration> = MIGRATIONS, currentVersion = SAVE_VERSION): LoadResult {
  let parsed: unknown;
  try {
    parsed = JSON.parse(raw);
  } catch {
    return { ok: false, error: 'La sauvegarde est illisible (JSON invalide).' };
  }
  if (!isRecord(parsed) || typeof parsed.version !== 'number' || !isRecord(parsed.state)) {
    return { ok: false, error: "La sauvegarde n'a pas le bon format." };
  }
  const version = parsed.version;
  if (!Number.isInteger(version) || version < 1) return { ok: false, error: 'Version de sauvegarde invalide.' };
  if (version > currentVersion) {
    return { ok: false, error: `Sauvegarde créée par une version plus récente du jeu (format ${version}).` };
  }
  let state: Record<string, unknown> = parsed.state;
  for (let v = version; v < currentVersion; v++) {
    const migrate = migrations[v];
    if (!migrate) return { ok: false, error: `Migration manquante du format ${v} vers ${v + 1}.` };
    state = migrate(state);
  }
  const errors = validateState(state);
  if (errors.length > 0) return { ok: false, error: `Sauvegarde abîmée : ${errors[0]}` };
  return {
    ok: true,
    save: {
      version: currentVersion,
      savedAt: typeof parsed.savedAt === 'string' ? parsed.savedAt : '',
      state: state as unknown as GameState,
    },
    migratedFrom: version < currentVersion ? version : null,
  };
}

const isInt = (v: unknown, min: number, max: number): boolean =>
  typeof v === 'number' && Number.isInteger(v) && v >= min && v <= max;

function validateCreature(c: unknown, where: string): string[] {
  if (!isRecord(c)) return [`${where} : créature invalide.`];
  const errors: string[] = [];
  if (!isInt(c.uid, 1, Number.MAX_SAFE_INTEGER)) errors.push(`${where} : identifiant invalide.`);
  if (typeof c.species !== 'number' || !hasCreature(c.species)) errors.push(`${where} : espèce inconnue.`);
  if (!isInt(c.level, LEVEL_MIN, LEVEL_MAX)) errors.push(`${where} : niveau invalide.`);
  if (!isInt(c.exp, 0, Number.MAX_SAFE_INTEGER)) errors.push(`${where} : XP invalide.`);
  if (typeof c.nature !== 'string' || !hasNature(c.nature)) errors.push(`${where} : nature inconnue.`);
  if (!isRecord(c.ivs) || !isValidIvs(c.ivs as never)) errors.push(`${where} : IV invalides.`);
  if (!isRecord(c.evs) || !isValidEvs(c.evs as never)) errors.push(`${where} : EV invalides.`);
  if (!isInt(c.friendship, FRIENDSHIP_MIN, FRIENDSHIP_MAX)) errors.push(`${where} : Amitié invalide.`);
  if (!Array.isArray(c.moves) || c.moves.length < 1 || c.moves.length > MAX_MOVES) {
    errors.push(`${where} : attaques invalides.`);
  } else {
    for (const m of c.moves) {
      if (!isRecord(m) || typeof m.id !== 'string' || !hasMove(m.id) || !isInt(m.pp, 0, 99) || !isInt(m.ppUps, 0, 3)) {
        errors.push(`${where} : attaque invalide.`);
      }
    }
  }
  if (errors.length === 0) {
    const max = maxHp(c as unknown as CreatureInstance);
    if (!isInt(c.hp, 0, max)) errors.push(`${where} : PV invalides.`);
  }
  return errors;
}

/** Vérifie la forme d'un état chargé. Retourne la liste des problèmes (vide si tout va bien). */
export function validateState(state: unknown): string[] {
  if (!isRecord(state)) return ["L'état de jeu est absent."];
  const errors: string[] = [];
  const player = state.player;
  if (!isRecord(player) || typeof player.name !== 'string' || !isInt(player.money, 0, 9_999_999)) {
    errors.push('Joueur invalide.');
  } else if (!Array.isArray(player.badges) || !player.badges.every((b) => isInt(b, 1, 9))) {
    errors.push('Badges invalides.');
  }
  if (!Array.isArray(state.party) || state.party.length > PARTY_MAX) {
    errors.push('Équipe invalide.');
  } else {
    state.party.forEach((c, i) => errors.push(...validateCreature(c, `Équipe n° ${i + 1}`)));
  }
  const pc = state.pc;
  if (!isRecord(pc) || !Array.isArray(pc.boxes) || pc.boxes.length !== PC_BOXES) {
    errors.push('PC invalide.');
  } else {
    pc.boxes.forEach((box, b) => {
      if (!isRecord(box) || !Array.isArray(box.slots) || box.slots.length !== PC_BOX_SIZE) {
        errors.push(`Boîte ${b + 1} invalide.`);
        return;
      }
      box.slots.forEach((slot, s) => {
        if (slot !== null) errors.push(...validateCreature(slot, `Boîte ${b + 1}, place ${s + 1}`));
      });
    });
  }
  const codex = state.codex;
  if (!isRecord(codex) || !Array.isArray(codex.seen) || !Array.isArray(codex.caught)) errors.push('Codex invalide.');
  const counters = state.counters;
  if (!isRecord(counters) || !isInt(counters.nextUid, 1, Number.MAX_SAFE_INTEGER)) errors.push('Compteurs invalides.');
  if (!isRecord(state.bag) || !isRecord(state.flags)) errors.push('Sac ou drapeaux invalides.');
  errors.push(...validateOptions(state.options));
  if (!isInt(state.rngState, 0, 0xffffffff)) errors.push('État aléatoire invalide.');
  errors.push(...validateWorld(state.world, state.location));
  return errors;
}

const TEXT_SPEEDS = new Set(['slow', 'normal', 'fast']);
const ANIMATION_SPEEDS = new Set(['slow', 'normal', 'fast', 'off']);

/** Options (format 4) : vitesses et volumes. */
function validateOptions(options: unknown): string[] {
  if (!isRecord(options)) return ['Options invalides.'];
  const ok =
    TEXT_SPEEDS.has(options.textSpeed as string) &&
    ANIMATION_SPEEDS.has(options.animationSpeed as string) &&
    isInt(options.music, 0, VOLUME_MAX) &&
    isInt(options.sfx, 0, VOLUME_MAX);
  return ok ? [] : ['Options invalides.'];
}

const MODES = new Set(['walk', 'bike', 'surf']);
const isPoint = (p: unknown): boolean => isRecord(p) && typeof p.map === 'string' && isInt(p.x, 0, 999) && isInt(p.y, 0, 999);

/** Monde (format 2) : position, mode, retours, villes visitées, pension, Safari. */
function validateWorld(world: unknown, location: unknown): string[] {
  const errors: string[] = [];
  if (location !== null && (!isPoint(location) || !isRecord(location) || typeof location.facing !== 'string')) {
    errors.push('Position invalide.');
  }
  if (!isRecord(world)) return ['Monde invalide.'];
  if (!MODES.has(world.mode as string)) errors.push('Mode de déplacement invalide.');
  if (world.returnTo !== null && !isPoint(world.returnTo)) errors.push('Retour d’intérieur invalide.');
  if (world.lastHeal !== null && !isPoint(world.lastHeal)) errors.push('Dernier Centre de Soins invalide.');
  if (!Array.isArray(world.visited) || !world.visited.every((v) => typeof v === 'string')) errors.push('Villes visitées invalides.');
  const pension = world.pension;
  if (!isRecord(pension) || !isInt(pension.steps, 0, Number.MAX_SAFE_INTEGER)) {
    errors.push('Pension invalide.');
  } else if (pension.creature !== null) {
    errors.push(...validateCreature(pension.creature, 'Pension'));
  }
  const safari = world.safari;
  if (safari !== null && (!isRecord(safari) || !isInt(safari.balls, 0, 99) || !isInt(safari.steps, 0, 9999))) {
    errors.push('Réserve Safari invalide.');
  }
  return errors;
}

/** Stockage du navigateur, ou null s'il est indisponible (navigation privée stricte, etc.). */
export function browserStorage(): StorageLike | null {
  try {
    const storage = globalThis.localStorage;
    const probe = '__ardeval_probe__';
    storage.setItem(probe, '1');
    storage.removeItem(probe);
    return storage;
  } catch {
    return null;
  }
}
