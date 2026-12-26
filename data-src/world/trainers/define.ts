/**
 * Aides pour écrire les dresseurs (phase 6).
 * Catégories et gains de base : nouveaux (signalés), à la manière des jeux de 1re génération.
 * Le gain d'un combat = gain de base × niveau de la dernière créature du dresseur.
 */
import type { TrainerData } from '../../../src/data/schema';

export const CLASSES = {
  gamin: { title: 'Gamin', payout: 16 },
  fillette: { title: 'Fillette', payout: 16 },
  scout: { title: 'Petit Scout', payout: 12 },
  randonneur: { title: 'Randonneur', payout: 30 },
  mineur: { title: 'Mineur', payout: 30 },
  pecheur: { title: 'Pêcheur', payout: 30 },
  nageuse: { title: 'Nageuse', payout: 20 },
  nageur: { title: 'Nageur', payout: 20 },
  marin: { title: 'Marin', payout: 30 },
  ouvrier: { title: 'Ouvrier', payout: 30 },
  scientifique: { title: 'Scientifique', payout: 40 },
  ranger: { title: 'Ranger', payout: 40 },
  karateka: { title: 'Karatéka', payout: 25 },
  medium: { title: 'Médium', payout: 30 },
  skieuse: { title: 'Skieuse', payout: 30 },
  skieur: { title: 'Skieur', payout: 30 },
  gentleman: { title: 'Gentleman', payout: 60 },
  archeologue: { title: 'Archéologue', payout: 40 },
  botaniste: { title: 'Botaniste', payout: 30 },
  aguerri: { title: 'Dresseur Aguerri', payout: 50 },
  aguerrie: { title: 'Dresseuse Aguerrie', payout: 50 },
  champion: { title: "Champion d'Arène", payout: 100 },
  championne: { title: "Championne d'Arène", payout: 100 },
  conseil: { title: 'Conseil 4', payout: 100 },
  maitre: { title: 'Maître de la Ligue', payout: 100 },
  // Phase 7 (nouveau, signalé) : histoire.
  rival: { title: 'Rival', payout: 35 },
  ombre: { title: 'Ombre', payout: 20 },
  admin: { title: 'Admin Éclipse', payout: 60 },
  chef: { title: 'Chef Éclipse', payout: 80 },
  garde: { title: 'Garde Prismatech', payout: 40 },
  pdg: { title: 'PDG de Prismatech', payout: 100 },
  professeure: { title: 'Pr.', payout: 100 },
  controle: { title: 'Pr.', payout: 0 },
  // Post-game (nouveau, signalé). Orion n'a pas de titre : le jeu ne dit que son nom.
  maitreTour: { title: 'Maître de la Tour', payout: 0 },
  orion: { title: '', payout: 200 },
} as const;

export type TrainerClass = keyof typeof CLASSES;

/** [n° du Pokémon, niveau], puis l'objet tenu et les attaques imposées s'il y en a. */
export type MemberSrc = [number, number] | [number, number, string] | [number, number, string | null, string[]];

const lines = (text: string | string[]): string[] => (Array.isArray(text) ? text : [text]);

/** Dresseur nouveau (route, donjon, arène) : signalé dans docs/phase-6-nouveautes.md. */
export function trainer(
  id: string,
  cls: TrainerClass,
  name: string,
  team: MemberSrc[],
  intro: string | string[],
  defeat: string | string[],
  after: string | string[],
): TrainerData {
  return {
    id,
    title: CLASSES[cls].title,
    name,
    payout: CLASSES[cls].payout,
    ai: 'trainer',
    team: team.map(([species, level, heldItem, moves]) => ({ species, level, heldItem: heldItem ?? null, ...(moves ? { moves } : {}) })),
    items: [],
    hasBracelet: false,
    hasAmplifier: false,
    intro: lines(intro),
    defeat: lines(defeat),
    after: lines(after),
    reward: null,
    requires: [],
    source: 'new',
  };
}

export interface BossOptions {
  items: Array<{ itemId: string; count: number }>;
  bracelet?: boolean;
  reward?: TrainerData['reward'];
  requires?: string[];
}

/** Champion d'Arène, Conseil 4 ou Maître : équipe de l'onglet Dresseurs du tableur. */
export function boss(
  id: string,
  cls: 'champion' | 'championne' | 'conseil' | 'maitre',
  name: string,
  team: MemberSrc[],
  options: BossOptions,
  intro: string | string[],
  defeat: string | string[],
  after: string | string[],
): TrainerData {
  return {
    ...trainer(id, cls, name, team, intro, defeat, after),
    ai: 'champion',
    items: options.items,
    hasBracelet: options.bracelet ?? false,
    reward: options.reward ?? null,
    requires: options.requires ?? [],
    source: 'spreadsheet',
  };
}
