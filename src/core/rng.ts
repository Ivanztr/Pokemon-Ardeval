/**
 * Générateur pseudo-aléatoire à graine (mulberry32).
 * Tout le hasard du jeu passe par lui : avec la même graine, on obtient les mêmes tirages,
 * ce qui rend les tests reproductibles. Son état tient dans un entier 32 bits sauvegardable.
 */
export class Rng {
  private state: number;

  constructor(seed: number) {
    this.state = seed >>> 0;
  }

  /** Graine tirée de l'horloge, pour une nouvelle partie. */
  static fromTime(): Rng {
    return new Rng((Date.now() ^ Math.floor(Math.random() * 0xffffffff)) >>> 0);
  }

  /** État courant, à sauvegarder pour reprendre la même suite de tirages. */
  getState(): number {
    return this.state;
  }

  setState(state: number): void {
    this.state = state >>> 0;
  }

  /** Flottant dans [0, 1[. */
  next(): number {
    this.state = (this.state + 0x6d2b79f5) >>> 0;
    let t = this.state;
    t = Math.imul(t ^ (t >>> 15), t | 1);
    t ^= t + Math.imul(t ^ (t >>> 7), t | 61);
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  }

  /** Entier dans [min, max], bornes comprises. */
  int(min: number, max: number): number {
    if (max < min) throw new Error(`Intervalle invalide : [${min}, ${max}]`);
    return min + Math.floor(this.next() * (max - min + 1));
  }

  /** Vrai avec une probabilité de `percent` %. */
  chance(percent: number): boolean {
    return this.next() * 100 < percent;
  }

  /** Élément tiré au hasard dans une liste non vide. */
  pick<T>(list: readonly T[]): T {
    if (list.length === 0) throw new Error('Impossible de tirer dans une liste vide');
    return list[this.int(0, list.length - 1)] as T;
  }
}
