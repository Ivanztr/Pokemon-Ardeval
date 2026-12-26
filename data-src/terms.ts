/**
 * Vocabulaire du jeu, centralisé ici pour pouvoir être changé en un seul endroit.
 * Ces termes remplacent ceux de la licence d'origine (voir la liste des données nouvelles).
 */
import type { Terms } from '../src/data/schema';

export const TERMS: Terms = {
  gameTitle: 'Ardéval',
  creature: { singular: 'Pokémon', plural: 'Pokémon' },
  codex: 'Codex',
  ball: 'Sphère',
  healCenter: 'Centre de Soins',
  shop: 'Boutique',
  awakening: {
    name: 'Éveil Prisme',
    button: 'ÉVEIL',
    forced: 'Éveil Forcé',
    gem: "Gemme d'Éveil",
    bracelet: 'Bracelet Prisme',
    amplifier: 'Amplificateur Prisme',
    awakenedSuffix: 'Éveillé',
  },
  energy: 'énergie Prisme',
  machines: {
    technique: 'Disque Technique',
    techniqueShort: 'DT',
    field: "Disque d'Exploration",
    fieldShort: 'DE',
  },
  bondCable: 'Câble de Lien',
};
