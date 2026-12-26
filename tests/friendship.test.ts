import { describe, expect, it } from 'vitest';
import {
  AWAKENING_FRIENDSHIP,
  BASE_FRIENDSHIP,
  applyFriendship,
  canAwaken,
  friendshipDelta,
} from '../src/core/stats/friendship';

describe('Amitié', () => {
  it('part de 70 et demande 150 pour l’Éveil', () => {
    expect(BASE_FRIENDSHIP).toBe(70);
    expect(AWAKENING_FRIENDSHIP).toBe(150);
    expect(canAwaken(149)).toBe(false);
    expect(canAwaken(150)).toBe(true);
  });

  it('donne moins quand la jauge est déjà haute', () => {
    expect(friendshipDelta(50, 'levelUp')).toBe(5);
    expect(friendshipDelta(150, 'levelUp')).toBe(3);
    expect(friendshipDelta(220, 'levelUp')).toBe(2);
    expect(friendshipDelta(99, 'battle')).toBe(2);
    expect(friendshipDelta(100, 'battle')).toBe(1);
  });

  it('augmente en combattant, en marchant et avec des soins', () => {
    expect(applyFriendship(70, 'battle')).toBeGreaterThan(70);
    expect(applyFriendship(70, 'walk')).toBeGreaterThan(70);
    expect(applyFriendship(70, 'heal')).toBeGreaterThan(70);
  });

  it('baisse à chaque K.O.', () => {
    expect(applyFriendship(70, 'faint')).toBe(69);
  });

  it('reste entre 0 et 255', () => {
    expect(applyFriendship(255, 'levelUp')).toBe(255);
    expect(applyFriendship(254, 'levelUp')).toBe(255);
    expect(applyFriendship(0, 'faint')).toBe(0);
  });
});
