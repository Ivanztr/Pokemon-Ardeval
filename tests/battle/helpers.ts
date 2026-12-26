/** Outils communs aux tests de combat. */
import { BattleEngine } from '../../src/core/battle/engine';
import type { BattleEvent } from '../../src/core/battle/events';
import { trainerBattle, trainerRules, wildBattle } from '../../src/core/battle/setup';
import type { AiLevel, BattleRules, TrainerInfo } from '../../src/core/battle/types';
import { createCreature, type CreatureInstance } from '../../src/core/creature/instance';
import { Rng } from '../../src/core/rng';
import type { StatBlock, Weather } from '../../src/data/schema';

export const IV31: StatBlock = { hp: 31, atk: 31, def: 31, spa: 31, spd: 31, spe: 31 };
export const IV0: StatBlock = { hp: 0, atk: 0, def: 0, spa: 0, spd: 0, spe: 0 };
export const NEUTRAL = 'balanced';

/**
 * Générateur réglable : sans réglage, aucun critique, toutes les attaques touchent,
 * aléatoire maximal (1,00), aucun effet à pourcentage, premier élément des tirages.
 */
export class ScriptedRng extends Rng {
  nextValue = 0.5;
  chanceResult = false;
  intFn: (min: number, max: number) => number = (min, max) => (min === 1 && max === 100 ? 1 : max);

  constructor() {
    super(1);
  }

  override next(): number {
    return this.nextValue;
  }

  override int(min: number, max: number): number {
    return this.intFn(min, max);
  }

  override chance(_percent: number): boolean {
    return this.chanceResult;
  }

  override pick<T>(list: readonly T[]): T {
    if (list.length === 0) throw new Error('Liste vide.');
    return list[0] as T;
  }
}

let nextUid = 1;

export interface MonOptions {
  moves?: string[];
  ivs?: StatBlock;
  heldItem?: string | null;
  friendship?: number;
  nature?: string;
  uid?: number;
}

export function mon(species: number, level: number, options: MonOptions = {}): CreatureInstance {
  return createCreature({
    species,
    level,
    uid: options.uid ?? nextUid++,
    rng: new Rng(7),
    nature: options.nature ?? NEUTRAL,
    ivs: options.ivs ?? IV31,
    moves: options.moves,
    heldItem: options.heldItem ?? null,
    friendship: options.friendship,
  });
}

export interface BattleSetup {
  party: CreatureInstance[];
  foes: CreatureInstance[];
  trainer?: Partial<TrainerInfo> | null;
  zoneWeather?: Weather | null;
  bag?: Record<string, number>;
  rng?: Rng;
  rules?: Partial<BattleRules>;
}

export function trainer(ai: AiLevel = 'trainer', extra: Partial<TrainerInfo> = {}): Partial<TrainerInfo> {
  return { ai, ...extra };
}

export function battle(setup: BattleSetup): { engine: BattleEngine; rng: Rng; bag: Record<string, number> } {
  const rng = setup.rng ?? new ScriptedRng();
  const bag = setup.bag ?? {};
  const player = { party: setup.party, bag };
  let request;
  if (setup.trainer) {
    const info: TrainerInfo = {
      title: 'Dresseur',
      name: 'Test',
      payout: 20,
      ai: 'trainer',
      items: [],
      hasBracelet: false,
      hasAmplifier: false,
      ...setup.trainer,
    };
    request = trainerBattle(player, info, setup.foes, { ...trainerRules(setup.zoneWeather ?? null), ...setup.rules });
  } else {
    const foe = setup.foes[0];
    if (!foe) throw new Error('Adversaire manquant.');
    request = wildBattle(player, foe, setup.zoneWeather ?? null);
    request.rules = { ...request.rules, ...setup.rules };
  }
  const engine = new BattleEngine(request, rng);
  engine.start();
  return { engine, rng, bag };
}

export function messages(events: BattleEvent[]): string[] {
  return events.flatMap((e) => (e.kind === 'message' ? [e.text] : []));
}

/** Joue un tour avec l'attaque d'index donné (0 par défaut) et retourne les messages. */
export function turn(engine: BattleEngine, index = 0, awaken = false): string[] {
  return messages(engine.submitAction({ kind: 'move', index, awaken }));
}
