import { describe, expect, it } from 'vitest';
import { ofName, ofPlace } from '../src/core/french';

describe('élision de « de »', () => {
  it('élide devant une voyelle, accentuée ou non', () => {
    expect(ofName('Arcanin')).toBe("d'Arcanin");
    expect(ofName('Évoli')).toBe("d'Évoli");
    expect(ofName('Écrasement')).toBe("d'Écrasement");
  });

  it('garde « de » devant une consonne et devant un h aspiré', () => {
    expect(ofName('Bulbizarre')).toBe('de Bulbizarre');
    expect(ofName('Hilda')).toBe('de Hilda');
  });

  it('élide devant le h muet des noms de Pokémon', () => {
    for (const name of ['Herbizarre', 'Hypnomade', 'Hypotrempe', 'Hypocéan']) expect(ofName(name)).toBe(`d'${name}`);
  });

  it('met « du » devant les lieux à article', () => {
    expect(ofPlace('Plateau Aurore')).toBe('du Plateau Aurore');
    expect(ofPlace('Roccabrune')).toBe('de Roccabrune');
    expect(ofPlace('Ardéval')).toBe("d'Ardéval");
  });
});
