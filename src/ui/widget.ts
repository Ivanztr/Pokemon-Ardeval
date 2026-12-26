/**
 * Pile des éléments d'interface qui reçoivent les boutons.
 * Seul l'élément du dessus réagit : un menu ouvert par-dessus l'écran capte les touches,
 * puis rend la main en se retirant.
 */
import type { Controls } from '../systems/input';

export interface Widget {
  handleInput(controls: Controls): void;
}

export class UiStack {
  private readonly stack: Widget[] = [];

  push(widget: Widget): void {
    this.remove(widget);
    this.stack.push(widget);
  }

  remove(widget: Widget): void {
    const index = this.stack.indexOf(widget);
    if (index >= 0) this.stack.splice(index, 1);
  }

  top(): Widget | undefined {
    return this.stack[this.stack.length - 1];
  }

  get size(): number {
    return this.stack.length;
  }
}
