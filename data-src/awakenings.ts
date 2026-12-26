/**
 * Les 15 formes Méga (Éveil Prisme). Règles appliquées par le validateur :
 * - les PV de base sont identiques à ceux de la forme normale ;
 * - le total des stats de base augmente exactement de 100 ;
 * - le Pokémon est une forme finale (ou sans évolution).
 * Types et stats : tableau « Méga-Évolution » des règles du projet (.claude/skills/pokemon-ardeval).
 * Les identifiants (`id`, `gemId`) sont enregistrés dans les sauvegardes : ne pas les renommer.
 * Emplacements des Gemmes repris de la bible (« Emplacements des Méga-Gemmes »).
 */
import type { TypeId } from '../src/data/schema';

export interface AwakeningSrc {
  id: string;
  species: number;
  name: string;
  types: TypeId[];
  /** PV, Atq, Déf, AtqSpé, DéfSpé, Vit */
  stats: [number, number, number, number, number, number];
  ability: string;
  gemId: string;
  gemName: string;
  obtain: string;
}

const STARTER_GEM =
  "Port-Azur, offerte par la Pr. Aubépine avec le Bracelet Prisme (badge 3) si c'est le starter du joueur ; sinon offerte par Kaël (post-game).";

export const AWAKENINGS_SRC: AwakeningSrc[] = [
  {
    id: 'moundbrock_awakened', species: 3, name: 'Méga-Florizarre',
    types: ['grass', 'poison'], stats: [80, 100, 123, 122, 120, 80], ability: 'mossy_mantle',
    gemId: 'gem_moundbrock', gemName: 'Gemme Florizarre', obtain: STARTER_GEM,
  },
  {
    id: 'pyroram_forge', species: 6, name: 'Méga-Dracaufeu X',
    types: ['fire', 'dragon'], stats: [78, 130, 111, 130, 85, 100], ability: 'brute_assault',
    gemId: 'gem_pyroram_forge', gemName: 'Gemme Dracaufeu X', obtain: STARTER_GEM,
  },
  {
    id: 'pyroram_solar', species: 6, name: 'Méga-Dracaufeu Y',
    types: ['fire', 'flying'], stats: [78, 104, 78, 159, 115, 100], ability: 'blazing_dawn',
    gemId: 'gem_pyroram_solar', gemName: 'Gemme Dracaufeu Y',
    obtain: 'Cœur du Volcan (nécessite les Bottes Ignifugées).',
  },
  {
    id: 'diveropus_awakened', species: 9, name: 'Méga-Tortank',
    types: ['water'], stats: [79, 103, 120, 135, 115, 78], ability: 'brass_cannons',
    gemId: 'gem_diveropus', gemName: 'Gemme Tortank', obtain: STARTER_GEM,
  },
  {
    id: 'pincerwig_awakened', species: 15, name: 'Méga-Dardargnan',
    types: ['bug', 'poison'], stats: [65, 150, 40, 15, 80, 145], ability: 'pure_affinity',
    gemId: 'gem_pincerwig', gemName: 'Gemme Dardargnan',
    obtain: 'Forêt de Sylvebois (nécessite la DE Fauchage).',
  },
  {
    id: 'highsoar_awakened', species: 18, name: 'Méga-Roucarnage',
    types: ['normal', 'flying'], stats: [83, 80, 80, 135, 80, 121], ability: 'true_aim',
    gemId: 'gem_highsoar', gemName: 'Gemme Roucarnage',
    obtain: 'Falaises de Ventcourt (Route 17), sans condition.',
  },
  {
    id: 'hareacle_awakened', species: 65, name: 'Méga-Alakazam',
    types: ['psychic'], stats: [55, 50, 65, 175, 105, 150], ability: 'mind_mirror',
    gemId: 'gem_hareacle', gemName: 'Gemme Alakazam',
    obtain: 'Célestia, offerte par Elio après le badge 8.',
  },
  {
    id: 'pearlmit_awakened', species: 80, name: 'Méga-Flagadoss',
    types: ['water', 'psychic'], stats: [95, 75, 180, 130, 80, 30], ability: 'nacre_shell',
    gemId: 'gem_pearlmit', gemName: 'Gemme Flagadoss',
    obtain: 'Plage de Port-Azur, cachée (nécessite le Cherche-Objet).',
  },
  {
    id: 'miasmire_awakened', species: 94, name: 'Méga-Ectoplasma',
    types: ['ghost', 'poison'], stats: [60, 65, 80, 170, 95, 130], ability: 'misty_grip',
    gemId: 'gem_miasmire', gemName: 'Gemme Ectoplasma',
    obtain: 'Sommet de la Tour des Âmes (nécessite la Lentille Spectrale).',
  },
  {
    id: 'mopossum_awakened', species: 115, name: 'Méga-Kangourex',
    types: ['normal'], stats: [105, 125, 100, 60, 100, 100], ability: 'mother_duo',
    gemId: 'gem_mopossum', gemName: 'Gemme Kangourex',
    obtain: 'Pension de Fleurville, après avoir fait garder une créature pendant 500 pas.',
  },
  {
    id: 'acridor_awakened', species: 127, name: 'Méga-Scarabrute',
    types: ['bug', 'flying'], stats: [65, 155, 120, 65, 90, 105], ability: 'sky_breath',
    gemId: 'gem_acridor', gemName: 'Gemme Scarabrute',
    obtain: "Jungle de l'Île Corallia (nécessite la DE Déferlante).",
  },
  {
    id: 'abysspike_awakened', species: 130, name: 'Méga-Léviator',
    types: ['water', 'dark'], stats: [95, 155, 109, 70, 130, 81], ability: 'abyssal_fury',
    gemId: 'gem_abysspike', gemName: 'Gemme Léviator',
    obtain: 'Île du Lac Miroir (nécessite la DE Déferlante).',
  },
  {
    id: 'fossifly_awakened', species: 142, name: 'Méga-Ptéra',
    types: ['rock', 'flying'], stats: [80, 135, 85, 70, 95, 150], ability: 'brute_assault',
    gemId: 'gem_fossifly', gemName: 'Gemme Ptéra',
    obtain: 'Ruines de Dunesol, récompense de la quête des fossiles.',
  },
  {
    id: 'syntherion_blade', species: 150, name: 'Méga-Mewtwo X',
    types: ['psychic', 'fighting'], stats: [106, 190, 100, 154, 100, 130], ability: 'unbending_heart',
    gemId: 'gem_syntherion_blade', gemName: 'Gemme Mewtwo X',
    obtain: 'Fond de la Caverne Interdite, Île Cendrée (post-game).',
  },
  {
    id: 'syntherion_mind', species: 150, name: 'Méga-Mewtwo Y',
    types: ['psychic'], stats: [106, 150, 70, 194, 120, 140], ability: 'eternal_vigil',
    gemId: 'gem_syntherion_mind', gemName: 'Gemme Mewtwo Y',
    obtain: 'Fond de la Caverne Interdite, Île Cendrée (post-game).',
  },
];
