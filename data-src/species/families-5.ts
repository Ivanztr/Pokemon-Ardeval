/** Pokémon n° 133 à 151, légendaires compris. */
import { family, lvl, sp, stone } from './define';

export const FAMILIES_5 = [
  // --- 133-136 · Évoli (trois évolutions par pierre) --------------------------------
  family({
    key: 'eevee',
    growth: 'medium_fast',
    machineTypes: ['normal', 'ghost'],
    learnset: [
      [1, 'shoulder_bash'], [1, 'cute_squeak'],
      [1, 'tide_pulse', [134]], [1, 'tingle', [135]], [1, 'ember_flick', [136]],
      [8, 'dust_eyes'], [16, 'flash_leap'], [23, 'sly_fang'], [30, 'rush'],
      [30, 'liquid_body', [134]], [30, 'numbing_field', [135]], [30, 'blazing_bite', [136]],
      [37, 'abyss_cannon', [134]], [37, 'electric_arc', [135]], [37, 'searing_charge', [136]],
      [44, 'heavy_clouds', [134]], [44, 'sky_bolt', [135]], [44, 'conflagration', [136]],
    ],
    species: [
      sp(133, 'eevee', 'Évoli', 'Eevee', ['normal'], [55, 55, 50, 45, 65, 55], 0.3, 6.5,
        "Son corps s'adapte à tout, et une simple pierre peut changer son destin. À Fleurville, on en confie un aux dresseurs prometteurs.",
        { evo: [stone(134, 'water_stone'), stone(135, 'thunder_stone'), stone(136, 'fire_stone')], catchRate: 45 }),
      sp(134, 'vaporeon', 'Aquali', 'Vaporeon', ['water'], [130, 65, 60, 110, 95, 65], 1.0, 29.0,
        "Il se fond dans l'eau au point d'y disparaître. Quand ses nageoires frémissent, la pluie arrive dans l'heure.",
        { machinesExtra: ['DT10', 'DT11'] }),
      sp(135, 'jolteon', 'Voltali', 'Jolteon', ['electric'], [65, 65, 60, 110, 95, 130], 0.8, 24.5,
        "Au moindre agacement, son poil se dresse en aiguilles chargées. On entend l'orage gronder quand il respire."),
      sp(136, 'flareon', 'Pyroli', 'Flareon', ['fire'], [65, 130, 60, 95, 110, 65], 0.9, 25.0,
        "Il ébouriffe sa collerette pour se rafraîchir. L'hiver, tout le monde veut dormir contre lui."),
    ],
  }),

  // --- 137 · Porygon (sans évolution) --------------------------------------------------
  family({
    key: 'porygon',
    growth: 'medium_fast',
    machineTypes: ['psychic', 'electric', 'ice', 'ghost', 'grass'],
    learnset: [
      [1, 'shoulder_bash'], [1, 'chroma_shift'], [9, 'mind_wave'], [15, 'streamline'],
      [21, 'tingle'], [27, 'shard_rain'], [33, 'second_wind'], [39, 'triple_prism'],
      [45, 'numbing_field'], [51, 'absolute_ray'],
    ],
    species: [
      sp(137, 'porygon', 'Porygon', 'Porygon', ['normal'], [65, 60, 70, 85, 75, 40], 0.8, 36.5,
        "Fait de lignes de programme, il est né dans les serveurs de Prismatech. Il voyage par les câbles et ne respire jamais.",
        { catchRate: 45 }),
    ],
  }),

  // --- 138-139 · Amonita (fossile) --------------------------------------------------------
  family({
    key: 'omanyte',
    growth: 'medium_fast',
    machineTypes: ['ice', 'normal'],
    learnset: [
      [1, 'coil_wrap'], [1, 'liquid_body'], [6, 'squirt'], [12, 'sly_fang'],
      [18, 'mud_shovel'], [24, 'stone_toss'], [30, 'tide_pulse'], [36, 'prism_shards'],
      [42, 'fossil_echo'], [48, 'rockfall'], [54, 'abyss_cannon'],
    ],
    species: [
      sp(138, 'omanyte', 'Amonita', 'Omanyte', ['rock', 'water'], [35, 40, 100, 90, 55, 35], 0.4, 7.5,
        "Ranimé à partir d'un fossile des Ruines de Dunesol. Il réglait sa profondeur en remplissant d'air sa coquille.",
        { evo: [lvl(139, 40)], catchRate: 45 }),
      sp(139, 'omastar', 'Amonistar', 'Omastar', ['rock', 'water'], [70, 60, 125, 115, 70, 55], 1.0, 35.0,
        "Sa coquille est devenue si lourde qu'il n'arrivait plus à chasser. Ses tentacules, eux, ne lâchaient jamais rien.",
        { catchRate: 45 }),
    ],
  }),

  // --- 140-141 · Kabuto (fossile) ------------------------------------------------------------
  family({
    key: 'kabuto',
    growth: 'medium_fast',
    machineTypes: ['ice', 'normal'],
    field: ['reap'],
    learnset: [
      [1, 'shoulder_bash'], [1, 'stiffen'], [6, 'suction'], [12, 'dust_eyes'],
      [18, 'stone_toss'], [24, 'undertow_strike'], [30, 'clean_cut'], [36, 'rockfall'],
      [42, 'fossil_echo'], [45, 'dusk_blade', 2], [48, 'flint_blade'], [54, 'heavy_pincer'],
    ],
    species: [
      sp(140, 'kabuto', 'Kabuto', 'Kabuto', ['rock', 'water'], [30, 80, 90, 55, 45, 55], 0.5, 11.5,
        "Ranimé à partir d'un fossile des Mines de Roccabrune. Il n'a presque pas changé depuis trois cents millions d'années.",
        { evo: [lvl(141, 40)], catchRate: 45 }),
      sp(141, 'kabutops', 'Kabutops', 'Kabutops', ['rock', 'water'], [60, 115, 105, 65, 70, 80], 1.3, 40.5,
        "Il repliait ses membres pour nager comme une flèche, puis frappait de ses faux. Il commençait à chasser aussi à terre.",
        { catchRate: 45 }),
    ],
  }),

  // --- 142 · Ptéra (fossile, sans évolution) ----------------------------------------------------
  family({
    key: 'aerodactyl',
    growth: 'slow',
    machineTypes: ['ground', 'dragon', 'normal', 'fire', 'dark'],
    learnset: [
      [1, 'wing_beat'], [1, 'clamor'], [8, 'sly_fang'], [15, 'stone_toss'],
      [22, 'shrill_whistle'], [29, 'rockfall'], [36, 'crushing_jaw'], [43, 'fossil_echo'],
      [50, 'flint_blade'], [57, 'sky_plunge'],
    ],
    species: [
      sp(142, 'aerodactyl', 'Ptéra', 'Aerodactyl', ['rock', 'flying'], [80, 105, 65, 60, 75, 130], 1.8, 59.0,
        "Ranimé à partir d'un Vieil Ambre de Dunesol. Ses crocs en dents de scie faisaient de lui le roi du ciel préhistorique.",
        { catchRate: 45 }),
    ],
  }),

  // --- 143 · Ronflex, le dormeur des routes (sans évolution) ----------------------------------------
  family({
    key: 'snorlax',
    growth: 'slow',
    machineTypes: ['ice', 'ground', 'fighting', 'water', 'fire', 'electric', 'psychic', 'dark', 'rock'],
    field: ['breaker_wave', 'push'],
    learnset: [
      [1, 'shoulder_bash'], [1, 'nap'], [6, 'stiffen'], [12, 'blank_mind'],
      [18, 'mass_slam'], [24, 'ram_brow'], [30, 'slow_retort'], [36, 'crushing_jaw'],
      [42, 'frost_claws'], [48, 'all_out_rush'], [54, 'absolute_ray'],
    ],
    species: [
      sp(143, 'snorlax', 'Ronflex', 'Snorlax', ['normal'], [160, 110, 65, 65, 110, 30], 2.1, 460.0,
        "Il mange quatre cents kilos par jour, puis s'endort où il se trouve, même sur une route. Seule une mélodie le réveille.",
        { catchRate: 25 }),
    ],
  }),

  // --- 144-146 · Les trois gardiens des réserves de Prismite ------------------------------------------
  family({
    key: 'articuno',
    growth: 'slow',
    machineTypes: ['normal', 'water'],
    learnset: [
      [1, 'gust_hit'], [1, 'biting_wind'], [10, 'frost_veil'], [20, 'polar_beam'],
      [30, 'blank_mind'], [40, 'frost_bolt'], [50, 'neutral_mist'], [60, 'sky_plunge'],
      [70, 'whiteout'],
    ],
    species: [
      sp(144, 'articuno', 'Artikodin', 'Articuno', ['ice', 'flying'], [90, 85, 100, 95, 125, 85], 1.7, 55.4,
        "La neige se met à tomber partout où il bat des ailes. Il veille sur la réserve de Prismite du Pic Glacé.",
        { rarity: 'legendary' }),
    ],
  }),
  family({
    key: 'zapdos',
    growth: 'slow',
    machineTypes: ['normal'],
    learnset: [
      [1, 'beak_jab'], [1, 'tingle'], [10, 'numbing_field'], [20, 'wing_beat'],
      [30, 'prism_screen'], [40, 'electric_arc'], [50, 'piercing_dive'], [60, 'streamline'],
      [70, 'sky_bolt'],
    ],
    species: [
      sp(145, 'zapdos', 'Électhor', 'Zapdos', ['electric', 'flying'], [90, 90, 85, 125, 90, 100], 1.6, 52.6,
        "Il naît au cœur des orages et la foudre lui rend ses forces. Il veille sur la réserve de Prismite des Pics Orageux.",
        { rarity: 'legendary' }),
    ],
  }),
  family({
    key: 'moltres',
    growth: 'slow',
    machineTypes: ['normal'],
    learnset: [
      [1, 'ember_flick'], [1, 'gust_hit'], [10, 'ember_ring'], [20, 'wing_beat'],
      [30, 'scorching_sky'], [40, 'ardent_breath'], [50, 'streamline'], [60, 'sky_plunge'],
      [70, 'conflagration'],
    ],
    species: [
      sp(146, 'moltres', 'Sulfura', 'Moltres', ['fire', 'flying'], [90, 100, 90, 125, 85, 90], 2.0, 60.0,
        "Chaque battement d'ailes sème une pluie de braises. Il veille sur la réserve de Prismite du Cœur du Volcan.",
        { rarity: 'legendary' }),
    ],
  }),

  // --- 147-149 · Minidraco ---------------------------------------------------------------------------------
  family({
    key: 'dratini',
    growth: 'slow',
    machineTypes: ['water', 'electric', 'ice', 'fire', 'normal'],
    field: ['breaker_wave', 'push'],
    learnset: [
      [1, 'coil_wrap'], [1, 'cute_squeak'], [8, 'numbing_field'], [15, 'ancestral_ire'],
      [22, 'streamline'], [29, 'mass_slam'], [36, 'dragon_rite'], [43, 'scale_talons'],
      [50, 'aurora_breath'], [57, 'wing_beat', 3], [63, 'absolute_ray'],
    ],
    species: [
      sp(147, 'dratini', 'Minidraco', 'Dratini', ['dragon'], [41, 64, 45, 50, 50, 50], 1.8, 3.3,
        "Longtemps, on l'a pris pour une légende du Lac Miroir. Il grandit sans cesse et change de peau plusieurs fois par an.",
        { evo: [lvl(148, 30)], catchRate: 45 }),
      sp(148, 'dragonair', 'Draco', 'Dragonair', ['dragon'], [61, 84, 65, 70, 70, 70], 4.0, 16.5,
        "Les perles de son cou commandent au temps qu'il fait. Quand il s'élève au-dessus du lac, le ciel change de couleur.",
        { evo: [lvl(149, 55)], catchRate: 45 }),
      sp(149, 'dragonite', 'Dracolosse', 'Dragonite', ['dragon', 'flying'], [91, 134, 95, 100, 100, 80], 2.2, 210.0,
        "Il ferait le tour du monde en seize heures. Les marins de Port-Azur racontent qu'il guide les bateaux perdus vers la côte.",
        { catchRate: 45, machinesExtra: ['DT23'] }),
    ],
  }),

  // --- 150 · Mewtwo, créé par le Projet M2 ------------------------------------------------------------------
  family({
    key: 'mewtwo',
    growth: 'slow',
    machineTypes: ['normal', 'fighting', 'ice', 'electric', 'fire', 'water', 'ground', 'rock', 'dark', 'ghost'],
    field: ['push'],
    learnset: [
      [1, 'mind_wave'], [1, 'seal_lock'], [12, 'shard_rain'], [24, 'mental_wall'],
      [36, 'frost_veil'], [48, 'blank_mind'], [57, 'second_wind'], [64, 'psychokinesis'],
      [70, 'sky_knee'], [80, 'dream_feast'],
    ],
    species: [
      sp(150, 'mewtwo', 'Mewtwo', 'Mewtwo', ['psychic'], [106, 110, 90, 154, 90, 130], 2.0, 122.0,
        "Créé en laboratoire à partir des cellules de Mew. Il n'a connu que la colère et la solitude.",
        { rarity: 'legendary' }),
    ],
  }),

  // --- 151 · Mew ------------------------------------------------------------------------------------------------
  family({
    key: 'mew',
    growth: 'medium_slow',
    learnset: [
      [1, 'living_reflection'], [1, 'mind_wave'], [10, 'imitate'], [20, 'whim'],
      [30, 'fossil_echo'], [40, 'psychokinesis'], [50, 'second_wind'], [60, 'scheme'],
      [70, 'blank_mind'],
    ],
    species: [
      sp(151, 'mew', 'Mew', 'Mew', ['psychic'], [100, 100, 100, 100, 100, 100], 0.4, 4.0,
        "Selon la légende, son souffle aurait donné naissance au Prisme Originel. Il dort au cœur du Sanctuaire Originel.",
        { rarity: 'mythical', allMachines: true }),
    ],
  }),
] as const;
