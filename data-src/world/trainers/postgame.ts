/**
 * Dresseurs du post-game.
 *
 * Bible et cahier des charges : Tournée des Champions (équipes de 6, niveaux 60 à 70, attaques
 * optimisées, un Éveil quand c'est possible, une fois par jour réel) ; Ligue revanche (niveaux 70 à 75) ;
 * Maître de la Tour Aurore (49e combat d'affilée, avec un Éveil) ; Orion (équipe imposée, niveaux 80 à 85).
 * Tableur : équipe de Léo (revanche hebdomadaire, niveau 72 avec son starter Éveillé) et celle d'Orion.
 *
 * Nouveau (signalé dans docs/post-game-nouveautes.md) : la composition des équipes de la Tournée, de la
 * Ligue revanche et du Maître de la Tour, leurs attaques, les niveaux exacts, les objets de soin de l'IA,
 * les natures et EV d'Orion, et la réserve d'où sortent ses équipes de revanche.
 *
 * Éveils de la Tournée : Ivan Ohm et Samira n'en ont pas (aucune Méga n'est de type Électrik ou Sol). Hilda éveille
 * Flagadoss, qui n'est pas de type Glace mais apprend le Trait de Givre. Bastien n'en a pas non plus
 * (la seule forme Combat est celle de Mewtwo).
 * Les répliques sont dans data-src/dialogues/trainers.json.
 */
import type { TeamPool, TrainerData, TrainerMemberData } from '../../../src/data/schema';
import { trainer, type MemberSrc, type TrainerClass } from './define';

const RESTORE = (count: number) => [{ itemId: 'full_restore', count }];

/** Combat du post-game : IA de champion, équipe et attaques imposées. */
function challenge(
  id: string,
  cls: TrainerClass,
  name: string,
  team: MemberSrc[],
  opts: { period?: TrainerData['period']; items?: TrainerData['items']; source?: TrainerData['source']; requires?: string[] } = {},
): TrainerData {
  return {
    ...trainer(id, cls, name, team, [], [], []),
    ai: 'champion',
    items: opts.items ?? [],
    hasBracelet: team.some((m) => typeof m[2] === 'string'),
    requires: opts.requires ?? [],
    source: opts.source ?? 'new',
    ...(opts.period ? { period: opts.period } : {}),
  };
}

const tour = (id: string, cls: 'champion' | 'championne', name: string, team: MemberSrc[]): TrainerData =>
  challenge(id, cls, name, team, { period: 'day', items: RESTORE(1) });

