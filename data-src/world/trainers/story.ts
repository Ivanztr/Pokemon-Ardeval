/**
 * Dresseurs de l'histoire (phase 7).
 *
 * Onglet Dresseurs du tableur (équipes et niveaux, noms remplacés par le n° de rôle du Pokémon) :
 * Léo (7 combats ; sa revanche hebdomadaire est dans postgame.ts), Torin, Garde Prismatech, Sabine, Nyx, Kaël,
 * Fontaine, Pr. Aubépine, Mewtwo contrôlé (Éveil Forcé, Gemme Esprit) et le combat bonus de Kaël.
 * « Starter (avantagé) » : Léo prend le starter qui bat celui du joueur ; chaque combat existe donc
 * en trois variantes (leo-3-s1, leo-3-s4, leo-3-s7), choisies par la scène.
 *
 * Nouveau (signalé dans docs/phase-7-nouveautes.md) : les Ombres de la Team Éclipse et deux gardes
 * de Prismatech de plus (équipes tirées des créatures des zones, sous l'as de l'arène suivante),
 * les gains (catégories de define.ts), les objets de soin de l'IA des admins, Kaël et Aubépine.
 * Les répliques sont dans data-src/dialogues/trainers.json.
 */
import type { TrainerData } from '../../../src/data/schema';
import { CLASSES, trainer, type MemberSrc, type TrainerClass } from './define';

const STARTER_GEM: Record<number, string> = { 1: 'gem_moundbrock', 4: 'gem_pyroram_forge', 7: 'gem_diveropus' };

const FIRST_MOVES: Record<number, string[]> = {
  1: ['shoulder_bash', 'cute_squeak'],
  4: ['shoulder_bash', 'cute_squeak'],
  7: ['shoulder_bash', 'cute_squeak'],
};

/** Dresseur de l'histoire : `spreadsheet` si l'équipe vient de l'onglet Dresseurs. */
function story(
  id: string,
  cls: TrainerClass,
  name: string,
  team: MemberSrc[],
  opts: { spreadsheet?: boolean; champion?: boolean; items?: Array<{ itemId: string; count: number }>; bracelet?: boolean; amplifier?: boolean; portrait?: string } = {},
): TrainerData {
  return {
    ...trainer(id, cls, name, team, [], [], []),
    ai: opts.champion ? 'champion' : 'trainer',
    items: opts.items ?? [],
    hasBracelet: opts.bracelet ?? false,
    hasAmplifier: opts.amplifier ?? false,
    payout: CLASSES[cls].payout,
    source: opts.spreadsheet ? 'spreadsheet' : 'new',
    ...(opts.portrait ? { portrait: opts.portrait } : {}),
  };
}

/** Le même dresseur, avec des IV à 0. */
const weakened = (t: TrainerData): TrainerData => ({ ...t, team: t.team.map((m) => ({ ...m, ivs: 0 })) });

/** Les 7 combats de Léo, pour un starter de Léo donné (1, 4 ou 7). */
function leoTeams(s: number): Array<{ id: string; team: MemberSrc[]; bracelet?: boolean; items?: Array<{ itemId: string; count: number }> }> {
  return [
    // Premier duel : Léo ne connaît pas encore l'attaque de son type, super efficace contre le joueur.
    { id: 'leo-1', team: [[s, 5, null, FIRST_MOVES[s]!]] },
    { id: 'leo-2', team: [[16, 12], [63, 11], [s, 14]] },
    { id: 'leo-3', team: [[17, 21], [64, 22], [102, 20], [s + 1, 24]] },
    { id: 'leo-4', team: [[17, 29], [64, 30], [102, 29], [128, 29], [s + 1, 32]] },
    { id: 'leo-5', team: [[18, 39], [65, 40], [128, 39], [102, 38], [s + 2, 42]], items: [{ itemId: 'hyper_potion', count: 1 }] },
    { id: 'leo-6', team: [[18, 49], [65, 50], [128, 49], [103, 49], [101, 48], [s + 2, 52]], items: [{ itemId: 'hyper_potion', count: 2 }] },
    {
      id: 'leo-7',
      team: [[18, 55], [65, 56], [128, 55], [103, 56], [101, 55], [s + 2, 58, STARTER_GEM[s]!]],
      bracelet: true,
      items: [{ itemId: 'full_restore', count: 1 }],
    },
  ];
}

const LEO: TrainerData[] = [1, 4, 7].flatMap((s) =>
  leoTeams(s).map((t) =>
    story(`${t.id}-s${s}`, 'rival', 'Léo', t.team, {
      spreadsheet: true,
      champion: Boolean(t.items),
      items: t.items,
      bracelet: t.bracelet,
    }),
  ),
);

