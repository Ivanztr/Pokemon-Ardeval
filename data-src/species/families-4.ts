/** Pokémon n° 106 à 132. */
import { family, lvl, sp, stone } from './define';

export const FAMILIES_4 = [
  // --- 106 · Kicklee (sans évolution) --------------------------------------------
  family({
    key: 'hitmonlee',
    growth: 'medium_fast',
    machineTypes: ['normal', 'ground', 'rock'],
    learnset: [
      [1, 'chop'], [1, 'twin_strike'], [7, 'meditation'], [13, 'steady_breath'],
      [19, 'martial_focus'], [25, 'martial_leap'], [31, 'afterimages'], [37, 'brutal_throw'],
      [43, 'sky_knee'], [49, 'rampage'],
    ],
    species: [
      sp(106, 'hitmonlee', 'Kicklee', 'Hitmonlee', ['fighting'], [50, 120, 53, 35, 110, 87], 1.5, 49.8,
        "Ses jambes s'allongent comme des ressorts au moment de frapper. Après le combat, il les masse longuement.",
        { catchRate: 45 }),
    ],
  }),

  // --- 107 · Tygnon (sans évolution) -----------------------------------------------
  family({
    key: 'hitmonchan',
    growth: 'medium_fast',
    machineTypes: ['normal', 'ice', 'electric', 'fire', 'rock'],
    learnset: [
      [1, 'chop'], [1, 'flurry'], [7, 'flash_leap'], [13, 'steady_breath'],
      [19, 'volt_strike'], [25, 'frost_claws'], [31, 'shattering_fist'], [37, 'backlash'],
      [43, 'forge_hammer'], [49, 'martial_focus'],
    ],
    species: [
      sp(107, 'hitmonchan', 'Tygnon', 'Hitmonchan', ['fighting'], [50, 105, 79, 35, 110, 76], 1.4, 50.2,
        "Ses coups de poing fendent l'air si vite qu'ils brûlent la peau. Toutes les trois minutes, il s'accorde une pause.",
        { catchRate: 45 }),
    ],
  }),

  // --- 108 · Excelangue (sans évolution) ---------------------------------------------
  family({
    key: 'lickitung',
    growth: 'medium_fast',
    machineTypes: ['water', 'ice', 'ground', 'fire', 'electric', 'ghost'],
    field: ['breaker_wave', 'push', 'reap'],
    learnset: [
      [1, 'spectral_touch'], [1, 'stiffen'], [7, 'shrill_whistle'], [13, 'coil_wrap'],
      [19, 'seal_lock'], [25, 'mass_slam'], [31, 'screech'], [37, 'second_wind'],
      [43, 'slow_retort'], [49, 'all_out_rush'],
    ],
    species: [
      sp(108, 'lickitung', 'Excelangue', 'Lickitung', ['normal'], [90, 55, 75, 60, 75, 30], 1.2, 65.5,
        "Sa langue fait deux fois sa taille et lui sert de main. Il goûte à tout ce qu'il ne connaît pas, promeneurs compris.",
        { catchRate: 45 }),
    ],
  }),

  // --- 109-110 · Smogo ------------------------------------------------------------------
  family({
    key: 'koffing',
    growth: 'medium_fast',
    machineTypes: ['normal', 'dark', 'ghost', 'fire', 'electric'],
    machinesExtra: ['DT33'],
    learnset: [
      [1, 'shoulder_bash'], [1, 'noxious_gas'], [5, 'acrid_cloud'], [10, 'heat_mirage'],
      [15, 'acid_spit'], [20, 'toxic_ooze'], [26, 'implosion'], [32, 'creeping_venom'],
      [38, 'neutral_mist'], [44, 'toxic_deluge'], [50, 'sinister_wave'],
    ],
    species: [
      sp(109, 'koffing', 'Smogo', 'Koffing', ['poison'], [40, 65, 95, 60, 45, 35], 0.6, 1.0,
        "Une fine enveloppe remplie de gaz toxiques. Plus l'air est pollué, plus il est gros : il adore la zone industrielle.",
        { evo: [lvl(110, 35)] }),
      sp(110, 'weezing', 'Smogogo', 'Weezing', ['poison'], [65, 90, 120, 85, 70, 60], 1.2, 9.5,
        "Deux Smogo collés l'un à l'autre qui mélangent leurs gaz. Quand l'un gonfle, l'autre se dégonfle aussitôt."),
    ],
  }),

  // --- 111-112 · Rhinocorne -----------------------------------------------------------------
  family({
    key: 'rhyhorn',
    growth: 'slow',
    machineTypes: ['normal', 'ice', 'fighting', 'electric', 'fire', 'water'],
    machinesExtra: ['DT05', 'DT24'],
    learnset: [
      [1, 'shoulder_bash'], [1, 'stiffen'], [6, 'dust_eyes'], [12, 'ram_brow'],
      [18, 'stone_toss'], [24, 'rockfall'], [30, 'rush'], [36, 'burrow'],
      [42, 'all_out_rush'], [48, 'major_quake'], [54, 'flint_blade'],
    ],
    species: [
      sp(111, 'rhyhorn', 'Rhinocorne', 'Rhyhorn', ['ground', 'rock'], [80, 85, 95, 30, 30, 25], 1.0, 115.0,
        "Il ne sait courir qu'en ligne droite. En chemin, il oublie presque toujours pourquoi il s'est mis à charger.",
        { evo: [lvl(112, 42)] }),
      sp(112, 'rhydon', 'Rhinoféros', 'Rhydon', ['ground', 'rock'], [105, 130, 120, 45, 45, 40], 1.9, 120.0,
        "Sa corne tourne comme une foreuse et perce la roche. Sa peau épaisse lui permet de se baigner près de la lave."),
    ],
  }),

  // --- 113 · Leveinard (sans évolution) --------------------------------------------------------
  family({
    key: 'chansey',
    growth: 'fast',
    machineTypes: ['fairy', 'psychic', 'water', 'ice', 'electric', 'fire', 'grass'],
    learnset: [
      [1, 'shoulder_bash'], [1, 'cute_squeak'], [6, 'second_wind'], [12, 'nursery_rhyme'],
      [18, 'twin_strike'], [24, 'moon_dew'], [30, 'clear_chime'], [36, 'stiffen'],
      [42, 'prism_screen'], [48, 'all_out_rush'],
    ],
    species: [
      sp(113, 'chansey', 'Leveinard', 'Chansey', ['normal'], [250, 5, 5, 35, 105, 50], 1.1, 34.6,
        "Elle partage son œuf avec ceux qui souffrent. Très rare, elle apporterait le bonheur à qui gagne sa confiance.",
        { catchRate: 30 }),
    ],
  }),

  // --- 114 · Saquedeneu (sans évolution) ------------------------------------------------------------
  family({
    key: 'tangela',
    growth: 'medium_fast',
    machineTypes: ['normal'],
    learnset: [
      [1, 'lash_vine'], [1, 'coil_wrap'], [7, 'venom_spores'], [13, 'stiff_spores'],
      [19, 'great_sap'], [25, 'slumber_pollen'], [31, 'mass_slam'], [37, 'rising_sap'],
      [43, 'bramble_strike'], [49, 'chloro_beam'],
    ],
    species: [
      sp(114, 'tangela', 'Saquedeneu', 'Tangela', ['grass'], [65, 55, 115, 100, 40, 60], 1.0, 35.0,
        "On n'a jamais vu ce qui se cache sous ses lianes bleues. Elles repoussent sans cesse et s'accrochent à tout ce qui passe.",
        { catchRate: 45 }),
    ],
  }),

  // --- 115 · Kangourex (sans évolution) -----------------------------------------------------------------
  family({
    key: 'kangaskhan',
    growth: 'medium_fast',
    machineTypes: ['ground', 'fighting', 'water', 'ice', 'electric', 'fire', 'rock', 'dark'],
    field: ['breaker_wave', 'push', 'reap'],
    learnset: [
      [1, 'flurry'], [1, 'cute_squeak'], [7, 'sly_fang'], [13, 'twin_strike'],
      [19, 'grudge_strike'], [25, 'mass_slam'], [31, 'screech'], [37, 'shattering_fist'],
      [43, 'second_wind'], [49, 'all_out_rush'],
    ],
    species: [
      sp(115, 'kangaskhan', 'Kangourex', 'Kangaskhan', ['normal'], [105, 95, 80, 40, 80, 90], 2.2, 80.0,
        "Son petit ne quitte sa poche qu'à trois ans. Même blessée, elle ne recule pas tant qu'il n'est pas en sécurité.",
        { catchRate: 45 }),
    ],
  }),

  // --- 116-117 · Hypotrempe --------------------------------------------------------------------------------
  family({
    key: 'horsea',
    growth: 'medium_fast',
    machineTypes: ['normal', 'ice', 'dragon'],
    learnset: [
      [1, 'shoulder_bash'], [1, 'squirt'], [5, 'ink_cloud'], [10, 'tide_pulse'],
      [15, 'steady_breath'], [21, 'ancestral_ire'], [27, 'streamline'], [33, 'dragon_rite', 2],
      [39, 'abyss_cannon'], [45, 'aurora_breath', 2],
    ],
    species: [
      sp(116, 'horsea', 'Hypotrempe', 'Horsea', ['water'], [30, 40, 70, 70, 25, 60], 0.4, 8.0,
        "Il s'accroche au corail par la queue pour ne pas être emporté. Il abat les insectes d'un jet d'encre bien visé.",
        { evo: [lvl(117, 32)] }),
      sp(117, 'seadra', 'Hypocéan', 'Seadra', ['water'], [55, 65, 95, 95, 45, 85], 1.2, 25.0,
        "Ses nageoires pointues piquent et engourdissent. Il dort entre les coraux de Corallia, sans cesser de battre des nageoires."),
    ],
  }),

  // --- 118-119 · Poissirène -----------------------------------------------------------------------------------
  family({
    key: 'goldeen',
    growth: 'medium_fast',
    machineTypes: ['ice', 'normal'],
    machinesExtra: ['DT05'],
    learnset: [
      [1, 'beak_jab'], [1, 'cute_squeak'], [6, 'squirt'], [11, 'shrill_whistle'],
      [16, 'ram_brow'], [22, 'tide_pulse'], [28, 'undertow_strike'], [34, 'streamline'],
      [40, 'piercing_dive'], [46, 'heavy_clouds'], [52, 'all_out_rush'],
    ],
    species: [
      sp(118, 'goldeen', 'Poissirène', 'Goldeen', ['water'], [45, 67, 60, 35, 50, 63], 0.6, 15.0,
        "Ses nageoires ondulent comme une robe de bal. Derrière ses airs de reine, sa corne peut fendre la vitre d'un aquarium.",
        { evo: [lvl(119, 33)] }),
      sp(119, 'seaking', 'Poissoroy', 'Seaking', ['water'], [80, 92, 65, 65, 80, 68], 1.3, 39.0,
        "Il creuse son nid dans les rochers à coups de corne. À l'automne, il remonte les rivières et les teinte de rouge."),
    ],
  }),

  // --- 120-121 · Stari --------------------------------------------------------------------------------------------
  family({
    key: 'staryu',
    growth: 'slow',
    machineTypes: ['ice', 'electric', 'normal', 'psychic'],
    learnset: [
      [1, 'shoulder_bash'], [1, 'squirt'], [1, 'mind_wave', 2], [6, 'stiffen'],
      [11, 'coil_wrap'], [16, 'second_wind'], [21, 'tide_pulse'], [27, 'shard_rain'],
      [33, 'prism_shards'], [39, 'prism_screen'], [45, 'abyss_cannon'],
    ],
    species: [
      sp(120, 'staryu', 'Stari', 'Staryu', ['water'], [30, 45, 55, 70, 55, 85], 0.8, 34.5,
        "Tant que son cœur rouge brille, ses branches repoussent. Les nuits d'été, il clignote au rythme des étoiles.",
        { evo: [stone(121, 'water_stone')] }),
      sp(121, 'starmie', 'Staross', 'Starmie', ['water', 'psychic'], [60, 75, 85, 100, 85, 115], 1.1, 80.0,
        "Son cœur luit de sept couleurs, comme un joyau. Certains pêcheurs jurent qu'il envoie des messages vers le ciel."),
    ],
  }),

  // --- 122 · M. Mime (sans évolution) ---------------------------------------------------------------------------------
  family({
    key: 'mr_mime',
    growth: 'medium_fast',
    machineTypes: ['normal', 'electric', 'fighting'],
    learnset: [
      [1, 'mind_wave'], [1, 'prism_screen'], [8, 'seal_lock'], [15, 'mirror_wall'],
      [22, 'clear_chime'], [29, 'imitate'], [36, 'spiral_gaze'], [43, 'psychokinesis'],
      [50, 'stardust'],
    ],
    species: [
      sp(122, 'mr_mime', 'M. Mime', 'Mr. Mime', ['psychic', 'fairy'], [40, 45, 65, 100, 120, 90], 1.3, 54.5,
        "À force de mimer un mur, il finit par en créer un vrai. Interrompre son numéro le vexe énormément.",
        { catchRate: 45 }),
    ],
  }),

  // --- 123 · Insécateur (sans évolution) ----------------------------------------------------------------------------------
  family({
    key: 'scyther',
    growth: 'medium_fast',
    machineTypes: ['normal', 'dark'],
    field: ['reap'],
    learnset: [
      [1, 'flash_leap'], [1, 'cute_squeak'], [6, 'steady_breath'], [12, 'mandibles'],
      [18, 'wing_beat'], [24, 'afterimages'], [30, 'clean_cut'], [36, 'razor_elytra'],
      [42, 'war_dance'], [48, 'streamline'], [54, 'dusk_blade'],
    ],
    species: [
      sp(123, 'scyther', 'Insécateur', 'Scyther', ['bug', 'flying'], [70, 110, 80, 55, 80, 105], 1.5, 56.0,
        "Il se déplace si vite qu'on croit en voir plusieurs. Il aiguise ses lames sur les troncs de l'Île Corallia.",
        { catchRate: 45 }),
    ],
  }),

  // --- 124 · Lippoutou (sans évolution) ---------------------------------------------------------------------------------------
  family({
    key: 'jynx',
    growth: 'medium_fast',
    machineTypes: ['normal', 'ghost', 'fighting'],
    learnset: [
      [1, 'spectral_touch'], [1, 'dreamy_kiss'], [7, 'biting_wind'], [13, 'mind_wave'],
      [19, 'polar_beam'], [25, 'frost_claws'], [31, 'psychokinesis'], [37, 'dream_feast'],
      [43, 'frost_bolt'], [49, 'whiteout'],
    ],
    species: [
      sp(124, 'jynx', 'Lippoutou', 'Jynx', ['ice', 'psychic'], [65, 50, 35, 115, 95, 95], 1.4, 40.6,
        "Sa voix ressemble à une chanson dont personne ne comprend les mots. Dans la neige, on se met pourtant à danser avec elle.",
        { catchRate: 45 }),
    ],
  }),

  // --- 125 · Élektek (sans évolution) ---------------------------------------------------------------------------------------------
  family({
    key: 'electabuzz',
    growth: 'medium_fast',
    machineTypes: ['normal', 'fighting', 'psychic'],
    field: ['push'],
    learnset: [
      [1, 'tingle'], [1, 'cute_squeak'], [7, 'flash_leap'], [13, 'numbing_field'],
      [19, 'volt_strike'], [25, 'prism_screen'], [31, 'electric_arc'], [37, 'screech'],
      [43, 'short_circuit'], [49, 'sky_bolt'],
    ],
    species: [
      sp(125, 'electabuzz', 'Élektek', 'Electabuzz', ['electric'], [65, 83, 57, 95, 85, 105], 1.1, 30.0,
        "Des étincelles courent sur sa fourrure et le font luire la nuit. Quand Voltaria est dans le noir, il a encore trop mangé.",
        { catchRate: 45 }),
    ],
  }),

  // --- 126 · Magmar (sans évolution) ---------------------------------------------------------------------------------------------------
  family({
    key: 'magmar',
    growth: 'medium_fast',
    machineTypes: ['normal', 'rock', 'fighting', 'psychic'],
    field: ['push'],
    learnset: [
      [1, 'shoulder_bash'], [1, 'ember_flick'], [6, 'acrid_cloud'], [11, 'heat_mirage'],
      [16, 'misleading_halo'], [22, 'searing_charge'], [28, 'ember_ring'], [35, 'ardent_breath'],
      [41, 'forge_hammer'], [47, 'scorching_sky'], [53, 'conflagration'],
    ],
    species: [
      sp(126, 'magmar', 'Magmar', 'Magmar', ['fire'], [65, 95, 57, 100, 85, 93], 1.3, 44.5,
        "Son corps brûle comme une braise et déforme l'air autour de lui. Pour guérir ses blessures, il se baigne dans la lave.",
        { catchRate: 45 }),
    ],
  }),

  // --- 127 · Scarabrute (sans évolution) ----------------------------------------------------------------------------------------------------
  family({
    key: 'pinsir',
    growth: 'slow',
    machineTypes: ['normal', 'rock', 'ground', 'fighting'],
    machinesExtra: ['DT05'],
    field: ['push', 'reap'],
    learnset: [
      [1, 'mandibles'], [1, 'stiffen'], [6, 'steady_breath'], [12, 'coil_wrap'],
      [18, 'grand_toss'], [24, 'clean_cut'], [30, 'brutal_throw'], [36, 'razor_elytra'],
      [42, 'war_dance'], [48, 'rampage'], [54, 'all_out_rush'],
    ],
    species: [
      sp(127, 'pinsir', 'Scarabrute', 'Pinsir', ['bug'], [65, 125, 100, 55, 70, 85], 1.5, 55.0,
        "Ses cornes serrent leur prise jusqu'à ce qu'elle cède. Le froid l'engourdit : la nuit, il dort sous les feuilles mortes.",
        { catchRate: 45 }),
    ],
  }),

  // --- 128 · Tauros (sans évolution) -----------------------------------------------------------------------------------------------------------
  family({
    key: 'tauros',
    growth: 'slow',
    machineTypes: ['ground', 'rock', 'fire', 'electric', 'ice', 'water', 'fighting'],
    field: ['breaker_wave', 'push'],
    learnset: [
      [1, 'shoulder_bash'], [1, 'clamor'], [7, 'ram_brow'], [13, 'grudge_strike'],
      [19, 'rush'], [25, 'steady_breath'], [31, 'rampage'], [37, 'mass_slam'],
      [43, 'war_dance'], [49, 'all_out_rush'], [55, 'steel_ram'],
    ],
    species: [
      sp(128, 'tauros', 'Tauros', 'Tauros', ['normal'], [75, 100, 95, 40, 70, 110], 1.4, 88.4,
        "Il se fouette de ses trois queues avant de charger. À la Réserve Safari, le troupeau ne s'arrête que contre un arbre.",
        { catchRate: 45 }),
    ],
  }),

  // --- 129-130 · Magicarpe -------------------------------------------------------------------------------------------------------------------------
  family({
    key: 'magikarp',
    growth: 'slow',
    machineTypes: ['dark', 'ice', 'dragon', 'normal', 'fire', 'electric', 'ground'],
    field: ['push'],
    learnset: [
      [1, 'flash_leap'], [15, 'shoulder_bash'], [20, 'sly_fang', 2], [25, 'ancestral_ire', 2],
      [30, 'undertow_strike', 2], [35, 'crushing_jaw', 2], [41, 'abyss_cannon', 2],
      [47, 'heavy_clouds', 2], [52, 'rampage', 2],
    ],
    species: [
      sp(129, 'magikarp', 'Magicarpe', 'Magikarp', ['water'], [20, 10, 55, 15, 20, 80], 0.9, 10.0,
        "Il saute, il éclabousse, et c'est à peu près tout. Les pêcheurs le relâchent en riant, sans savoir ce qu'il deviendra.",
        { evo: [lvl(130, 20)], noMachines: true }),
      sp(130, 'gyarados', 'Léviator', 'Gyarados', ['water', 'flying'], [95, 125, 79, 60, 100, 81], 6.5, 235.0,
        "Quand sa colère éclate, le Lac Miroir se couvre de vagues. Il ne se calme qu'une fois tout détruit autour de lui."),
    ],
  }),

  // --- 131 · Lokhlass (sans évolution) ---------------------------------------------------------------------------------------------------------------
  family({
    key: 'lapras',
    growth: 'slow',
    machineTypes: ['normal', 'psychic', 'electric', 'dragon'],
    machinesExtra: ['DT05'],
    field: ['push'],
    learnset: [
      [1, 'squirt'], [1, 'nursery_rhyme'], [6, 'frost_veil'], [12, 'tide_pulse'],
      [18, 'misleading_halo'], [24, 'mass_slam'], [30, 'polar_beam'], [36, 'neutral_mist'],
      [42, 'frost_bolt'], [48, 'abyss_cannon'], [54, 'whiteout'],
    ],
    species: [
      sp(131, 'lapras', 'Lokhlass', 'Lapras', ['water', 'ice'], [130, 85, 80, 85, 95, 60], 2.5, 220.0,
        "Doux et intelligent, il aime porter les voyageurs sur son dos. Le soir, son chant résonne au-dessus du Lac Miroir.",
        { catchRate: 45 }),
    ],
  }),

  // --- 132 · Métamorph (sans évolution) ------------------------------------------------------------------------------------------------------------------
  family({
    key: 'ditto',
    growth: 'medium_fast',
    learnset: [[1, 'living_reflection']],
    species: [
      sp(132, 'ditto', 'Métamorph', 'Ditto', ['normal'], [48, 48, 48, 48, 48, 48], 0.3, 4.0,
        "Il copie tout ce qu'il voit, jusqu'au moindre détail. Quand on le fait rire, il perd sa forme et redevient une flaque.",
        { noMachines: true }),
    ],
  }),
] as const;
