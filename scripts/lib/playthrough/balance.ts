/**
 * Équilibrage (phase 9) : un joueur simulé fait, avec le vrai moteur de combat, tous les combats du
 * parcours calculé par simulator.ts. On mesure le niveau de son équipe et ses chances de victoire
 * à chaque combat important, sans entraînement supplémentaire.
 *
 * Le joueur simulé est moyen : il joue l'attaque la plus forte, envoie la créature la mieux placée,
 * emporte quelques potions dans les combats importants, éveille son Pokémon s'il a la Gemme, et
 * n'achète aucune DT. Il se soigne entre les combats.
 */
import { AWAKENINGS, getCreature, getItem, getMove, getTrainer, getZone } from '../../../src/data';
import type { TypeId, Weather } from '../../../src/data/schema';
import { expectedDamage, scoreMove } from '../../../src/core/battle/ai';
import { battlerMaxHp, createBattler } from '../../../src/core/battle/battler';
import { BattleEngine } from '../../../src/core/battle/engine';
import { awakenOption } from '../../../src/core/battle/awakening';
import { usableSlots } from '../../../src/core/battle/moves/execute';
import { memberSpecs, trainerBattle, trainerInfo, trainerRules, trainerTeam, wildBattle, wildCreature } from '../../../src/core/battle/setup';
import type { BattleOutcome, BattleRequest } from '../../../src/core/battle/types';
import { moveValue } from '../../../src/core/creature/best-moves';
import { evolve, findLevelEvolution } from '../../../src/core/creature/evolution';
import { createCreature, healFully, isFainted, type CreatureInstance } from '../../../src/core/creature/instance';
import { learnMove, movesLearnedAt } from '../../../src/core/creature/learnset';
import { Rng } from '../../../src/core/rng';
import { pickSlot } from '../../../src/core/world/encounters';
import type { WorldMapData } from '../../../src/core/world/map-model';
import type { JourneyStep } from './simulator';

export interface BalanceOptions {
  starter?: number;
  teamSize?: number;
  /** Essais par combat important. */
  trials?: number;
  seed?: number;
}

export interface FightReport {
  trainer: string;
  map: string;
  badges: number;
  /** Niveaux de l'équipe avant le combat, du plus haut au plus bas. */
  levels: number[];
  /** Niveau de l'as adverse. */
  ace: number;
  /** Part de victoires (0 à 1). */
  winRate: number;
  /** Tours en moyenne. */
  turns: number;
  /** Séances d'entraînement qu'il a fallu pour passer. */
  retries: number;
}

export interface BalanceReport {
  fights: FightReport[];
  money: number;
  wildBattles: number;
  team: CreatureInstance[];
}

const finalForm = (species: number): number => {
  const next = getCreature(species).evolutions[0];
  return next ? finalForm(next.to) : species;
};
const familyOf = (species: number): string => getCreature(species).family;

/** Garde les 4 meilleures attaques, en évitant deux fois le même type. */
function learnBest(creature: CreatureInstance, moveId: string): void {
  if (learnMove(creature, moveId).kind !== 'needsChoice') return;
  const all = [...creature.moves.map((m) => m.id), moveId];
  const seen = new Set<TypeId>();
  const ranked = all
    .map((id) => ({ id, value: moveValue(creature.species, id) }))
    .sort((a, b) => b.value - a.value)
    .map((m) => {
      const type = getMove(m.id).type;
      const value = seen.has(type) ? m.value * 0.4 : m.value;
      seen.add(type);
      return { ...m, value };
    })
    .sort((a, b) => a.value - b.value);
  const worst = ranked[0]!.id;
  if (worst !== moveId) learnMove(creature, moveId, creature.moves.findIndex((m) => m.id === worst));
}

/** Soins emportés dans un combat important, selon le nombre de badges. */
const KITS: Array<Record<string, number>> = [
  { potion: 3 },
  { potion: 4 },
  { super_potion: 3 },
  { super_potion: 4 },
  { super_potion: 5 },
  { hyper_potion: 3 },
  { hyper_potion: 4 },
  { hyper_potion: 5, revive: 1 },
  { max_potion: 5, revive: 3 },
];
const HEALS = ['potion', 'super_potion', 'hyper_potion', 'max_potion'];

export class BalancePlayer {
  private readonly rng: Rng;
  team: CreatureInstance[];
  money = 3000;
  /** Dépensé en soins. */
  spent = 0;
  private uid = 1;
  private wildBattles = 0;

  constructor(
    private readonly maps: ReadonlyMap<string, WorldMapData>,
    private readonly options: BalanceOptions = {},
  ) {
    this.rng = new Rng(options.seed ?? 11);
    this.team = [this.create(options.starter ?? 4, 5)];
  }

  private create(species: number, level: number): CreatureInstance {
    return createCreature({ species, level, uid: this.uid++, rng: this.rng });
  }