export const STORY_TRAINERS: TrainerData[] = [
  ...LEO,
  // Acte 1 — Ombres (nouveau).
  story('ombre-mines-lino', 'ombre', 'Lino', [[19, 11], [41, 12]]),
  story('ombre-mines-maelle', 'ombre', 'Maëlle', [[23, 12], [109, 12]]),
  story('ombre-foret-arsene', 'ombre', 'Arsène', [[52, 15], [88, 16]]),
  story('ombre-port-azur-noe', 'ombre', 'Noé', [[20, 23], [24, 24]]),
  story('ombre-port-azur-sacha', 'ombre', 'Sacha', [[42, 24], [109, 24]]),
  // Acte 2.
  story('ombre-centrale-tom', 'ombre', 'Tom', [[66, 26], [96, 27]]),
  story('ombre-centrale-lison', 'ombre', 'Lison', [[88, 27], [20, 27]]),
  story('torin-1', 'admin', 'Torin', [[56, 28], [106, 29], [67, 30]], { spreadsheet: true, champion: true, items: [{ itemId: 'super_potion', count: 1 }] }),
  story('garde-siege-hugo', 'garde', 'Hugo', [[100, 27], [81, 27]]),
  story('garde-siege', 'garde', 'Igor', [[81, 28], [15, 30]], { spreadsheet: true, amplifier: true }),
  story('sabine-1', 'admin', 'Sabine', [[109, 32], [88, 32], [42, 34]], { spreadsheet: true, champion: true, items: [{ itemId: 'super_potion', count: 2 }] }),
  story('ombre-cendrecime-basile', 'ombre', 'Basile', [[53, 36], [89, 37]]),
  story('nyx-1', 'admin', 'Nyx', [[92, 36], [93, 37], [93, 38]], { spreadsheet: true, champion: true, items: [{ itemId: 'hyper_potion', count: 1 }] }),
  // Il ne retire son masque qu'après le combat.
  story('kael-1', 'chef', 'Kaël', [[105, 40], [34, 41], [22, 40], [127, 42]], {
    spreadsheet: true,
    champion: true,
    items: [{ itemId: 'hyper_potion', count: 2 }],
    portrait: 'masked',
  }),
  // Acte 3.
  story('ombre-pics-remi', 'ombre', 'Rémi', [[110, 44], [42, 44]]),
  story('sabine-2', 'admin', 'Sabine', [[110, 45], [89, 45], [42, 46], [24, 46]], { spreadsheet: true, champion: true, items: [{ itemId: 'hyper_potion', count: 2 }] }),
  story('ombre-volcan-elsa', 'ombre', 'Elsa', [[24, 44], [57, 45]]),
  story('torin-2', 'admin', 'Torin', [[57, 45], [106, 46], [107, 46], [68, 47]], { spreadsheet: true, champion: true, items: [{ itemId: 'hyper_potion', count: 2 }] }),
  story('ombre-tour-yanis', 'ombre', 'Yanis', [[89, 46], [93, 47]]),
  story('ombre-tour-clara', 'ombre', 'Clara', [[20, 46], [42, 47]]),
  story('garde-tour-marc', 'garde', 'Marc', [[82, 47], [101, 47]]),
  story('fontaine', 'pdg', 'Fontaine', [[82, 48], [101, 48], [53, 49], [80, 50]], {
    spreadsheet: true,
    champion: true,
    amplifier: true,
    items: [{ itemId: 'hyper_potion', count: 2 }],
  }),
  // Acte 4.
  story('aubepine', 'professeure', 'Aubépine', [[137, 66], [101, 66], [110, 67], [97, 67], [82, 68]], {
    spreadsheet: true,
    champion: true,
    items: [{ itemId: 'full_restore', count: 2 }],
  }),
  // Attaques imposées (phase 9) : il est contrôlé, il ne donne pas toute sa puissance. Avec ses attaques de
  // niveau 70 (Psychokinésie, Genou Céleste), il mettait une équipe K.O. une créature par tour.
  // IV à 0 : Méga-Mewtwo Y a 194 d'Attaque Spéciale de base, le combat doit rester gagnable.
  weakened(story('syntherion-controle', 'controle', 'Aubépine', [[150, 70, 'gem_syntherion_mind', ['mind_wave', 'shard_rain', 'seal_lock', 'mental_wall']]], { spreadsheet: true, champion: true, amplifier: true })),
  // Après le générique.
  story('kael-bonus', 'chef', 'Kaël', [[105, 68], [34, 68], [22, 68], [59, 69], [131, 69], [127, 70, 'gem_acridor']], {
    spreadsheet: true,
    champion: true,
    bracelet: true,
    items: [{ itemId: 'full_restore', count: 2 }],
  }),
];
