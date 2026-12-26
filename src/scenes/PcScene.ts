/**
 * PC de stockage du Centre de Soins (phase 6) : 12 boîtes de 30 places.
 * Voir ou retirer (résumé, puis vers l'équipe), Déposer (depuis l'équipe, il doit rester une
 * créature apte), Changer de boîte. Lancé par-dessus la carte.
 */
import type Phaser from 'phaser';
import { PALETTE, SCENES } from '../config';
import { ensureCreatureTexture, spriteScale } from '../systems/creature-sprites';
import { getCreature } from '../data';
import { displayName, isFainted, type CreatureInstance } from '../core/creature/instance';
import { PARTY_MAX } from '../state/party';
import { PC_BOX_SIZE, countStored, deposit } from '../state/pc-storage';
import { currentSession, type GameSession } from '../state/session';
import { PartyPanel } from '../ui/party-panel';
import { drawFrame, drawHeader, drawPattern } from '../ui/frame';
import { UiKit } from '../ui/kit';
import { SummaryView } from '../ui/screens/summary-view';
import { drawGround } from '../ui/screens/screen-view';
import { addText, type PixelText } from '../ui/text';
import { TYPE_TAG_WIDTH, addTypeTag } from '../ui/type-tag';
import { BaseScene } from './base-scene';

export interface PcSceneData {
  onDone: () => void;
}

export class PcScene extends BaseScene {
  private payload!: PcSceneData;
  private session!: GameSession;
  private kit!: UiKit;
  private header!: PixelText;
  /** Aperçu du Pokémon surligné dans la boîte. */
  private preview: Phaser.GameObjects.Container | null = null;

  constructor() {
    super(SCENES.pc);
  }

  init(data: PcSceneData): void {
    this.payload = data;
  }

  create(): void {
    this.setupView(PALETTE.background);
    this.session = currentSession();
    this.kit = new UiKit(this, () => this.session.textDelay());
    const bar = this.add.graphics();
    drawPattern(bar);
    drawHeader(bar, 15);
    this.header = addText(this, 6, 1, '', { color: PALETTE.textLight });
    this.refresh();
    void this.loop();
  }

  private refresh(): void {
    const pc = this.session.state.pc;
    const box = pc.boxes[pc.current];
    const used = box ? box.slots.filter((s) => s !== null).length : 0;
    this.header.setText(`PC · ${box?.name ?? ''} (${used}/${PC_BOX_SIZE}) · ${countStored(pc)} au total`);
  }

  private async loop(): Promise<void> {
    for (;;) {
      this.refresh();
      const choice = await this.kit.choose(['Voir / Retirer', 'Déposer', 'Changer de boîte', 'Éteindre'], {
        x: 4,
        y: 19,
        width: 116,
        title: 'Que faire ?',
      });
      if (choice === 0) await this.withdrawFlow();
      else if (choice === 1) await this.depositFlow();
      else if (choice === 2) await this.boxFlow();
      else break;
      this.kit.close();
    }
    this.finish();
  }

  private showPreview(creature: CreatureInstance | undefined): void {
    this.preview?.destroy();
    this.preview = null;
    if (!creature) return;
    const g = this.add.graphics();
    drawFrame(g, 4, 17, 90, 68);
    drawGround(g, 49, 62, 66);
    const { types } = getCreature(creature.species);
    const width = types.length * (TYPE_TAG_WIDTH + 1) - 1;
    this.preview = this.add.container(0, 0, [
      g,
      this.add.image(49, 42, ensureCreatureTexture(this, creature.species)).setScale(spriteScale(1.5)),
      ...types.map((t, i) => addTypeTag(this, 49 - Math.ceil(width / 2) + i * (TYPE_TAG_WIDTH + 1), 71, t)),
    ]);
  }

  private async withdrawFlow(): Promise<void> {
    try {
      await this.browseBox();
    } finally {
      this.showPreview(undefined);
    }
  }

  private async browseBox(): Promise<void> {
    const state = this.session.state;
    const box = state.pc.boxes[state.pc.current];
    if (!box) return;
    let cursor = 0;
    for (;;) {
      this.kit.close();
      const filled = box.slots.flatMap((creature, slot) => (creature ? [{ creature, slot }] : []));
      if (filled.length === 0) {
        await this.kit.say('Cette boîte est vide.');
        return;
      }
      const index = await this.kit.choose(
        filled.map(({ creature }) => ({ label: displayName(creature), right: `N.${creature.level}` })),
        { x: 98, y: 17, width: 142, rows: 10, title: 'Quel Pokémon ?', initial: Math.min(cursor, filled.length - 1), onHighlight: (i) => this.showPreview(filled[i]?.creature) },
      );
      const picked = index === null ? undefined : filled[index];
      if (!picked) return;
      cursor = index!;
      const action = await this.kit.choose(['Résumé', 'Retirer', 'Retour'], { x: 4, y: 88, width: 90, title: displayName(picked.creature) });
      if (action === 0) {
        const view = new SummaryView(this, this.ui, filled.map((e) => e.creature), { initial: cursor, readOnly: true });
        await view.open();
        cursor = view.selected;
      } else if (action === 1) {
        if (state.party.length >= PARTY_MAX) {
          await this.kit.say('Votre équipe est complète.');
          continue;
        }
        box.slots[picked.slot] = null;
        state.party.push(picked.creature);
        this.refresh();
        this.showPreview(undefined);
        await this.kit.say(`${displayName(picked.creature)} rejoint l'équipe.`);
        return;
      }
    }
  }

  private async depositFlow(): Promise<void> {
    const state = this.session.state;
    if (state.party.length <= 1) {
      await this.kit.say('Il faut garder au moins une créature dans l’équipe.');
      return;
    }
    this.kit.close();
    const panel = new PartyPanel(this, this.ui, state.party, 'Déposer qui ?', true);
    const index = await panel.choose();
    panel.destroy();
    if (index === null) return;
    const creature = state.party[index];
    if (!creature) return;
    const othersAble = state.party.some((c, i) => i !== index && !isFainted(c));
    if (!othersAble) {
      await this.kit.say('Il doit rester au moins une créature capable de combattre.');
      return;
    }
    const position = deposit(state.pc, creature);
    if (!position) {
      await this.kit.say('Le PC est plein.');
      return;
    }
    state.party.splice(index, 1);
    await this.kit.say(`${displayName(creature)} (${getCreature(creature.species).name.fr}) est rangé dans ${state.pc.boxes[position.box]?.name}.`);
  }

  private async boxFlow(): Promise<void> {
    const pc = this.session.state.pc;
    const index = await this.kit.choose(
      pc.boxes.map((b) => ({ label: b.name, right: `${b.slots.filter((s) => s !== null).length}/${PC_BOX_SIZE}` })),
      { x: 98, y: 17, width: 142, rows: 10, initial: pc.current, title: 'Quelle boîte ?' },
    );
    if (index !== null) pc.current = index;
  }

  private finish(): void {
    const onDone = this.payload.onDone;
    this.scene.stop();
    onDone();
  }
}
