/**
 * Contrôles : clavier et manette réunis en 8 boutons.
 *   Clavier : flèches, Z = A, X = B, Entrée = Start, Maj = Select.
 *   Manette (disposition standard) : croix ou stick gauche, A, B, Start, Select.
 * Les directions maintenues se répètent (menus), comme sur console.
 *
 * Seules les manettes à disposition « standard » sont lues. Un volant ou un pédalier
 * (disposition inconnue) peut avoir un axe au repos à 1 : lu comme un stick, il maintiendrait
 * une direction et ferait défiler les menus sans fin.
 */
import Phaser from 'phaser';

/**
 * Phaser range les manettes à leur numéro et plante en quittant un écran s'il y a une place vide
 * (un volant en 0 et une manette en 2, par exemple). On lui cache les places vides à ce moment-là.
 */
interface PadPlugin {
  gamepads: (Phaser.Input.Gamepad.Gamepad | undefined)[];
  stopListeners(): void;
}
const padPlugin = Phaser.Input.Gamepad.GamepadPlugin.prototype as unknown as PadPlugin;
const stopListeners = padPlugin.stopListeners;
padPlugin.stopListeners = function (this: PadPlugin): void {
  const pads = this.gamepads;
  this.gamepads = pads.filter(Boolean);
  stopListeners.call(this);
  this.gamepads = pads;
};

export type Button = 'up' | 'down' | 'left' | 'right' | 'a' | 'b' | 'start' | 'select';

const BUTTONS: readonly Button[] = ['up', 'down', 'left', 'right', 'a', 'b', 'start', 'select'];
const DIRECTIONS = new Set<Button>(['up', 'down', 'left', 'right']);
const REPEAT_DELAY_MS = 350;
const REPEAT_RATE_MS = 90;
const STICK_THRESHOLD = 0.5;

/** Index des boutons d'une manette « standard » (API Gamepad). */
const PAD_BUTTONS: Record<Button, number> = {
  a: 0,
  b: 1,
  select: 8,
  start: 9,
  up: 12,
  down: 13,
  left: 14,
  right: 15,
};

export class Controls {
  private readonly keys: Record<Button, Phaser.Input.Keyboard.Key[]>;
  private readonly down = new Map<Button, boolean>();
  private readonly pressed = new Set<Button>();
  /** Appuis reçus depuis la dernière image, même déjà relâchés. */
  private readonly tapped = new Set<Button>();
  private readonly heldSince = new Map<Button, number>();
  private readonly lastRepeat = new Map<Button, number>();

  constructor(private readonly scene: Phaser.Scene) {
    const kb = scene.input.keyboard;
    if (!kb) throw new Error('Clavier indisponible');
    const K = Phaser.Input.Keyboard.KeyCodes;
    const add = (...codes: number[]) => codes.map((c) => kb.addKey(c, true, false));
    this.keys = {
      up: add(K.UP),
      down: add(K.DOWN),
      left: add(K.LEFT),
      right: add(K.RIGHT),
      a: add(K.Z),
      b: add(K.X),
      start: add(K.ENTER),
      select: add(K.SHIFT),
    };
    for (const button of BUTTONS) {
      for (const key of this.keys[button]) key.on('down', () => this.tapped.add(button));
    }
  }

  /** À appeler une fois par image, avant de lire les boutons. */
  update(time: number): void {
    this.pressed.clear();
    const pad = this.standardPad();
    for (const button of BUTTONS) {
      // Une tape très brève (appui et relâchement dans la même image) n'est visible que par l'événement.
      const tapped = this.tapped.has(button);
      const now = this.keys[button].some((k) => k.isDown) || this.padDown(pad, button);
      const before = this.down.get(button) ?? false;
      if (tapped || (now && !before)) {
        this.pressed.add(button);
        this.heldSince.set(button, time);
        this.lastRepeat.set(button, time);
      } else if (now && DIRECTIONS.has(button)) {
        const since = this.heldSince.get(button) ?? time;
        const last = this.lastRepeat.get(button) ?? time;
        if (time - since >= REPEAT_DELAY_MS && time - last >= REPEAT_RATE_MS) {
          this.pressed.add(button);
          this.lastRepeat.set(button, time);
        }
      }
      this.down.set(button, now);
    }
    this.tapped.clear();
  }

  /** Vrai à l'image où le bouton vient d'être pressé (ou répété pour une direction). */
  justPressed(button: Button): boolean {
    return this.pressed.has(button);
  }

  isDown(button: Button): boolean {
    return this.down.get(button) ?? false;
  }

  /** Oublie les appuis de cette image (après un changement d'écran, par exemple). */
  consume(): void {
    this.pressed.clear();
  }

  /** Première manette branchée à disposition standard (les volants et pédaliers sont ignorés). */
  private standardPad(): Phaser.Input.Gamepad.Gamepad | undefined {
    const plugin = this.scene.input.gamepad;
    if (!plugin || plugin.total === 0) return undefined;
    return plugin.gamepads.find((p) => p?.connected && p.pad?.mapping === 'standard');
  }

  private padDown(pad: Phaser.Input.Gamepad.Gamepad | undefined, button: Button): boolean {
    if (!pad) return false;
    if (pad.buttons[PAD_BUTTONS[button]]?.pressed) return true;
    const x = pad.axes[0]?.getValue() ?? 0;
    const y = pad.axes[1]?.getValue() ?? 0;
    switch (button) {
      case 'up':
        return y < -STICK_THRESHOLD;
      case 'down':
        return y > STICK_THRESHOLD;
      case 'left':
        return x < -STICK_THRESHOLD;
      case 'right':
        return x > STICK_THRESHOLD;
      default:
        return false;
    }
  }
}