  run(journey: readonly JourneyStep[]): BalanceReport {
    const fights: FightReport[] = [];
    let lastWild: Extract<JourneyStep, { kind: 'wild' }> | null = null;
    for (const step of journey) {
      if (step.kind === 'wild') {
        lastWild = step;
        this.wild(step);
        continue;
      }
      const data = getTrainer(step.id);
      const ace = Math.max(...data.team.map((m) => m.level));
      const important = data.ai === 'champion' || data.ai === 'perfect' || data.title === 'Rival';
      const trials = important ? (this.options.trials ?? 20) : 0;
      this.heal();
      this.holdGems(step.gems);
      const levels = this.team.map((c) => c.level).sort((a, b) => b - a);
      let wins = 0;
      let turns = 0;
      for (let i = 0; i < trials; i++) {
        const r = this.play(this.trainerRequest(step, structuredClone(this.team), true));
        if (r.outcome === 'win') wins += 1;
        turns += r.turns;
      }
      let retries = 0;
      // Un combat perdu : quelques combats sauvages, puis on y retourne.
      while (retries < 40 && this.fightForReal(step, important) !== 'win' && !step.friendly) {
        retries += 1;
        this.heal();
        for (let i = 0; i < 5; i++) if (lastWild) this.wild(lastWild);
        this.heal();
      }
      this.money += data.payout * data.team[data.team.length - 1]!.level;
      if (important) fights.push({ trainer: step.id, map: step.map, badges: step.badges, levels, ace, winRate: wins / Math.max(1, trials), turns: turns / Math.max(1, trials), retries });
    }
    return { fights, money: this.money, wildBattles: this.wildBattles, team: this.team };
  }

  private heal(): void {
    for (const c of this.team) healFully(c);
  }

  /** Confie les Gemmes trouvées aux Pokémon qu'elles éveillent. */
  private holdGems(gems: readonly string[]): void {
    for (const c of this.team) c.heldItem = AWAKENINGS.find((a) => a.species === c.species && gems.includes(a.gem.itemId))?.gem.itemId ?? null;
  }

  /** Potion ou Rappel, si cela vaut mieux qu'attaquer. */
  private medicine(engine: BattleEngine, bag: Record<string, number>): { itemId: string; targetUid: number } | null {
    const me = engine.active('player');
    const foe = engine.active('foe');
    const max = battlerMaxHp(me);
    const danger = Math.max(0, ...foe.moves.map((m) => expectedDamage(engine, foe, me, getMove(m.id))));
    const finish = me.moves.some((m) => m.pp > 0 && expectedDamage(engine, me, foe, getMove(m.id)) >= foe.creature.hp);
    if (finish) return null;
    if (me.creature.hp <= danger && danger < max * 0.6) {
      const itemId = HEALS.find((id) => (bag[id] ?? 0) > 0);
      if (itemId) return { itemId, targetUid: me.creature.uid };
    }
    const fallen = engine.side('player').party.filter(isFainted).sort((a, b) => b.level - a.level)[0];
    if (fallen && (bag['revive'] ?? 0) > 0 && danger < me.creature.hp) return { itemId: 'revive', targetUid: fallen.uid };
    return null;
  }

  // --- Combats ----------------------------------------------------------------------------------

  private weather(map: string): Weather | null {
    return this.maps.get(map)?.weather ?? null;
  }

  private trainerRequest(step: Extract<JourneyStep, { kind: 'trainer' }>, party: CreatureInstance[], kit: boolean): BattleRequest {
    const data = getTrainer(step.id);
    const bag: Record<string, number> = { ...(kit ? KITS[Math.min(step.badges, KITS.length - 1)] : {}), ...(step.gems.length > 0 ? { prism_bracelet: 1 } : {}) };
    return trainerBattle({ party, bag }, trainerInfo(data), trainerTeam(memberSpecs(data.team), this.rng), trainerRules(this.weather(step.map)));
  }

  private fightForReal(step: Extract<JourneyStep, { kind: 'trainer' }>, kit: boolean): BattleOutcome {
    const request = this.trainerRequest(step, this.team, kit);
    const before = { ...request.bag };
    const { outcome } = this.play(request);
    for (const [id, n] of Object.entries(before)) if (id !== 'prism_bracelet') this.spent += (n - (request.bag[id] ?? 0)) * (getItem(id).price ?? 0);
    this.grow();
    return outcome;
  }

