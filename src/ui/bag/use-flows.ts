/**
 * Enchaînements du sac hors combat, une fois l'objet choisi :
 * soin ou amélioration, Super Bonbon, objet d'évolution, DT/DE, Gemme à faire tenir.
 * Chaque enchaînement choisit la créature, vérifie l'effet, consomme l'objet s'il le faut
 * et affiche les messages. Rien n'est consommé quand l'objet n'a aucun effet.
 */
import { sfx } from '../../systems/audio/player';
import { AWAKENINGS, getCreature, getItem, getMachine, getMove } from '../../data';
import type { ItemData } from '../../data/schema';
import { findItemEvolution } from '../../core/creature/evolution';
import { displayName, type CreatureInstance } from '../../core/creature/instance';
import { learnMove } from '../../core/creature/learnset';
import { MAX_MOVES } from '../../core/creature/move-slot';
import { consumeItem } from '../../core/inventory/bag';
import { NO_EFFECT, fieldUsableOn, fieldUse, targetNote, useRareCandy } from '../../core/inventory/field-use';
import { giveHeldItem } from '../../core/inventory/held';
import { applyItemToCreature, hasEffectOn, needsMoveChoice } from '../../core/inventory/item-effects';
import { machineCompatibility } from '../../core/inventory/machines';
import type { GameState } from '../../state/game-state';
import type { BaseScene } from '../../scenes/base-scene';
import type { UiKit } from '../kit';
import { promptMoveLearning } from '../learn-move';
import { PartyPanel } from '../party-panel';
import { playProgressEvents } from '../progress';
import { chooseMoveFor } from './move-picker';

export interface UseContext {
  scene: BaseScene;
  kit: UiKit;
  state: GameState;
  /** Lance l'écran d'évolution et attend la fin (vrai si l'évolution a eu lieu). */
  evolve: (creature: CreatureInstance, to: number, cancellable: boolean) => Promise<boolean>;
}

/** Choisit une créature de l'équipe pour l'objet (null : annulé). */
async function chooseTarget(ctx: UseContext, item: ItemData, title: string, last: number): Promise<number | null> {
  const panel = new PartyPanel(ctx.scene, ctx.scene.ui, ctx.state.party, title, true, last, {
    note: (c) => targetNote(item.id, c),
    positive: (c) => fieldUsableOn(item.id, c),
  });
  const index = await panel.choose();
  panel.destroy();
  return index;
}

/** Montre l'équipe (sans curseur) pendant les messages qui suivent un soin. */
async function sayOverParty(ctx: UseContext, messages: readonly string[]): Promise<void> {
  const panel = new PartyPanel(ctx.scene, ctx.scene.ui, ctx.state.party, 'ÉQUIPE', false);
  for (const message of messages) await ctx.kit.say(message);
  panel.destroy();
}

/** Soin, PP ou amélioration sur une créature. Sans effet, on choisit une autre créature. */
export async function useOnCreatureFlow(ctx: UseContext, item: ItemData): Promise<void> {
  let last = 0;
  for (;;) {
    if ((ctx.state.bag[item.id] ?? 0) <= 0) return;
    const index = await chooseTarget(ctx, item, `${item.name} : sur quelle créature ?`, last);
    if (index === null) return;
    last = index;
    const creature = ctx.state.party[index];
    if (!creature) return;
    if (!hasEffectOn(item.id, creature)) {
      await ctx.kit.say(NO_EFFECT);
      continue;
    }
    let moveIndex: number | undefined;
    if (needsMoveChoice(item.id)) {
      const chosen = await chooseMoveFor(ctx.scene, creature, item.id, 'Quelle attaque ?');
      if (chosen === null) continue;
      moveIndex = chosen;
    }
    const result = applyItemToCreature(item.id, creature, displayName(creature), { moveIndex });
    if (!result.used) {
      await ctx.kit.say(NO_EFFECT);
      continue;
    }
    consumeItem(ctx.state.bag, item.id);
    sfx('recover');
    await sayOverParty(ctx, [`Vous utilisez ${item.name}.`, ...result.messages]);
    return;
  }
}