/** Tournée des Champions, dans l'ordre des arènes : l'as passe du niveau 65 au niveau 70. */
export const TOUR_TRAINERS: TrainerData[] = [
  tour('tour-gaspard', 'champion', 'Gaspard', [
    [95, 60, null, ['flint_blade', 'major_quake', 'iron_mace', 'mass_slam']],
    [141, 61, null, ['flint_blade', 'undertow_strike', 'heavy_pincer', 'dusk_blade']],
    [139, 62, null, ['abyss_cannon', 'prism_shards', 'frost_bolt', 'nap']],
    [112, 63, null, ['major_quake', 'flint_blade', 'mass_slam', 'numbing_field']],
    [76, 64, null, ['shattering_fist', 'flint_blade', 'major_quake', 'mass_slam']],
    [142, 65, 'gem_fossifly', ['flint_blade', 'crushing_jaw', 'wing_beat', 'major_quake']],
  ]),
  tour('tour-mila', 'championne', 'Mila', [
    [45, 60, null, ['petal_whirl', 'toxic_deluge', 'stardust', 'slumber_pollen']],
    [114, 61, null, ['bramble_strike', 'mass_slam', 'creeping_venom', 'nap']],
    [71, 62, null, ['chloro_beam', 'toxic_deluge', 'great_sap', 'stiff_spores']],
    [47, 63, null, ['bramble_strike', 'razor_elytra', 'clean_cut', 'slumber_pollen']],
    [103, 64, null, ['psychokinesis', 'great_sap', 'slumber_pollen', 'dream_feast']],
    [3, 66, 'gem_moundbrock', ['chloro_beam', 'toxic_deluge', 'major_quake', 'hungry_seed']],
  ]),
  tour('tour-nerea', 'championne', 'Néréa', [
    [121, 61, null, ['abyss_cannon', 'psychokinesis', 'electric_arc', 'frost_bolt']],
    [62, 62, null, ['undertow_strike', 'shattering_fist', 'major_quake', 'spiral_gaze']],
    [73, 62, null, ['abyss_cannon', 'toxic_deluge', 'frost_bolt', 'creeping_venom']],
    [99, 63, null, ['undertow_strike', 'heavy_pincer', 'iron_mace', 'war_dance']],
    [130, 64, null, ['undertow_strike', 'crushing_jaw', 'mass_slam', 'war_dance']],
    [9, 66, 'gem_diveropus', ['abyss_cannon', 'brass_salvo', 'frost_bolt', 'sinister_wave']],
  ]),
  tour('tour-ivan-ohm', 'champion', 'Ivan Ohm', [
    [101, 62, null, ['electric_arc', 'shard_rain', 'numbing_field', 'prism_screen']],
    [82, 63, null, ['electric_arc', 'brass_salvo', 'shard_rain', 'numbing_field']],
    [137, 63, null, ['electric_arc', 'triple_prism', 'psychokinesis', 'second_wind']],
    [26, 64, null, ['electric_arc', 'stardust', 'shard_rain', 'numbing_field']],
    [135, 65, null, ['electric_arc', 'spectral_orb', 'shard_rain', 'numbing_field']],
    [125, 67, null, ['electric_arc', 'psychokinesis', 'shattering_fist', 'numbing_field']],
  ]),
  tour('tour-samira', 'championne', 'Samira', [
    [51, 63, null, ['major_quake', 'all_out_rush', 'rockfall', 'creeping_venom']],
    [28, 64, null, ['major_quake', 'venom_point', 'flint_blade', 'war_dance']],
    [105, 64, null, ['major_quake', 'shattering_fist', 'rockfall', 'war_dance']],
    [31, 65, null, ['major_quake', 'venom_point', 'crushing_jaw', 'rockfall']],
    [112, 66, null, ['major_quake', 'flint_blade', 'mass_slam', 'numbing_field']],
    [34, 68, null, ['major_quake', 'venom_point', 'mass_slam', 'rockfall']],
  ]),
  tour('tour-ignace', 'champion', 'Ignace', [
    [38, 64, null, ['ardent_breath', 'psychokinesis', 'spectral_orb', 'great_sap']],
    [78, 65, null, ['searing_charge', 'all_out_rush', 'ember_ring', 'streamline']],
    [136, 65, null, ['searing_charge', 'mass_slam', 'creeping_venom', 'war_dance']],
    [126, 66, null, ['ardent_breath', 'psychokinesis', 'shattering_fist', 'rockfall']],
    [59, 67, null, ['conflagration', 'crushing_jaw', 'major_quake', 'scorching_sky']],
    [6, 69, 'gem_pyroram_solar', ['ardent_breath', 'chloro_beam', 'wing_beat', 'major_quake']],
  ]),
  tour('tour-hilda', 'championne', 'Hilda', [
    [87, 65, null, ['frost_bolt', 'tide_pulse', 'mass_slam', 'nap']],
    [143, 66, null, ['frost_claws', 'mass_slam', 'major_quake', 'nap']],
    [124, 67, null, ['frost_bolt', 'psychokinesis', 'spectral_orb', 'dreamy_kiss']],
    [91, 67, null, ['frost_claws', 'abyss_cannon', 'mass_slam', 'nap']],
    [80, 69, 'gem_pearlmit', ['tide_pulse', 'psychokinesis', 'frost_bolt', 'nap']],
    [131, 70, null, ['frost_bolt', 'abyss_cannon', 'electric_arc', 'nap']],
  ]),
  tour('tour-elio', 'champion', 'Elio', [
    [80, 65, null, ['psychokinesis', 'tide_pulse', 'frost_bolt', 'nap']],
    [122, 66, null, ['psychokinesis', 'stardust', 'electric_arc', 'spiral_gaze']],
    [121, 67, null, ['psychokinesis', 'abyss_cannon', 'frost_bolt', 'electric_arc']],
    [103, 68, null, ['psychokinesis', 'great_sap', 'slumber_pollen', 'dream_feast']],
    [97, 68, null, ['psychokinesis', 'spectral_orb', 'scheme', 'spiral_gaze']],
    [65, 70, 'gem_hareacle', ['psychokinesis', 'stardust', 'shard_rain', 'second_wind']],
  ]),
];