  private wild(step: Extract<JourneyStep, { kind: 'wild' }>): void {
    const slots = getZone(step.zone)?.tables[step.method];
    const pick = slots ? pickSlot(slots, this.rng) : null;
    if (!pick) return;
    this.wildBattles += 1;
    if (this.recruit(pick.species, pick.level)) return;
    // Le plus faible capable de tenir passe devant, pour garder l'équipe groupée.
    if (this.team.filter((c) => !isFainted(c)).length < 2 || this.team.some((c) => c.hp < c.level)) this.heal();
    this.team.sort((a, b) => Number(isFainted(a)) - Number(isFainted(b)) || a.level - b.level);
    const lead = this.team.findIndex((c) => !isFainted(c) && c.level >= pick.level - 3);
    if (lead > 0) this.team.unshift(...this.team.splice(lead, 1));
    this.play(wildBattle({ party: this.team, bag: {} }, wildCreature(pick.species, pick.level, this.rng), this.weather(step.map)));
    this.grow();
    if (this.team.every(isFainted)) this.heal();
  }

  /** Capture ce qui améliore l'équipe : nouvelle famille, bonnes stats une fois évolué, niveau suffisant. */
  private recruit(species: number, level: number): boolean {
    const size = this.options.teamSize ?? 6;
    if (this.team.some((c) => familyOf(c.species) === familyOf(species))) return false;
    const potential = getCreature(finalForm(species)).bst;
    const average = this.team.reduce((s, c) => s + c.level, 0) / this.team.length;
    if (this.team.length < size) {
      // Au début, un vrai joueur capture ce qu'il trouve ; ensuite il choisit.
      if (potential < (this.team.length < 3 ? 330 : 395) || level < average - 10) return false;
      this.team.push(this.create(species, level));
      return true;
    }
    const weakest = [...this.team].sort((a, b) => getCreature(finalForm(a.species)).bst - getCreature(finalForm(b.species)).bst)[0]!;
    if (potential < getCreature(finalForm(weakest.species)).bst + 40 || level < average - 4) return false;
    this.team[this.team.indexOf(weakest)] = this.create(species, level);
    return true;
  }

  /** Attaques à choisir, puis évolutions, après un combat. */
  private grow(): void {
    for (const c of this.team) {
      const species = getCreature(c.species);
      for (let l = Math.max(1, c.level - 5); l <= c.level; l++) for (const m of movesLearnedAt(species, l)) learnBest(c, m);
      for (let guard = 0; guard < 3; guard++) {
        const byLevel = findLevelEvolution(c);
        // Pierres : en vente à Voltaria, donc utilisées à partir du niveau 28.
        const byItem = getCreature(c.species).evolutions.find((e) => e.method === 'item');
        const to = byLevel?.to ?? (c.level >= 28 ? byItem?.to : undefined);
        if (to === undefined) break;
        const result = evolve(c, to);
        for (const e of result.events ?? []) if (e.kind === 'movePrompt') learnBest(c, e.move);
      }
    }
  }

  /** Valeur d'une créature face à l'adversaire sur le terrain. */
  private matchup(engine: BattleEngine, creature: CreatureInstance): number {
    const foe = engine.active('foe');
    const me = createBattler('player', creature);
    const mine = Math.max(0, ...creature.moves.map((m) => scoreMove(engine, me, foe, m.id)));
    const theirs = Math.max(0, ...foe.moves.map((m) => scoreMove(engine, foe, me, m.id)));
    return mine - theirs * 0.7;
  }

  /** Joue un combat entier avec le joueur moyen. */
  play(request: BattleRequest): { outcome: BattleOutcome; turns: number } {
    const engine = new BattleEngine(request, this.rng);
    engine.start();
    let turns = 0;
    let switched = false;
    for (;;) {
      const pending = engine.pending;
      if (pending.kind === 'over') return { outcome: pending.result.outcome, turns };
      if (pending.kind === 'replace') {
        engine.submitReplacement(this.best(engine));
        switched = true;
        continue;
      }
      if (++turns > 300) return { outcome: 'lose', turns };
      const me = engine.active('player');
      // Premier tour contre un dresseur : on envoie le mieux placé.
      if (!switched && request.trainer && turns === 1) {
        const index = this.best(engine);
        if (index !== engine.side('player').activeIndex) {
          switched = true;
          engine.submitAction({ kind: 'switch', partyIndex: index });
          continue;
        }
      }
      const foe = engine.active('foe');
      const slots = usableSlots(me);
      const index = slots.reduce((b, s) => (scoreMove(engine, me, foe, me.moves[s]!.id) > scoreMove(engine, me, foe, me.moves[b]!.id) ? s : b), slots[0] ?? 0);
      const cure = this.medicine(engine, request.bag);
      if (cure) {
        engine.submitAction({ kind: 'item', ...cure });
        continue;
      }
      engine.submitAction({ kind: 'move', index, awaken: awakenOption(engine, me).ready });
    }
  }

  private best(engine: BattleEngine): number {
    const party = engine.side('player').party;
    let best = -1;
    let score = -Infinity;
    party.forEach((c, i) => {
      if (isFainted(c)) return;
      const value = this.matchup(engine, c);
      if (value > score) {
        best = i;
        score = value;
      }
    });
    return best;
  }
}