/** Super Bonbon : un niveau, ses attaques, puis l'évolution éventuelle. */
export async function rareCandyFlow(ctx: UseContext, item: ItemData): Promise<void> {
  const index = await chooseTarget(ctx, item, `${item.name} : sur quelle créature ?`, 0);
  if (index === null) return;
  const creature = ctx.state.party[index];
  if (!creature) return;
  if (!fieldUsableOn(item.id, creature)) {
    await ctx.kit.say(NO_EFFECT);
    return;
  }
  consumeItem(ctx.state.bag, item.id);
  const result = useRareCandy(creature);
  if (!result) return;
  await playProgressEvents(ctx.scene, ctx.kit, creature, result.events);
  if (result.evolution) await ctx.evolve(creature, result.evolution.to, true);
}

/** Pierre ou Câble de Lien : l'évolution ne s'annule pas (utiliser l'objet vaut accord). */
export async function evolutionItemFlow(ctx: UseContext, item: ItemData): Promise<void> {
  const index = await chooseTarget(ctx, item, `${item.name} : sur quelle créature ?`, 0);
  if (index === null) return;
  const creature = ctx.state.party[index];
  if (!creature) return;
  const evolution = findItemEvolution(creature, item.id);
  if (!evolution) {
    await ctx.kit.say(NO_EFFECT);
    return;
  }
  consumeItem(ctx.state.bag, item.id);
  await ctx.kit.say(`Vous utilisez ${item.name} sur ${displayName(creature)}.`);
  await ctx.evolve(creature, evolution.to, false);
}

/** DT ou DE : le disque se garde après usage. */
export async function machineFlow(ctx: UseContext, item: ItemData): Promise<void> {
  const machine = getMachine(item.id);
  const move = getMove(machine.move).name;
  await ctx.kit.say(`Le disque ${machine.id} contient ${move}.`);
  if (!(await ctx.kit.confirm(`Apprendre ${move} à une créature ?`))) return;
  let last = 0;
  for (;;) {
    const index = await chooseTarget(ctx, item, `${machine.id} ${move} : à qui l'apprendre ?`, last);
    if (index === null) return;
    last = index;
    const creature = ctx.state.party[index];
    if (!creature) return;
    const name = displayName(creature);
    const compat = machineCompatibility(creature, machine.id);
    if (compat === 'learned') {
      await ctx.kit.say(`${name} connaît déjà ${move}.`);
      continue;
    }
    if (compat === 'unable') {
      await ctx.kit.say(`${name} ne peut pas apprendre ${move}.`);
      continue;
    }
    if (!(await ctx.kit.confirm(`Apprendre ${move} à ${name} ?`))) continue;
    if (creature.moves.length < MAX_MOVES) {
      learnMove(creature, machine.move);
      await ctx.kit.say(`${name} apprend ${move} !`);
    } else if (!(await promptMoveLearning(ctx.scene, ctx.kit, creature, machine.move))) {
      continue;
    }
    return;
  }
}

/** Gemme d'Éveil : la créature la tient, l'objet tenu avant revient dans le sac. */
export async function holdFlow(ctx: UseContext, item: ItemData): Promise<void> {
  const index = await chooseTarget(ctx, item, `${item.name} : à qui la confier ?`, 0);
  if (index === null) return;
  const creature = ctx.state.party[index];
  if (!creature) return;
  const name = displayName(creature);
  const result = giveHeldItem(ctx.state.bag, creature, item.id);
  if (result.kind === 'alreadyHeld') {
    await ctx.kit.say(`${name} tient déjà ${item.name}.`);
    return;
  }
  if (result.kind !== 'given') return;
  if (result.previous) await ctx.kit.say(`${getItem(result.previous).name} retourne dans le sac.`);
  await ctx.kit.say(`${name} tient maintenant ${item.name}.`);
  const owner = AWAKENINGS.find((a) => a.gem.itemId === item.id);
  if (owner && owner.species !== creature.species) {
    await ctx.kit.say(`Elle ne réagira qu'avec ${getCreature(owner.species).name.fr}.`);
  }
}

/** Lance l'enchaînement correspondant à l'objet (hors « Ce n'est pas le moment »). */
export async function runFieldUse(ctx: UseContext, item: ItemData): Promise<void> {
  switch (fieldUse(item.id)) {
    case 'creature':
      return useOnCreatureFlow(ctx, item);
    case 'rareCandy':
      return rareCandyFlow(ctx, item);
    case 'evolution':
      return evolutionItemFlow(ctx, item);
    case 'machine':
      return machineFlow(ctx, item);
    case 'hold':
      return holdFlow(ctx, item);
    case 'notNow':
      return;
  }
}
