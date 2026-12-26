/** Affichage des événements de progression : niveaux, stats gagnées, attaques. */
import { PALETTE } from '../config';
import { getMove } from '../data';
import { STAT_KEYS, type StatBlock } from '../data/schema';
import { sfx } from '../systems/audio/player';
import { displayName, type CreatureInstance } from '../core/creature/instance';
import type { ProgressEvent } from '../core/creature/progression-events';
import type { BaseScene } from '../scenes/base-scene';
import type { UiKit } from './kit';
import { STAT_LABELS } from './labels';
import { promptMoveLearning } from './learn-move';

/** Fenêtre des stats après une montée de niveau : valeur et gain. */
export function showStatGains(kit: UiKit, before: StatBlock, after: StatBlock): Promise<void> {
  return kit.panel({
    x: 130,
    y: 14,
    width: 104,
    lines: STAT_KEYS.map((k) => ({
      left: STAT_LABELS[k],
      right: `${after[k]}  +${after[k] - before[k]}`,
      color: after[k] > before[k] ? PALETTE.text : PALETTE.textMuted,
    })),
  });
}

/** Joue les événements dans l'ordre. `onChange` permet de rafraîchir l'écran entre deux étapes. */
export async function playProgressEvents(
  scene: BaseScene,
  kit: UiKit,
  creature: CreatureInstance,
  events: readonly ProgressEvent[],
  onChange: () => void = () => {},
): Promise<void> {
  for (const event of events) {
    const name = displayName(creature);
    switch (event.kind) {
      case 'levelUp':
        onChange();
        sfx('levelUp');
        await kit.say(`${name} passe au niveau ${event.level} !`);
        await showStatGains(kit, event.before, event.after);
        break;
      case 'moveLearned':
        onChange();
        sfx('item');
        await kit.say(`${name} apprend ${getMove(event.move).name} !`);
        break;
      case 'movePrompt':
        await promptMoveLearning(scene, kit, creature, event.move);
        onChange();
        break;
    }
  }
}
