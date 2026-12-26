import { describe, expect, it } from 'vitest';
import { Rng } from '../src/core/rng';

describe('générateur aléatoire', () => {
  it('donne la même suite avec la même graine', () => {
    const a = new Rng(1234);
    const b = new Rng(1234);
    for (let i = 0; i < 50; i++) expect(a.next()).toBe(b.next());
  });

  it("reprend la suite à partir d'un état sauvegardé", () => {
    const a = new Rng(99);
    a.next();
    a.next();
    const b = new Rng(0);
    b.setState(a.getState());
    expect(b.int(0, 1000)).toBe(a.int(0, 1000));
  });

  it('respecte les bornes', () => {
    const rng = new Rng(7);
    const seen = new Set<number>();
    for (let i = 0; i < 2000; i++) {
      const v = rng.int(1, 6);
      expect(v).toBeGreaterThanOrEqual(1);
      expect(v).toBeLessThanOrEqual(6);
      seen.add(v);
    }
    expect(seen.size).toBe(6);
  });

  it('refuse les cas impossibles', () => {
    expect(() => new Rng(1).int(5, 1)).toThrow();
    expect(() => new Rng(1).pick([])).toThrow();
  });
});
