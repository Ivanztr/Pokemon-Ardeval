/**
 * Boîte à outils de dialogue d'un écran : messages, Oui/Non, menus, nombres et fenêtres.
 * Toutes les méthodes renvoient une promesse, pour écrire les enchaînements avec `await`.
 */
import { VIEW_WIDTH } from '../config';
import type { BaseScene } from '../scenes/base-scene';
import { InfoPanel, type InfoPanelOptions } from './info-panel';
import { Menu, type MenuItem, type MenuOptions } from './menu';
import { portraitForName } from '../systems/portraits';
import { MESSAGE_BOX_HEIGHT, MessageBox } from './message-box';
import { NumberPicker, type NumberPickerOptions } from './number-picker';

export class UiKit {
  readonly msg: MessageBox;

  constructor(
    private readonly scene: BaseScene,
    textDelay: () => number,
  ) {
    this.msg = new MessageBox(scene, scene.ui, textDelay);
  }

  /** Affiche un message et attend A ou B. */
  say(text: string): Promise<void> {
    return this.msg.show(text);
  }

  /**
   * Une réplique de quelqu'un : son nom sur l'étiquette, son portrait si c'est un personnage principal.
   * Sans nom, une simple narration.
   */
  sayAs(name: string, text: string, portrait: string | null = portraitForName(name)): Promise<void> {
    return this.msg.show(text, name ? { speaker: { name, portrait } } : {});
  }

  /**
   * Pose une question et propose Oui / Non (B = Non). `name` : qui la pose.
   * `careful` : le curseur part sur Non, pour ce qui ne peut pas être annulé.
   */
  async confirm(question: string, name = '', careful = false): Promise<boolean> {
    const speaker = name ? { name, portrait: portraitForName(name) } : undefined;
    await this.msg.show(question, { waitForInput: false, speaker });
    const menu = new Menu(this.scene, this.scene.ui, {
      x: VIEW_WIDTH - 50,
      y: 160 - MESSAGE_BOX_HEIGHT - 33,
      width: 50,
      items: ['Oui', 'Non'],
      initial: careful ? 1 : 0,
    });
    const choice = await menu.choose();
    menu.destroy();
    return choice === 0;
  }

  /** Ouvre un menu, attend le choix, puis le ferme. */
  async choose(items: ReadonlyArray<MenuItem | string>, options: Partial<MenuOptions> = {}): Promise<number | null> {
    this.msg.hide();
    const menu = new Menu(this.scene, this.scene.ui, {
      x: options.x ?? VIEW_WIDTH - 110,
      y: options.y ?? 8,
      width: options.width ?? 110,
      ...options,
      items,
    });
    const choice = await menu.choose();
    menu.destroy();
    return choice;
  }

  pickNumber(options: NumberPickerOptions): Promise<number | null> {
    this.msg.hide();
    return new NumberPicker(this.scene, this.scene.ui, options).pick();
  }

  panel(options: InfoPanelOptions): Promise<void> {
    return new InfoPanel(this.scene, this.scene.ui, options).wait();
  }

  close(): void {
    this.msg.hide();
  }
}