/** Ligue revanche : mêmes membres, mêmes salles, niveaux 70 à 75. */
export const LEAGUE_REMATCH_TRAINERS: TrainerData[] = [
  challenge('ligue2-vipera', 'conseil', 'Vipéra', [
    [89, 70, null, ['venom_point', 'crushing_jaw', 'major_quake', 'liquid_body']],
    [31, 70, null, ['venom_point', 'major_quake', 'crushing_jaw', 'rockfall']],
    [34, 71, null, ['major_quake', 'venom_point', 'all_out_rush', 'rockfall']],
    [110, 71, null, ['toxic_deluge', 'sinister_wave', 'spectral_orb', 'creeping_venom']],
    [15, 72, 'gem_pincerwig', ['razor_elytra', 'venom_point', 'crushing_jaw', 'war_dance']],
  ], { items: RESTORE(2) }),
  challenge('ligue2-bastien', 'conseil', 'Bastien', [
    [106, 70, null, ['martial_leap', 'major_quake', 'rockfall', 'afterimages']],
    [107, 71, null, ['shattering_fist', 'frost_claws', 'volt_strike', 'martial_focus']],
    [57, 71, null, ['shattering_fist', 'crushing_jaw', 'major_quake', 'rockfall']],
    [62, 72, null, ['shattering_fist', 'undertow_strike', 'major_quake', 'spiral_gaze']],
    [68, 73, null, ['shattering_fist', 'major_quake', 'rockfall', 'martial_focus']],
  ], { items: RESTORE(2), requires: ['ligue2-vipera'] }),
  challenge('ligue2-octavia', 'conseil', 'Octavia', [
    [42, 71, null, ['venom_point', 'piercing_dive', 'crushing_jaw', 'misleading_halo']],
    [93, 71, null, ['spectral_orb', 'toxic_deluge', 'grave_talons', 'spiral_gaze']],
    [97, 72, null, ['spectral_orb', 'psychokinesis', 'scheme', 'spiral_gaze']],
    [94, 72, null, ['spectral_orb', 'toxic_deluge', 'electric_arc', 'spiral_gaze']],
    [94, 73, 'gem_miasmire', ['spectral_orb', 'sinister_wave', 'spiral_gaze', 'dream_feast']],
  ], { items: RESTORE(2), requires: ['ligue2-bastien'] }),
  challenge('ligue2-azur', 'conseil', 'Azur', [
    [117, 71, null, ['abyss_cannon', 'aurora_breath', 'frost_bolt', 'dragon_rite']],
    [142, 72, null, ['flint_blade', 'crushing_jaw', 'major_quake', 'wing_beat']],
    [6, 73, null, ['forge_hammer', 'major_quake', 'scale_talons', 'war_dance']],
    [149, 74, null, ['aurora_breath', 'conflagration', 'frost_bolt', 'electric_arc']],
    [130, 74, 'gem_abysspike', ['undertow_strike', 'crushing_jaw', 'mass_slam', 'war_dance']],
  ], { items: RESTORE(2), requires: ['ligue2-octavia'] }),
  challenge('ligue2-valerian', 'maitre', 'Valérian', [
    [128, 73, null, ['all_out_rush', 'shattering_fist', 'major_quake', 'war_dance']],
    [134, 73, null, ['abyss_cannon', 'frost_bolt', 'spectral_orb', 'nap']],
    [112, 74, null, ['major_quake', 'flint_blade', 'mass_slam', 'numbing_field']],
    [131, 74, null, ['frost_bolt', 'abyss_cannon', 'electric_arc', 'psychokinesis']],
    [149, 74, null, ['aurora_breath', 'frost_bolt', 'electric_arc', 'conflagration']],
    [115, 75, 'gem_mopossum', ['mass_slam', 'shattering_fist', 'major_quake', 'second_wind']],
  ], { items: RESTORE(2), requires: ['ligue2-azur'] }),
];

