/**
 * Points de passage du mode debug (phase 9) : la partie telle qu'elle est au début de chaque acte.
 *
 * src/data/checkpoints.json est produit par le simulateur d'aventure (`npm run build:checkpoints`), qui
 * joue vraiment l'histoire : drapeaux, sac, badges et villes visitées sont donc toujours cohérents.
 * L'équipe n'est pas celle du simulateur : `debugTeam` en compose une au bon niveau.
 */
import { AWAKENINGS, MACHINES, getCreature } from '../../data';
import { createCreature, type CreatureInstance } from '../creature/instance';
import { knowsMove, learnMove } from '../creature/learnset';
import type { Rng } from '../rng';
import type { StarterId } from '../world/story';
import { registerCaught, registerSeen, takeUid, type GameState } from '../../state/game-state';
import { addCreature } from '../../state/party';
import { createPcStorage } from '../../state/pc-storage';
import { createWorldState, type MapPoint } from '../../state/world';

export interface CheckpointData {
  id: string;
  /** « Acte 2 — La fausse piste ». */
  label: string;
  /** Niveau de l'équipe proposée. */
  level: number;
  location: MapPoint;
  badges: number[];
  visited: string[];
  /** Drapeaux posés et objets en poche, communs aux trois starters. */
  flags: string[];
  bag: Record<string, number>;
  /** Ce qui change selon le starter (combats de Léo, Gemme offerte, petits cadeaux). */
  byStarter: Record<StarterId, { flags: string[]; bag: Record<string, number> }>;
}

/** Équipe d'essai, dans l'ordre : le starter, puis de quoi voler, nager, pousser, éclairer et couper. */
const TEAM_FINALS = [18, 62, 68, 65, 71] as const;
/** Niveau supposé d'une évolution par pierre. */
const STONE_LEVEL = 30;

/** Forme d'une lignée à ce niveau (Dracaufeu niveau 20 → Reptincel). */
export function formAtLevel(final: number, level: number): number {
  const species = getCreature(final);
  if (species.evolvesFrom === null) return final;
  const step = getCreature(species.evolvesFrom).evolutions.find((e) => e.to === final);
  const needed = step?.method === 'item' ? STONE_LEVEL : (step?.level ?? 1);
  return level >= needed ? final : formAtLevel(species.evolvesFrom, level);
}

/** Six Pokémon à ce niveau ; ils connaissent les DE qui sont dans le sac et tiennent la Gemme du starter. */
export function debugTeam(state: GameState, starter: StarterId, level: number, rng: Rng): CreatureInstance[] {
  const finals = [starter + 2, ...TEAM_FINALS];
  const team = finals.map((final, i) =>
    createCreature({
      species: formAtLevel(final, level),
      level: i === 0 ? level : Math.max(2, level - 1),
      uid: takeUid(state),
      rng,
      friendship: 180,
      ot: { name: state.player.name, id: state.player.trainerId },
      place: 'Mode debug',
    }),
  );
  for (const machine of MACHINES) {
    if (machine.kind !== 'field' || (state.bag[machine.id] ?? 0) === 0) continue;
    const able = team.filter((c) => getCreature(c.species).machines.includes(machine.id));
    if (able.length === 0 || able.some((c) => knowsMove(c, machine.move))) continue;
    // Celui qui connaît le moins de DE l'apprend, à la place de sa plus ancienne attaque ordinaire.
    const fields = new Set(MACHINES.filter((m) => m.kind === 'field').map((m) => m.move));
    const known = (c: CreatureInstance) => c.moves.filter((m) => fields.has(m.id)).length;
    const student = [...able].sort((a, b) => known(a) - known(b))[0]!;
    learnMove(student, machine.move, Math.max(0, student.moves.findIndex((m) => !fields.has(m.id))));
  }
  const gem = AWAKENINGS.find((a) => a.species === team[0]!.species && (state.bag[a.gem.itemId] ?? 0) > 0);
  if (gem) {
    team[0]!.heldItem = gem.gem.itemId;
    state.bag[gem.gem.itemId] = 0;
    delete state.bag[gem.gem.itemId];
  }
  return team;
}

/** Remplace la progression par celle du point de passage (le nom, les options et l'argent restent). */
export function applyCheckpoint(state: GameState, data: CheckpointData, starter: StarterId, rng: Rng): void {
  const own = data.byStarter[starter];
  const started = data.level > 5;
  state.flags = Object.fromEntries([...data.flags, ...own.flags].map((f) => [f, true as const]));
  if (started) state.flags.starter = starter;
  state.bag = { ...data.bag, ...own.bag };
  state.player.badges = [...data.badges];
  state.world = { ...createWorldState(), visited: [...data.visited] };
  state.location = { ...data.location, facing: 'down' };
  state.party = [];
  state.pc = createPcStorage();
  state.codex = { seen: [], caught: [] };
  if (!started) return;
  for (const c of debugTeam(state, starter, data.level, rng)) {
    addCreature(state, c);
    for (let s: number | null = getCreature(c.species).evolvesFrom; s !== null; s = getCreature(s).evolvesFrom) {
      registerSeen(state, s);
      registerCaught(state, s);
    }
  }
}
