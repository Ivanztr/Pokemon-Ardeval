/**
 * Règles d'intégrité du monde (phase 6). La génération s'arrête si l'une d'elles est violée.
 *
 * - Passages : carte et passage d'arrivée existants ; « @return » réservé aux intérieurs génériques.
 * - Accessibilité : depuis les entrées d'une carte (passages et bords), avec toutes les capacités
 *   (Déferlante, Fauchage, Bottes…), chaque passage est atteignable et chaque objet, PNJ, panneau
 *   ou dresseur a une case voisine atteignable.
 * - Rencontres : la zone existe ; ses tables ont un terrain où se déclencher ; chaque zone sert.
 * - Rencontres fixes : chaque créature fixe correspond à une ligne « Statique » de sa zone.
 * - Dresseurs : chacun est placé une fois (ou combattu dans une scène d'histoire, une revanche ou la Tour
 *   Aurore) ; objets, apparences et conditions existent.
 * - Énigmes (phase 7) : chaque drapeau « pz:<carte>:<groupe> » d'une carte vient d'un levier ou de dalles
 *   de cette carte, chaque groupe sert ; les dalles sont numérotées 1…n sur des tuiles gravées ; le
 *   solveur (puzzles.ts) atteint tout ce que la salle contient depuis ses entrées.
 */
import { checkCondition, parseCondition } from '../../../src/core/world/conditions';
import { DIRS, type Dir, type Point } from '../../../src/core/world/geometry';
import { behaviorAt, inBounds, setTile, type WorldMapData } from '../../../src/core/world/map-model';
import { slideNext, tryStep, windPush, type MoveContext, type TravelMode } from '../../../src/core/world/movement';
import { STARTERS, rivalTrainerId } from '../../../src/core/world/story';
import { TOWER_MASTER_ID } from '../../../src/core/world/rematch';
import type { EncounterZoneData, TrainerData } from '../../../src/data/schema';
import { isKnownLook } from '../art/people/known';
import { PUZZLE_FLAG_PREFIX, explorePuzzle, nextTo, puzzleGroups } from '../../../src/core/world/puzzles';
import { TILES, tileIndexOfKind } from '../../../src/core/world/tiles';
import type { CompiledMap } from './compile-map';

export interface WorldCheckInput {
  maps: Map<string, CompiledMap>;
  zones: EncounterZoneData[];
  trainers: TrainerData[];
  itemIds: Set<string>;
  moveIds: Set<string>;
  /** Dresseurs combattus dans une scène d'histoire (phase 7) : pas besoin d'être posés. */
  storyTrainers: Set<string>;
  speciesCount: number;
  start: { map: string; x: number; y: number };
  healCentre: { map: string; x: number; y: number };
  refuge: { map: string; x: number; y: number };
}

/** Objets qui occupent leur case (on leur parle depuis une case voisine). */
const BLOCKING = new Set(['npc', 'trainer', 'static', 'blocker', 'pc', 'starter', 'bed', 'sign', 'item', 'switch']);

const PLATE_TILES = new Set(['plateSun', 'plateMoon', 'plateStar', 'plateEye']);

function reachable(model: WorldMapData, entries: Point[]): Set<string> {
  // Copie sans arbustes (Fauchage) ; les rochers (Poussée) sont considérés comme déplaçables.
  const map: WorldMapData = { ...model, tiles: [...model.tiles] };
  for (let y = 0; y < map.height; y++) for (let x = 0; x < map.width; x++) if (behaviorAt(map, x, y) === 'cut') setTile(map, x, y, 'ground');
  // Tuiles conditionnelles : une case est franchissable si l'un de ses états l'est (le solveur vérifie l'ordre).
  for (const o of model.overlays) {
    const index = tileIndexOfKind(o.tile);
    if (index === undefined || TILES[index]!.behavior === 'solid') continue;
    for (const c of o.cells) if (behaviorAt(map, c.x, c.y) === 'solid') map.tiles[c.y * map.width + c.x] = index;
  }
  // Un barrage (grille, garde, fantôme…) s'efface quand sa condition est remplie : on passe à travers.
  const blocked = new Set(model.objects.filter((o) => BLOCKING.has(o.type) && o.type !== 'blocker').map((o) => `${o.x},${o.y}`));
  const seen = new Set<string>();
  const queue: Array<{ p: Point; mode: TravelMode }> = [];
  const visit = (p: Point, mode: TravelMode) => {
    const key = `${p.x},${p.y},${mode}`;
    if (seen.has(key)) return;
    seen.add(key);
    queue.push({ p, mode });
  };
  for (const e of entries) {
    const b = behaviorAt(map, e.x, e.y);
    visit(e, b === 'water' ? 'surf' : 'walk');
  }
  while (queue.length > 0) {
    const { p, mode } = queue.shift()!;
    for (const dir of DIRS) {
      for (const tryMode of mode === 'walk' ? (['walk', 'surf'] as TravelMode[]) : (['surf'] as TravelMode[])) {
        const ctx: MoveContext = { map, mode: tryMode, hasBoots: true, occupied: (x, y) => blocked.has(`${x},${y}`) };
        const out = tryStep(ctx, p, dir);
        if (out.kind === 'move') {
          let at = out.to;
          // Glissade et vent, comme en jeu.
          for (let guard = 0; guard < 64; guard++) {
            const next = slideNext({ ...ctx, mode: out.mode }, at, dir) ?? windPush({ ...ctx, mode: out.mode }, at)?.to ?? null;
            if (!next) break;
            at = next;
          }
          visit(at, out.mode);
        } else if (out.kind === 'jump') {
          visit(out.to, 'walk');
        }
      }
    }
  }
  return new Set([...seen].map((k) => k.split(',').slice(0, 2).join(',')));
}

