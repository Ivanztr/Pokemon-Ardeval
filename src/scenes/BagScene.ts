/**
 * Sac hors combat (phase 5), lancé par-dessus l'écran courant (labo ou carte).
 * Poches : Objets, Sphères, DT/DE, Gemmes d'Éveil, Objets rares.
 * Pour chaque objet : Utiliser / Apprendre / Faire tenir, Jeter (objets et Sphères), Annuler.
 * Sur la carte (phase 6), certains objets clés (Vélo, cannes, Cherche-Objet, Flûte) ferment le sac
 * et sont utilisés par la carte.
 */
import { PALETTE, SCENES, VIEW_WIDTH } from '../config';
import type { BagPocket, ItemData } from '../data/schema';
import type { CreatureInstance } from '../core/creature/instance';
import { countOf, removeItem } from '../core/inventory/bag';
import { NOT_NOW, fieldUse } from '../core/inventory/field-use';
import { currentSession, type GameSession } from '../state/session';
import { BagView } from '../ui/bag/bag-view';
import { runFieldUse, type UseContext } from '../ui/bag/use-flows';
import { UiKit } from '../ui/kit';
import { PICKER_NARROW_WIDTH, QuantityPicker } from '../ui/quantity-picker';
import { BaseScene } from './base-scene';
import type { EvolutionData } from './EvolutionScene';
import { ofName } from '../core/french';

export interface BagSceneData {
  pocket?: BagPocket;
  /** Objets clés que l'écran appelant sait utiliser (carte). */
  fieldKeys?: readonly string[];
  /** Reçoit l'objet clé choisi, le cas échéant. */
  onDone: (useKey?: string) => void;
}

type ItemAction = 'use' | 'toss' | 'cancel';

export class BagScene extends BaseScene {
  private payload!: BagSceneData;
  private session!: GameSession;
  private kit!: UiKit;
  private view!: BagView;
  private requested: string | null = null;

  constructor() {
    super(SCENES.bag);
  }

  init(data: BagSceneData): void {
    this.payload = data;
  }

  create(): void {
    this.setupView(PALETTE.background);
    this.session = currentSession();
    this.kit = new UiKit(this, () => this.session.textDelay());
    this.requested = null;
    this.view = new BagView(this, this.ui, { bag: this.session.state.bag, mode: 'field', pocket: this.payload.pocket });
    void this.loop();
  }

  private async loop(): Promise<void> {
    for (;;) {
      const choice = await this.view.choose();
      if (!choice) break;
      await this.itemMenu(choice.item);
      this.kit.close();
      if (this.requested) break;
      this.view.refresh();
    }
    this.finish();
  }

  private async itemMenu(item: ItemData): Promise<void> {
    const use = fieldUse(item.id);
    const tossable = item.pocket === 'items' || item.pocket === 'balls';
    const useLabel = use === 'machine' ? 'Apprendre' : use === 'hold' ? 'Faire tenir' : 'Utiliser';
    const actions: Array<{ label: string; action: ItemAction }> = [{ label: useLabel, action: 'use' }];
    if (tossable) actions.push({ label: 'Jeter', action: 'toss' });
    actions.push({ label: 'Annuler', action: 'cancel' });
    const index = await this.kit.choose(
      actions.map((a) => a.label),
      { x: 156, y: 104 - actions.length * 12, width: 84, depth: 950 },
    );
    const action = index === null ? 'cancel' : actions[index]?.action;
    if (action === 'use') {
      if (use === 'notNow' && this.payload.fieldKeys?.includes(item.id)) this.requested = item.id;
      else if (use === 'notNow') await this.kit.say(NOT_NOW);
      else await runFieldUse(this.context(), item);
    } else if (action === 'toss') {
      await this.toss(item);
    }
  }

  private async toss(item: ItemData): Promise<void> {
    const bag = this.session.state.bag;
    const max = countOf(bag, item.id);
    if (max <= 0) return;
    await this.kit.msg.show(`Jeter combien ${ofName(item.name)} ?`, { waitForInput: false });
    const quantity = max === 1 ? 1 : await new QuantityPicker(this, this.ui, { max, x: VIEW_WIDTH - PICKER_NARROW_WIDTH, y: 82 }).pick();
    if (quantity === null) return;
    if (!(await this.kit.confirm(`Jeter ${quantity} × ${item.name} ?`))) return;
    removeItem(bag, item.id, quantity);
    this.view.refresh();
    await this.kit.say(`Vous jetez ${quantity} × ${item.name}.`);
  }

  private context(): UseContext {
    return {
      scene: this,
      kit: this.kit,
      state: this.session.state,
      evolve: (creature, to, cancellable) => this.evolve(creature, to, cancellable),
    };
  }

  /** Lance l'écran d'évolution par-dessus le sac et attend la fin. */
  private evolve(creature: CreatureInstance, to: number, cancellable: boolean): Promise<boolean> {
    this.kit.close();
    return new Promise((resolve) => {
      const payload: EvolutionData = { uid: creature.uid, to, cancellable, onDone: resolve };
      this.scene.launch(SCENES.evolution, payload);
      this.scene.bringToTop(SCENES.evolution);
    });
  }

  private finish(): void {
    const onDone = this.payload.onDone;
    this.view.destroy();
    this.scene.stop();
    onDone(this.requested ?? undefined);
  }
}
