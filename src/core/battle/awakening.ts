/**
 * Éveil Prisme (Méga-Évolution renommée) et Éveil Forcé (Amplificateurs Prisme).
 *
 * Éveil Prisme : Bracelet Prisme + Gemme tenue + Amitié ≥ 150. Un par combat et par camp.
 * Il a lieu au début du tour, avant toutes les attaques ; la nouvelle Vitesse compte au tour suivant
 * (l'ordre du tour est calculé avant l'Éveil). Stats recalculées (même niveau, IV, EV, nature),
 * PV actuels inchangés ; type et talent changent. Retour à la forme normale au K.O. ou en fin de combat :
 * une créature Éveillée rappelée puis renvoyée au combat garde sa forme.
 *
 * Éveil Forcé : pas d'Amitié requise, aura rouge, sprite fissuré, +10 % de dégâts (damage.ts),
 * perte de 1/16 des PV max à chaque fin de tour (end-of-turn.ts). Vaincue, la créature est
 * libérée : l'Amplificateur se brise.
 */
import { AWAKENINGS, TERMS, getCreature } from '../../data';
import type { AwakeningData } from '../../data/schema';
import { canAwaken as friendshipAllows } from '../stats/friendship';
import type { CreatureInstance } from '../creature/instance';
import { battlerName } from './battler';
import type { BattleCore } from './core';
import type { Battler } from './types';
import { ofName } from '../french';

/** Forme Éveillée ouverte par la Gemme que tient la créature, sinon null. */
export function awakeningForHeldGem(creature: CreatureInstance): AwakeningData | null {
  if (!creature.heldItem) return null;
  return AWAKENINGS.find((a) => a.species === creature.species && a.gem.itemId === creature.heldItem) ?? null;
}

/** Forme imposée par un Amplificateur : celle de la Gemme tenue, sinon la première de l'espèce. */
export function awakeningForAmplifier(creature: CreatureInstance): AwakeningData | null {
  return awakeningForHeldGem(creature) ?? AWAKENINGS.find((a) => a.species === creature.species) ?? null;
}

export interface AwakenOption {
  /** Le bouton ÉVEIL s'affiche (Bracelet, Gemme adaptée, Éveil pas encore utilisé). */
  visible: boolean;
  /** L'Éveil réussira (Amitié suffisante). */
  ready: boolean;
  form: AwakeningData | null;
}

/** Peut-on proposer l'Éveil Prisme à cette créature ? */
export function awakenOption(core: BattleCore, b: Battler): AwakenOption {
  const side = core.side(b.side);
  const form = awakeningForHeldGem(b.creature);
  const visible = side.hasBracelet && !side.awakeningUsed && form !== null && !b.awakening && !b.transformed;
  return { visible, ready: visible && friendshipAllows(b.creature.friendship), form };
}

/** Message quand l'Amitié ne suffit pas encore. */
export function notReadyMessage(b: Battler): string {
  return `${battlerName(b)} ne répond pas encore au Bracelet…`;
}

/** Donne à l'enveloppe de combat les types, le talent et les stats de la forme Éveillée. */
export function applyForm(b: Battler, form: AwakeningData, forced: boolean): void {
  b.awakening = form;
  b.forced = forced;
  b.types = [...form.types];
  b.ability = form.ability;
}

/** Applique l'Éveil (vérifications faites par l'appelant). */
export function awaken(core: BattleCore, b: Battler, form: AwakeningData, forced: boolean): void {
  const side = core.side(b.side);
  side.awakeningUsed = true;
  side.awakened = { uid: b.creature.uid, form, forced };
  applyForm(b, form, forced);
  const name = core.name(b);
  if (forced) {
    core.say(`L'${TERMS.awakening.amplifier} force l'éveil ${ofName(name)} !`);
  } else if (b.side === 'player') {
    core.say(`La ${form.gem.name} réagit au ${TERMS.awakening.bracelet} !`);
  } else {
    core.say(`La ${form.gem.name} réagit au ${TERMS.awakening.bracelet} ${ofName(core.trainerLabel())} !`);
  }
  core.emit({ kind: 'awaken', view: core.view(b), forced });
  core.say(`${name} devient ${form.name} !`);
  onAbilityEntry(core, b);
}

/** Effets de talent à l'entrée de la forme Éveillée (Aube Ardente). */
export function onAbilityEntry(core: BattleCore, b: Battler): void {
  if (b.ability === 'blazing_dawn') core.setWeather('sun', 'ability');
}

/** Retour à la forme normale (K.O.). */
export function revert(core: BattleCore, b: Battler): void {
  if (!b.awakening) return;
  const wasForced = b.forced;
  core.side(b.side).awakened = null;
  b.awakening = null;
  b.forced = false;
  b.types = [...getCreature(b.creature.species).types];
  b.ability = null;
  core.emit({ kind: 'revert', view: core.view(b) });
  if (wasForced) {
    core.say(`L'${TERMS.awakening.amplifier} ${ofName(core.name(b))} se brise !`);
    core.emit({ kind: 'amplifierBreak', view: core.view(b) });
    core.say(`${battlerName(b)} semble soulagé…`);
  }
}