function edgeEntries(model: WorldMapData): Point[] {
  const points: Point[] = [];
  for (const dir of Object.keys(model.connections) as Dir[]) {
    const along = dir === 'up' || dir === 'down' ? model.width : model.height;
    for (let i = 0; i < along; i++) {
      const x = dir === 'left' ? 0 : dir === 'right' ? model.width - 1 : i;
      const y = dir === 'up' ? 0 : dir === 'down' ? model.height - 1 : i;
      const b = behaviorAt(model, x, y);
      if (b !== null && b !== 'solid' && b !== 'counter') points.push({ x, y });
    }
  }
  return points;
}

export function validateWorld(input: WorldCheckInput): { errors: string[]; warnings: string[] } {
  const errors: string[] = [];
  const warnings: string[] = [];
  const zones = new Map(input.zones.map((z) => [z.id, z]));
  const trainers = new Map(input.trainers.map((t) => [t.id, t]));
  const trainerUses = new Map<string, string[]>();
  /** Dresseurs combattus en revanche (PNJ, Tournée des Champions) ou à la Tour Aurore. */
  const rematches = new Set(input.trainers.flatMap((t) => (t.rematch ? [t.rematch] : [])));
  const zoneUses = new Set<string>();

  const conditionOk = (where: string, cond: string | null | undefined) => {
    if (!cond) return;
    try {
      const terms = parseCondition(cond);
      for (const t of terms) if (t.key === 'item' && !input.itemIds.has(t.value)) errors.push(`${where} : objet inconnu dans la condition « ${cond} »`);
      checkCondition({ badges: [], bag: {}, flags: {}, caught: 0, partySpecies: [] }, terms);
    } catch (e) {
      errors.push(`${where} : ${(e as Error).message}`);
    }
  };
  const species = (where: string, n: number) => {
    if (!Number.isInteger(n) || n < 1 || n > input.speciesCount) errors.push(`${where} : espèce n° ${n} inconnue`);
  };
  const itemOk = (where: string, id: string) => {
    if (!input.itemIds.has(id)) errors.push(`${where} : objet inconnu « ${id} »`);
  };

  for (const { model } of input.maps.values()) {
    const where = (id: string) => `Carte ${model.id}, ${id}`;
    // Passages.
    for (const o of model.objects) {
      if (o.type !== 'warp') continue;
      const b = behaviorAt(model, o.x, o.y);
      if (b === 'solid' || b === 'counter') errors.push(`${where(o.id)} : passage posé sur une tuile bloquante`);
      if (o.to === '@return') {
        if (!model.generic) errors.push(`${where(o.id)} : « @return » hors d'un intérieur générique`);
        continue;
      }
      const target = input.maps.get(o.to);
      if (!target) errors.push(`${where(o.id)} : carte d'arrivée « ${o.to} » inconnue`);
      else if (!target.model.objects.some((t) => t.type === 'warp' && t.id === o.toWarp)) {
        errors.push(`${where(o.id)} : passage d'arrivée « ${o.toWarp} » absent de ${o.to}`);
      }
    }
    conditionOk(`Carte ${model.id}, calmIf`, model.calmIf);
    // Objets.
    for (const o of model.objects) {
      if ('showIf' in o) conditionOk(where(o.id), o.showIf);
      switch (o.type) {
        case 'npc':
          if (!isKnownLook(o.look)) errors.push(`${where(o.id)} : apparence inconnue « ${o.look} »`);
          if (o.script?.kind === 'gift') {
            itemOk(where(o.id), o.script.item);
            for (const m of o.script.more) itemOk(where(o.id), m.item);
            conditionOk(where(o.id), o.script.requires);
          }
          if (o.script?.kind === 'giftCreature') {
            o.script.species.forEach((s) => species(where(o.id), s));
            conditionOk(where(o.id), o.script.requires);
          }
          if (o.script?.kind === 'trade') {
            species(where(o.id), o.script.wants);
            species(where(o.id), o.script.gives);
          }
          if (o.script?.kind === 'sellCreature') species(where(o.id), o.script.species);
          if (o.script?.kind === 'questGift') {
            species(where(o.id), o.script.needsSpecies);
            itemOk(where(o.id), o.script.item);
          }
          if (o.script?.kind === 'rematch') {
            const { trainer, rival } = o.script;
            for (const id of rival ? STARTERS.map((s) => rivalTrainerId(trainer, s)) : [trainer]) {
              if (!trainers.get(id)?.period) errors.push(`${where(o.id)} : revanche sans dresseur ni période « ${id} »`);
              rematches.add(id);
            }
          }
          if (o.script?.kind === 'tower') rematches.add(TOWER_MASTER_ID);
          if (o.script?.kind === 'cableCar') {
            const { to, toWarp, pass } = o.script;
            if (pass) itemOk(where(o.id), pass);
            const target = input.maps.get(to);
            if (!target?.model.objects.some((t) => t.type === 'warp' && t.id === toWarp)) {
              errors.push(`${where(o.id)} : arrivée du téléphérique introuvable`);
            }
          }
          break;
        case 'trainer':
          if (!trainers.has(o.trainer)) errors.push(`${where(o.id)} : dresseur inconnu « ${o.trainer} »`);
          trainerUses.set(o.trainer, [...(trainerUses.get(o.trainer) ?? []), model.id]);
          if (!isKnownLook(o.look)) errors.push(`${where(o.id)} : apparence inconnue « ${o.look} »`);
          break;
        case 'item':
        case 'hidden':
          itemOk(where(o.id), o.item);
          break;
        case 'static': {
          species(where(o.id), o.species);
          const zone = model.encounters ? zones.get(model.encounters) : undefined;
          if (!zone?.statics.some((s) => s.species === o.species && s.level === o.level)) {
            errors.push(`${where(o.id)} : créature fixe n° ${o.species} niv. ${o.level} absente des lignes Statique de la zone`);
          }
          break;
        }
        case 'blocker':
          conditionOk(where(o.id), o.unless);
          if (o.look && !isKnownLook(o.look)) errors.push(`${where(o.id)} : apparence inconnue « ${o.look} »`);
          break;
        case 'starter':
          species(where(o.id), o.species);
          break;
        case 'switch':
          if (!isKnownLook(o.look) || !isKnownLook(`${o.look}_on`)) errors.push(`${where(o.id)} : apparence de levier inconnue « ${o.look} »`);
          if (o.text.length === 0) errors.push(`${where(o.id)} : levier sans texte`);
          break;
        case 'plate': {
          const kind = TILES[model.tiles[o.y * model.width + o.x] ?? -1]?.kind ?? '';
          if (!PLATE_TILES.has(kind)) errors.push(`${where(o.id)} : dalle posée sur une tuile non gravée (${kind})`);
          break;
        }
        default:
          break;
      }
    }
    // Énigmes : groupes, dalles, drapeaux d'énigme.
    const groups = puzzleGroups(model);
    for (const g of groups) {
      const orders = model.objects.filter((o) => o.type === 'plate' && o.group === g).map((o) => (o.type === 'plate' ? o.order : 0)).sort((a, b) => a - b);
      if (orders.length > 0 && orders.some((n, i) => n !== i + 1)) errors.push(`Carte ${model.id} : dalles du groupe « ${g} » mal numérotées (${orders.join(', ')})`);
      if (orders.length > 0 && model.objects.some((o) => o.type === 'switch' && o.group === g)) errors.push(`Carte ${model.id} : groupe « ${g} » à la fois levier et dalles`);
    }
    const conds: string[] = [
      ...model.overlays.map((o) => o.if),
      ...model.objects.flatMap((o) => [o.showIf ?? '', o.type === 'blocker' ? o.unless : '']),
    ].filter(Boolean);
    for (const o of model.overlays) conditionOk(`Carte ${model.id}, calque « ${o.tile} »`, o.if);
    const used = new Set<string>();
    for (const c of conds) {
      for (const t of safeTerms(c)) {
        if (t.key !== 'flag' || !t.value.startsWith(PUZZLE_FLAG_PREFIX)) continue;
        const [mapId, group] = t.value.slice(PUZZLE_FLAG_PREFIX.length).split(':');
        if (mapId !== model.id) errors.push(`Carte ${model.id} : drapeau d'énigme d'une autre carte « ${t.value} »`);
        else if (!group || !groups.has(group)) errors.push(`Carte ${model.id} : drapeau d'énigme sans levier ni dalles « ${t.value} »`);
        else used.add(group);
      }
    }
    for (const g of groups) if (!used.has(g)) errors.push(`Carte ${model.id} : le groupe d'énigme « ${g} » ne commande rien`);
    // Rencontres.
    if (model.encounters) {
      const zone = zones.get(model.encounters);
      zoneUses.add(model.encounters);
      if (!zone) {
        errors.push(`Carte ${model.id} : zone de rencontres inconnue « ${model.encounters} »`);
      } else {
        const has = (pred: (b: string | null) => boolean) => model.tiles.some((_, i) => pred(behaviorAt(model, i % model.width, Math.floor(i / model.width))));
        if (zone.tables.grass && !has((b) => b === 'tallGrass')) warnings.push(`Carte ${model.id} : zone avec Herbes mais aucune haute herbe`);
        if ((zone.tables.surf || zone.tables.old || zone.tables.good || zone.tables.super) && !has((b) => b === 'water')) {
          warnings.push(`Carte ${model.id} : zone avec Surf ou pêche mais sans eau`);
        }
        if (zone.tables.cave && model.kind !== 'dungeon') warnings.push(`Carte ${model.id} : zone « Grotte » sur une carte qui n'est pas un donjon`);
      }
    }
    // Accessibilité.
    const entries = [
      ...model.objects.filter((o) => o.type === 'warp').map((o) => ({ x: o.x, y: o.y })),
      ...edgeEntries(model),
    ];
    if (model.id === input.start.map) entries.push({ x: input.start.x, y: input.start.y });
    // Salles à énigme : c'est le solveur qui vérifie l'accessibilité (plus bas).
    if (isPuzzleRoom(model)) continue;
    const reach = reachable(model, entries);
    const near = (p: Point) => DIRS.some((d) => {
      const q = { x: p.x + (d === 'left' ? -1 : d === 'right' ? 1 : 0), y: p.y + (d === 'up' ? -1 : d === 'down' ? 1 : 0) };
      // Comptoir : on parle par-dessus.
      const behind = behaviorAt(model, q.x, q.y) === 'counter'
        ? { x: q.x + (q.x - p.x), y: q.y + (q.y - p.y) }
        : q;
      return inBounds(model, behind.x, behind.y) && reach.has(`${behind.x},${behind.y}`);
    });
    // Chaque passage doit aussi être relié aux autres : une porte qui donne sur un mur ne sert à rien.
    // (Sauf les salles à téléporteurs, qu'on ne traverse pas à pied.)
    const teleporters = model.objects.some((o) => o.type === 'warp' && o.to === model.id);
    const alone = entries.length > 1 && !teleporters ? entries.filter((e) => !entries.some((f) => (f.x !== e.x || f.y !== e.y) && reachable(model, [f]).has(`${e.x},${e.y}`))) : [];
    for (const o of model.objects) {
      if (o.type === 'warp') {
        if (!reach.has(`${o.x},${o.y}`)) errors.push(`Carte ${model.id}, ${o.id} : passage inaccessible`);
        if (alone.some((e) => e.x === o.x && e.y === o.y)) errors.push(`Carte ${model.id}, ${o.id} : passage coupé du reste de la carte`);
      } else if (o.type === 'trigger') {
        let hit = false;
        for (let dy = 0; dy < o.h; dy++) for (let dx = 0; dx < o.w; dx++) if (reach.has(`${o.x + dx},${o.y + dy}`)) hit = true;
        if (!hit) errors.push(`Carte ${model.id}, ${o.id} : déclencheur sur des cases inaccessibles`);
      } else if (o.type === 'hidden' || o.type === 'boulder' || o.type === 'plate') {
        if (!reach.has(`${o.x},${o.y}`) && !near(o)) errors.push(`Carte ${model.id}, ${o.id} : inaccessible`);
      } else if (!near(o)) {
        errors.push(`Carte ${model.id}, ${o.id} : aucune case voisine accessible`);
      }
    }
  }

  // Salles à énigme : le solveur, qui respecte l'ordre des leviers et des dalles, atteint tout.
  for (const { model } of input.maps.values()) {
    if (!isPuzzleRoom(model)) continue;
    const starts = model.objects.filter((o) => o.type === 'warp').map((o) => ({ x: o.x, y: o.y }));
    const results = starts.map((s) => explorePuzzle(model, s));
    if (results.some((r) => r.truncated)) errors.push(`Carte ${model.id} : énigme trop vaste pour le solveur`);
    const cells = new Set(results.flatMap((r) => [...r.cells]));
    const merged = { cells, flagsReached: new Set<string>(), states: 0, truncated: false };
    for (const o of model.objects) {
      if (o.type === 'warp' && !cells.has(`${o.x},${o.y}`)) errors.push(`Carte ${model.id}, ${o.id} : passage hors d'atteinte`);
      if (o.type === 'warp' || o.type === 'trigger' || o.type === 'hidden' || o.type === 'boulder') continue;
      const ok = o.type === 'plate' ? cells.has(`${o.x},${o.y}`) : nextTo(merged, model, o);
      if (!ok) errors.push(`Carte ${model.id}, ${o.id} : hors d'atteinte une fois l'énigme jouée dans l'ordre`);
    }
  }

  for (const [id, uses] of trainerUses) if (uses.length > 1) errors.push(`Dresseur ${id} placé ${uses.length} fois (${uses.join(', ')})`);
  for (const t of input.trainers) {
    if (!trainerUses.has(t.id) && !input.storyTrainers.has(t.id) && !rematches.has(t.id)) errors.push(`Dresseur ${t.id} ni placé sur une carte, ni combattu dans une scène ou une revanche`);
    if (t.rematch && !trainers.get(t.rematch)?.period) errors.push(`Dresseur ${t.id} : revanche inconnue ou sans période « ${t.rematch} »`);
    for (const r of t.requires) if (!trainers.has(r)) errors.push(`Dresseur ${t.id} : prérequis inconnu ${r}`);
    for (const m of [...t.team, ...(t.pool?.members ?? []), ...(t.pool?.last ?? [])]) {
      species(`Dresseur ${t.id}`, m.species);
      for (const id of m.moves ?? []) if (!input.moveIds.has(id)) errors.push(`Dresseur ${t.id} : attaque inconnue « ${id} »`);
      if (m.heldItem) itemOk(`Dresseur ${t.id}`, m.heldItem);
    }
    for (const i of t.items) itemOk(`Dresseur ${t.id}`, i.itemId);
    for (const r of t.reward?.items ?? []) itemOk(`Dresseur ${t.id}`, r.item);
  }
  for (const zone of input.zones) {
    if (!zoneUses.has(zone.id)) errors.push(`Zone de rencontres ${zone.id} utilisée par aucune carte`);
    for (const [method, slots] of Object.entries(zone.tables)) {
      const total = (slots ?? []).reduce((s, x) => s + x.rate, 0);
      if (total !== 100) errors.push(`Zone ${zone.id}, ${method} : taux total ${total} % (attendu 100)`);
      for (const s of slots ?? []) {
        species(`Zone ${zone.id}`, s.species);
        if (s.min > s.max || s.min < 1 || s.max > 100) errors.push(`Zone ${zone.id} : niveaux ${s.min}–${s.max} invalides`);
      }
    }
  }
  for (const [label, p] of [['Départ', input.start], ['Centre de Soins', input.healCentre], ['Refuge', input.refuge]] as const) {
    const m = input.maps.get(p.map);
    if (!m || !inBounds(m.model, p.x, p.y)) errors.push(`${label} : case ${p.map} (${p.x}, ${p.y}) introuvable`);
  }
  return { errors, warnings };
}

/** Termes d'une condition, ou aucun si elle est mal écrite (l'erreur est signalée ailleurs). */
function safeTerms(cond: string): ReturnType<typeof parseCondition> {
  try {
    return parseCondition(cond);
  } catch {
    return [];
  }
}

/** Salle à énigme : leviers, dalles, tuiles conditionnelles, ou rochers à pousser sur la glace. */
function isPuzzleRoom(model: WorldMapData): boolean {
  if (model.overlays.length > 0 || puzzleGroups(model).size > 0) return true;
  const hasIce = model.tiles.some((_, i) => behaviorAt(model, i % model.width, Math.floor(i / model.width)) === 'ice');
  return hasIce && model.objects.some((o) => o.type === 'boulder');
}