/** Léo, une fois par semaine à Clairpré (tableur : « Léo revanche hebdomadaire »). */
const LEO_STARTER: Record<number, { gem: string; moves: string[] }> = {
  1: { gem: 'gem_moundbrock', moves: ['chloro_beam', 'toxic_deluge', 'major_quake', 'hungry_seed'] },
  4: { gem: 'gem_pyroram_forge', moves: ['forge_hammer', 'major_quake', 'scale_talons', 'war_dance'] },
  7: { gem: 'gem_diveropus', moves: ['abyss_cannon', 'brass_salvo', 'frost_bolt', 'sinister_wave'] },
};

export const LEO_REMATCH: TrainerData[] = [1, 4, 7].map((s) =>
  challenge(`leo-8-s${s}`, 'rival', 'Léo', [
    [18, 70, null, ['piercing_dive', 'mass_slam', 'creeping_venom', 'streamline']],
    [65, 70, null, ['psychokinesis', 'stardust', 'shard_rain', 'second_wind']],
    [128, 70, null, ['all_out_rush', 'shattering_fist', 'major_quake', 'rockfall']],
    [103, 70, null, ['psychokinesis', 'great_sap', 'slumber_pollen', 'dream_feast']],
    [101, 70, null, ['electric_arc', 'shard_rain', 'numbing_field', 'sky_bolt']],
    [s + 2, 72, LEO_STARTER[s]!.gem, LEO_STARTER[s]!.moves],
  ], { period: 'week', items: RESTORE(1), source: 'spreadsheet' }),
);

/** 49e combat d'affilée de la Tour Aurore. Personne d'autre n'éveille Roucarnage. */
export const TOWER_MASTER: TrainerData = {
  ...challenge('maitre-tour', 'maitreTour', '', [
    [121, 50, null, ['abyss_cannon', 'psychokinesis', 'electric_arc', 'frost_bolt']],
    [143, 50, null, ['mass_slam', 'major_quake', 'frost_claws', 'nap']],
    [82, 50, null, ['electric_arc', 'brass_salvo', 'numbing_field', 'shard_rain']],
    [149, 50, null, ['aurora_breath', 'frost_bolt', 'electric_arc', 'conflagration']],
    [18, 50, 'gem_highsoar', ['piercing_dive', 'mass_slam', 'triple_prism', 'streamline']],
  ]),
  portrait: 'maitre-tour',
};
TOWER_MASTER.team = TOWER_MASTER.team.map((m) => ({ ...m, ivs: 31 }));

// --- Orion --------------------------------------------------------------------------------------

type Role = 'physical' | 'special' | 'bulkyPhysical' | 'bulkySpecial' | 'mixed';

/** Natures et EV optimisés (nouveau, signalé) : 252 dans deux stats, 6 dans une troisième. */
const ROLES: Record<Role, Pick<TrainerMemberData, 'nature' | 'evs'>> = {
  physical: { nature: 'brawler', evs: { atk: 252, spe: 252, hp: 6 } },
  special: { nature: 'studious', evs: { spa: 252, spe: 252, hp: 6 } },
  bulkyPhysical: { nature: 'brawler', evs: { hp: 252, atk: 252, spd: 6 } },
  bulkySpecial: { nature: 'studious', evs: { hp: 252, spa: 252, spd: 6 } },
  // Frappe des deux côtés : la baisse va à la Défense, pas à une stat offensive.
  mixed: { nature: 'dreamy', evs: { spa: 252, spe: 252, atk: 6 } },
};

const orionMember = (species: number, level: number, role: Role, moves: string[], heldItem: string | null = null): TrainerMemberData => ({
  species,
  level,
  heldItem,
  moves,
  ivs: 31,
  ...ROLES[role],
});

/**
 * L'équipe du sommet (cahier des charges, attaques traduites) :
 * Laser Glace → Trait de Givre, Surf → Déferlante, Tonnerre → Arc Électrique, Repos → Sieste,
 * Plaquage → Charge Massive, Séisme → Secousse Majeure, Damoclès → Élan Total, Déflagration → Embrasement,
 * Morsure → Croc Sournois, Agilité → Aérodynamisme, Psyko → Psychokinésie, Hypnose → Regard Spiralé,
 * Dévorêve → Festin Onirique, Ultralaser → Rayon Absolu, Blizzard → Tempête Blanche, Tranche → Taille Nette,
 * Danse Lames → Danse Guerrière.
 */
