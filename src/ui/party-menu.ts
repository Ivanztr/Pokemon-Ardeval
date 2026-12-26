/**
 * Menu de l'équipe (« Pokémon ») : résumé, déplacement et Gemme d'Éveil tenue.
 * Partagé par la carte et le labo ; en combat, le résumé s'ouvre depuis le changement de créature.
 */
import { getItem } from '../data';
import { displayName, type CreatureInstance } from '../core/creature/instance';
import { takeHeldItem } from '../core/inventory/held';
import type { BaseScene } from '../scenes/base-scene';
import type { GameState } from '../state/game-state';
import { swapParty } from '../state/party';
import type { UiKit } from './kit';
import { PartyPanel } from './party-panel';
import { SummaryView } from './screens/summary-view';

type Action = 'summary' | 'move' | 'take' | 'cancel';

export async function openPartyMenu(scene: BaseScene, kit: UiKit, state: GameState): Promise<void> {
  let cursor = 0;
  /** Pokémon pris, à poser à une autre place. */
  let moving: number | null = null;
  for (;;) {
    kit.close();
    const title: string = moving === null ? 'POKÉMON' : `Déplacer ${displayName(state.party[moving]!)} : à quelle place ?`;
    const panel: PartyPanel = new PartyPanel(scene, scene.ui, state.party, title, true, cursor);
    try {
      const index: number | null = await panel.choose();
      if (index === null) {
        if (moving === null) return;
        cursor = moving;
        moving = null;
        continue;
      }
      cursor = index;
      if (moving !== null) {
        swapParty(state, moving, index);
        moving = null;
        continue;
      }
      const creature: CreatureInstance = state.party[index]!;
      switch (await chooseAction(kit, creature, state.party.length)) {
        case 'summary': {
          const view: SummaryView = new SummaryView(scene, scene.ui, state.party, { initial: index });
          panel.setVisible(false);
          await view.open();
          cursor = view.selected;
          break;
        }
        case 'move':
          moving = index;
          break;
        case 'take': {
          const item = takeHeldItem(state.bag, creature);
          if (item) await kit.say(`Vous reprenez ${getItem(item).name} à ${displayName(creature)}.`);
          break;
        }
        default:
          break;
      }
    } finally {
      panel.destroy();
    }
  }
}

async function chooseAction(kit: UiKit, creature: CreatureInstance, partySize: number): Promise<Action> {
  const actions: Array<{ label: string; action: Action; disabled?: boolean }> = [
    { label: 'Résumé', action: 'summary' },
    { label: 'Déplacer', action: 'move', disabled: partySize < 2 },
  ];
  if (creature.heldItem) actions.push({ label: 'Prendre la Gemme', action: 'take' });
  actions.push({ label: 'Retour', action: 'cancel' });
  const index = await kit.choose(actions, { x: 140, y: 114, width: 100, depth: 970 });
  return index === null ? 'cancel' : actions[index]!.action;
}