const ORION_TEAM: TrainerMemberData[] = [
  orionMember(131, 80, 'bulkySpecial', ['frost_bolt', 'breaker_wave', 'electric_arc', 'nap']),
  orionMember(143, 82, 'bulkyPhysical', ['mass_slam', 'major_quake', 'all_out_rush', 'nap']),
  orionMember(59, 82, 'mixed', ['conflagration', 'all_out_rush', 'sly_fang', 'streamline']),
  orionMember(94, 83, 'special', ['psychokinesis', 'electric_arc', 'spiral_gaze', 'dream_feast']),
  orionMember(149, 84, 'mixed', ['absolute_ray', 'major_quake', 'whiteout', 'streamline']),
  {
    ...orionMember(6, 85, 'physical', ['conflagration', 'major_quake', 'clean_cut', 'war_dance'], 'gem_pyroram_forge'),
    // Il garde l'Embrasement : la baisse va à la Défense.
    nature: 'fiery',
  },
];

/**
 * Réserve des revanches : à chaque fois, son partenaire et cinq autres tirés d'ici, jamais les mêmes
 * que la fois précédente (src/core/world/drawn-team.ts). Niveaux de la fourchette du sommet (80 à 84).
 */
const ORION_POOL: TeamPool = {
  size: 5,
  members: [
    ...ORION_TEAM.slice(0, 5),
    orionMember(3, 82, 'bulkySpecial', ['chloro_beam', 'toxic_deluge', 'major_quake', 'hungry_seed']),
    orionMember(9, 82, 'bulkySpecial', ['abyss_cannon', 'brass_salvo', 'frost_bolt', 'sinister_wave']),
    orionMember(65, 83, 'special', ['psychokinesis', 'stardust', 'shard_rain', 'second_wind']),
    orionMember(68, 82, 'bulkyPhysical', ['shattering_fist', 'major_quake', 'rockfall', 'martial_focus']),
    orionMember(82, 81, 'bulkySpecial', ['electric_arc', 'brass_salvo', 'shard_rain', 'numbing_field']),
    orionMember(103, 82, 'bulkySpecial', ['psychokinesis', 'great_sap', 'slumber_pollen', 'dream_feast']),
    orionMember(112, 83, 'bulkyPhysical', ['major_quake', 'flint_blade', 'mass_slam', 'numbing_field']),
    orionMember(121, 83, 'special', ['abyss_cannon', 'psychokinesis', 'electric_arc', 'frost_bolt']),
    orionMember(123, 82, 'physical', ['razor_elytra', 'wing_beat', 'dusk_blade', 'war_dance']),
    orionMember(130, 84, 'physical', ['undertow_strike', 'crushing_jaw', 'mass_slam', 'war_dance']),
    orionMember(142, 83, 'physical', ['flint_blade', 'crushing_jaw', 'major_quake', 'wing_beat']),
  ],
  // Le partenaire de toujours : une fois sur deux, il devient Méga-Dracaufeu Y.
  last: [ORION_TEAM[5]!, orionMember(6, 85, 'special', ['ardent_breath', 'chloro_beam', 'major_quake', 'scorching_sky'], 'gem_pyroram_solar')],
};

const orion = (id: string, extra: Partial<TrainerData>): TrainerData => ({
  ...trainer(id, 'orion', 'Orion', [], [], [], []),
  ai: 'perfect',
  team: ORION_TEAM,
  hasBracelet: true,
  music: 'battle-orion',
  ...extra,
});

export const ORION_TRAINERS: TrainerData[] = [
  // Le Badge Zénith n'est pas une récompense de combat : la scène pg-orion le remet, après le lever du soleil.
  orion('orion', { source: 'spreadsheet' }),
  // Au Plateau Aurore : le thème du sommet ne sert que pour le combat du sommet (cahier des charges).
  orion('orion-revanche', { period: 'week', music: 'battle-champion', pool: ORION_POOL }),
];

export const POSTGAME_TRAINERS: TrainerData[] = [...TOUR_TRAINERS, ...LEAGUE_REMATCH_TRAINERS, ...LEO_REMATCH, TOWER_MASTER, ...ORION_TRAINERS];

/** Champions d'Arène → combat de la Tournée (ajouté à leurs données dans trainers/index.ts). */
export const TOUR_OF: Record<string, string> = Object.fromEntries(TOUR_TRAINERS.map((t) => [t.id.replace(/^tour-/, ''), t.id]));
