/** Pokémon n° 72 à 105. */
import { bond, family, lvl, sp, stone } from './define';

export const FAMILIES_3 = [
  // --- 72-73 · Tentacool -------------------------------------------------------
  family({
    key: 'tentacool',
    growth: 'slow',
    machineTypes: ['psychic', 'ice', 'grass'],
    field: ['reap'],
    learnset: [
      [1, 'squirt'], [1, 'venom_sting'], [6, 'shrill_whistle'], [11, 'acid_spit'],
      [16, 'coil_wrap'], [21, 'tide_pulse'], [26, 'toxic_ooze'], [31, 'mental_wall'],
      [36, 'toxic_deluge'], [42, 'abyss_cannon'], [48, 'creeping_venom'],
    ],
    species: [
      sp(72, 'tentacool', 'Tentacool', 'Tentacool', ['water', 'poison'], [40, 40, 35, 50, 100, 70], 0.9, 45.5,
        "Presque transparent, il dérive au gré des courants. Les nageurs de la Route 19 ne le voient souvent que trop tard.",
        { evo: [lvl(73, 30)] }),
      sp(73, 'tentacruel', 'Tentacruel', 'Tentacruel', ['water', 'poison'], [80, 70, 65, 80, 120, 100], 1.6, 55.0,
        "Ses dizaines de tentacules forment un filet dont on ne s'échappe pas. Ses orbes rouges s'allument avant l'attaque."),
    ],
  }),

  // --- 74-76 · Racaillou (évolue par lien) ----------------------------------------
  family({
    key: 'geodude',
    growth: 'medium_slow',
    machineTypes: ['fighting', 'normal', 'fire'],
    machinesExtra: ['DT33'],
    learnset: [
      [1, 'shoulder_bash'], [1, 'stiffen'], [6, 'stone_toss'], [11, 'skipping_stone'],
      [16, 'grudge_strike'], [21, 'rockfall'], [26, 'implosion', 2], [31, 'burrow'],
      [37, 'major_quake'], [42, 'all_out_rush'], [48, 'flint_blade'],
    ],
    species: [
      sp(74, 'geodude', 'Racaillou', 'Geodude', ['rock', 'ground'], [40, 80, 100, 30, 30, 20], 0.4, 20.0,
        "À moitié enterré sur les sentiers de Roccabrune, il passe pour un caillou. Il se fâche quand on lui marche dessus.",
        { evo: [lvl(75, 25)] }),
      sp(75, 'graveler', 'Gravalanch', 'Graveler', ['rock', 'ground'], [55, 95, 115, 45, 45, 35], 1.0, 105.0,
        "Il descend les montagnes en roulant et ne freine pour personne. Il remonte ensuite à pied, en croquant des pierres.",
        { evo: [bond(76)] }),
      sp(76, 'golem', 'Grolem', 'Golem', ['rock', 'ground'], [80, 120, 130, 55, 65, 45], 1.4, 300.0,
        "Une explosion ne raye même pas sa carapace de roche. Une fois par an, il s'en débarrasse pour en former une plus grande."),
    ],
  }),

  // --- 77-78 · Ponyta ---------------------------------------------------------------
  family({
    key: 'ponyta',
    growth: 'medium_fast',
    machineTypes: ['normal', 'grass'],
    machinesExtra: ['DT05'],
    learnset: [
      [1, 'shoulder_bash'], [1, 'cute_squeak'], [6, 'ember_flick'], [11, 'twin_strike'],
      [16, 'flash_leap'], [22, 'searing_charge'], [28, 'ember_ring'], [34, 'rush'],
      [40, 'ardent_breath'], [46, 'streamline'], [52, 'conflagration'],
    ],
    species: [
      sp(77, 'ponyta', 'Ponyta', 'Ponyta', ['fire'], [50, 85, 55, 65, 65, 90], 1.0, 30.0,
        "À la naissance, il tient à peine debout. À force de courir derrière ses parents, il finit par sauter plus haut qu'une maison.",
        { evo: [lvl(78, 40)] }),
      sp(78, 'rapidash', 'Galopa', 'Rapidash', ['fire'], [65, 100, 70, 80, 80, 105], 1.7, 95.0,
        "Sa crinière flamboie quand il s'élance sur les pentes du volcan. Dès qu'il voit quelque chose de rapide, il veut le dépasser."),
    ],
  }),

  // --- 79-80 · Ramoloss ----------------------------------------------------------------
  family({
    key: 'slowpoke',
    growth: 'medium_fast',
    machineTypes: ['normal', 'ground', 'ice', 'fire'],
    field: ['push'],
    learnset: [
      [1, 'shoulder_bash'], [1, 'slow_retort'], [6, 'squirt'], [11, 'cute_squeak'],
      [16, 'mind_wave'], [22, 'tide_pulse'], [28, 'ram_brow'], [34, 'seal_lock'],
      [38, 'blank_mind'], [44, 'psychokinesis'], [50, 'second_wind'],
    ],
    species: [
      sp(79, 'slowpoke', 'Ramoloss', 'Slowpoke', ['water', 'psychic'], [90, 65, 65, 40, 40, 15], 1.2, 36.0,
        "Il pêche avec sa queue et oublie parfois ce qu'il attend. Quand quelque chose mord, il s'en rend compte le soir.",
        { evo: [lvl(80, 37)] }),
      sp(80, 'slowbro', 'Flagadoss', 'Slowbro', ['water', 'psychic'], [95, 75, 110, 100, 80, 30], 1.6, 78.5,
        "Depuis qu'un coquillage lui mord la queue, il se tient debout et réfléchit mieux. Il passe ses journées face à la mer."),
    ],
  }),

  // --- 81-82 · Magnéti --------------------------------------------------------------------
  family({
    key: 'magnemite',
    growth: 'medium_fast',
    machineTypes: ['normal'],
    machinesExtra: ['DT33'],
    learnset: [
      [1, 'shoulder_bash'], [1, 'tingle'], [6, 'dry_wave'], [11, 'numbing_field'],
      [16, 'shrill_whistle'], [21, 'plating'], [27, 'brass_salvo'], [33, 'electric_arc'],
      [39, 'screech'], [45, 'sky_bolt'],
    ],
    species: [
      sp(81, 'magnemite', 'Magnéti', 'Magnemite', ['electric', 'steel'], [25, 35, 70, 95, 55, 45], 0.3, 6.0,
        "Il flotte sans bruit près des lignes de la Centrale de Voltaria et se nourrit de leur courant. Les pannes, c'est souvent lui.",
        { evo: [lvl(82, 30)] }),
      sp(82, 'magneton', 'Magnéton', 'Magneton', ['electric', 'steel'], [50, 60, 95, 120, 70, 70], 1.0, 60.0,
        "Trois Magnéti soudés par leur propre force. Leur champ magnétique affole les boussoles et fait grimper la température."),
    ],
  }),

  // --- 83 · Canarticho (sans évolution) -------------------------------------------------------
  family({
    key: 'farfetchd',
    growth: 'medium_fast',
    machineTypes: ['fighting', 'dark'],
    field: ['reap'],
    learnset: [
      [1, 'beak_jab'], [1, 'dust_eyes'], [7, 'steady_breath'], [13, 'wing_beat'],
      [19, 'clean_cut'], [25, 'afterimages'], [31, 'war_dance'], [37, 'piercing_dive'],
      [43, 'dusk_blade'], [49, 'sky_plunge'],
    ],
    species: [
      sp(83, 'farfetchd', 'Canarticho', "Farfetch'd", ['normal', 'flying'], [52, 90, 55, 58, 62, 60], 0.8, 15.0,
        "Il ne quitte jamais son poireau : c'est son épée, son oreiller et parfois son dîner. Il se bat avec panache pour le garder.",
        { catchRate: 45 }),
    ],
  }),

  // --- 84-85 · Doduo -----------------------------------------------------------------------------
  family({
    key: 'doduo',
    growth: 'medium_fast',
    machineTypes: ['ground', 'dark'],
    learnset: [
      [1, 'beak_jab'], [1, 'cute_squeak'], [5, 'flash_leap'], [10, 'twin_strike'],
      [15, 'wing_beat'], [20, 'steady_breath'], [26, 'rush'], [32, 'piercing_dive'],
      [38, 'streamline'], [44, 'all_out_rush'],
    ],
    species: [
      sp(84, 'doduo', 'Doduo', 'Doduo', ['normal', 'flying'], [35, 85, 45, 35, 35, 75], 1.4, 39.2,
        "Ses deux têtes ne dorment jamais en même temps : l'une monte la garde. Il vole mal, mais court comme personne.",
        { evo: [lvl(85, 31)] }),
      sp(85, 'dodrio', 'Dodrio', 'Dodrio', ['normal', 'flying'], [60, 110, 70, 60, 60, 110], 1.8, 85.2,
        "Joie, tristesse et colère : chaque tête a son caractère. Quand elles se mettent d'accord, rien ne les rattrape."),
    ],
  }),

  // --- 86-87 · Otaria -------------------------------------------------------------------------------
  family({
    key: 'seel',
    growth: 'medium_fast',
    machineTypes: ['normal', 'ice'],
    learnset: [
      [1, 'shoulder_bash'], [1, 'cute_squeak'], [5, 'squirt'], [10, 'biting_wind'],
      [15, 'ram_brow'], [21, 'tide_pulse'], [27, 'frost_veil'], [34, 'polar_beam'],
      [40, 'frost_bolt'], [46, 'neutral_mist'], [52, 'whiteout'],
    ],
    species: [
      sp(86, 'seel', 'Otaria', 'Seel', ['water'], [65, 45, 55, 45, 70, 45], 1.1, 90.0,
        "Plus l'eau est froide, plus il est heureux. Il perce la glace avec la corne de son front pour venir respirer.",
        { evo: [lvl(87, 34)] }),
      sp(87, 'dewgong', 'Lamantine', 'Dewgong', ['water', 'ice'], [90, 70, 80, 70, 95, 70], 1.7, 120.0,
        "Son pelage blanc se confond avec la neige. Sous la banquise, il nage aussi vite qu'un voilier par grand vent."),
    ],
  }),

  // --- 88-89 · Tadmorv ---------------------------------------------------------------------------------
  family({
    key: 'grimer',
    growth: 'medium_fast',
    machineTypes: ['normal', 'dark', 'fire', 'ground', 'electric', 'rock'],
    machinesExtra: ['DT33'],
    learnset: [
      [1, 'shoulder_bash'], [1, 'noxious_gas'], [5, 'stiffen'], [10, 'acid_spit'],
      [15, 'seal_lock'], [20, 'toxic_ooze'], [26, 'liquid_body'], [32, 'screech'],
      [38, 'venom_point'], [44, 'creeping_venom'], [50, 'toxic_deluge'],
    ],
    species: [
      sp(88, 'grimer', 'Tadmorv', 'Grimer', ['poison'], [80, 80, 50, 40, 50, 25], 0.9, 30.0,
        "Né dans les égouts de la zone industrielle, il se nourrit d'eau sale. Là où il est passé, rien ne pousse avant longtemps.",
        { evo: [lvl(89, 38)] }),
      sp(89, 'muk', 'Grotadmorv', 'Muk', ['poison'], [105, 105, 75, 65, 100, 50], 1.2, 30.0,
        "Son odeur fait s'évanouir les plus solides. Marcher sur ses traces suffit pour tomber malade."),
    ],
  }),

  // --- 90-91 · Kokiyas ------------------------------------------------------------------------------------
  family({
    key: 'shellder',
    growth: 'slow',
    machineTypes: ['normal', 'ice'],
    machinesExtra: ['DT33'],
    learnset: [
      [1, 'shoulder_bash'], [1, 'liquid_body'], [5, 'squirt'], [10, 'nacre_vice'],
      [15, 'shrill_whistle'], [20, 'biting_wind'], [25, 'stiffen'], [30, 'polar_beam'],
      [36, 'frost_claws', 2], [42, 'abyss_cannon'], [48, 'dart_salvo', 2],
    ],
    species: [
      sp(90, 'shellder', 'Kokiyas', 'Shellder', ['water'], [30, 65, 100, 45, 25, 40], 0.3, 4.0,
        "Il tire la langue à tout le monde, bien à l'abri dans sa coquille. S'il la referme sur un doigt, il faut patienter.",
        { evo: [stone(91, 'water_stone')] }),
      sp(91, 'cloyster', 'Crustabri', 'Cloyster', ['water', 'ice'], [50, 95, 180, 85, 45, 70], 1.5, 132.5,
        "Sa coquille est plus dure que le diamant. Il ne l'entrouvre que pour tirer ses pointes sur ce qui l'a dérangé."),
    ],
  }),

  // --- 92-94 · Fantominus (évolue par lien) -------------------------------------------------------------------
  family({
    key: 'gastly',
    growth: 'medium_slow',
    machineTypes: ['psychic', 'dark', 'electric'],
    machinesExtra: ['DT33'],
    learnset: [
      [1, 'spectral_touch'], [1, 'spiral_gaze'], [8, 'misleading_halo'], [13, 'acrid_cloud'],
      [18, 'night_veil'], [23, 'noxious_gas'], [28, 'spectral_orb'], [33, 'dream_feast'],
      [36, 'grave_talons', 2], [44, 'toxic_deluge'], [50, 'sinister_wave'],
    ],
    species: [
      sp(92, 'gastly', 'Fantominus', 'Gastly', ['ghost', 'poison'], [30, 35, 30, 100, 35, 80], 1.3, 0.1,
        "Son corps n'est qu'un gaz : un courant d'air suffit à le disperser. Il se faufile sous les portes des vieilles maisons.",
        { evo: [lvl(93, 25)] }),
      sp(93, 'haunter', 'Spectrum', 'Haunter', ['ghost', 'poison'], [45, 50, 45, 115, 55, 95], 1.6, 0.1,
        "Si l'on sent une présence dans le noir, c'est qu'il est déjà là. Sa langue glacée donne des frissons qui durent des jours.",
        { evo: [bond(94)] }),
      sp(94, 'gengar', 'Ectoplasma', 'Gengar', ['ghost', 'poison'], [60, 65, 60, 130, 75, 110], 1.5, 40.5,
        "Il se cache dans l'ombre des visiteurs de la Tour des Âmes. Quand l'air se refroidit d'un coup, son sourire n'est pas loin."),
    ],
  }),

  // --- 95 · Onix (sans évolution) --------------------------------------------------------------------------------
  family({
    key: 'onix',
    growth: 'medium_fast',
    machineTypes: ['normal', 'steel'],
    machinesExtra: ['DT33'],
    field: ['push'],
    learnset: [
      [1, 'shoulder_bash'], [1, 'coil_wrap'], [6, 'stone_toss'], [11, 'stiffen'],
      [16, 'dust_eyes'], [21, 'rockfall'], [26, 'grudge_strike'], [31, 'burrow'],
      [36, 'iron_mace'], [42, 'flint_blade'], [48, 'major_quake'],
    ],
    species: [
      sp(95, 'onix', 'Onix', 'Onix', ['rock', 'ground'], [35, 45, 160, 30, 45, 70], 8.8, 210.0,
        "Il traverse la roche comme d'autres traversent l'eau. Les plus grandes galeries des Mines de Roccabrune, c'est lui."),
    ],
  }),

  // --- 96-97 · Soporifik ---------------------------------------------------------------------------------------------
  family({
    key: 'drowzee',
    growth: 'medium_fast',
    machineTypes: ['normal', 'fighting', 'fairy', 'ghost'],
    learnset: [
      [1, 'shoulder_bash'], [1, 'spiral_gaze'], [6, 'seal_lock'], [11, 'mind_wave'],
      [17, 'ram_brow'], [23, 'noxious_gas'], [29, 'meditation'], [35, 'erratic_wave'],
      [41, 'scheme'], [47, 'psychokinesis'], [53, 'dream_feast'],
    ],
    species: [
      sp(96, 'drowzee', 'Soporifik', 'Drowzee', ['psychic'], [60, 48, 45, 43, 90, 42], 1.0, 32.4,
        "Il se nourrit de rêves et préfère les plus drôles. Si le nez vous gratte au réveil, il est sans doute passé par là.",
        { evo: [lvl(97, 26)] }),
      sp(97, 'hypno', 'Hypnomade', 'Hypno', ['psychic'], [85, 73, 70, 73, 115, 67], 1.6, 75.6,
        "Le balancement de son pendule endort en quelques secondes. Dès qu'il s'arrête de le polir, mieux vaut regarder ailleurs."),
    ],
  }),

  // --- 98-99 · Krabby ---------------------------------------------------------------------------------------------------
  family({
    key: 'krabby',
    growth: 'medium_fast',
    machineTypes: ['normal', 'ice', 'ground', 'steel'],
    machinesExtra: ['DT05'],
    field: ['reap', 'push'],
    learnset: [
      [1, 'shoulder_bash'], [1, 'stiffen'], [5, 'squirt'], [10, 'nacre_vice'],
      [16, 'metal_slash'], [22, 'undertow_strike'], [28, 'heavy_pincer'], [34, 'liquid_body'],
      [40, 'rampage'], [46, 'iron_mace'],
    ],
    species: [
      sp(98, 'krabby', 'Krabby', 'Krabby', ['water'], [30, 105, 90, 25, 25, 50], 0.4, 6.5,
        "Il creuse son trou dans le sable de Port-Azur et n'aime pas les visites. Une pince perdue repousse en quelques semaines.",
        { evo: [lvl(99, 28)] }),
      sp(99, 'kingler', 'Krabboss', 'Kingler', ['water'], [55, 130, 115, 50, 50, 75], 1.3, 60.0,
        "Sa grande pince broie l'acier, mais elle est si lourde qu'il a du mal à viser. Il l'agite pour saluer ses congénères."),
    ],
  }),

  // --- 100-101 · Voltorbe --------------------------------------------------------------------------------------------------
  family({
    key: 'voltorb',
    growth: 'medium_fast',
    machineTypes: ['normal'],
    machinesExtra: ['DT33'],
    learnset: [
      [1, 'shoulder_bash'], [1, 'tingle'], [6, 'glow'], [11, 'dry_wave'],
      [16, 'screech'], [22, 'numbing_field'], [28, 'shard_rain'], [34, 'electric_arc'],
      [40, 'implosion'], [46, 'sky_bolt'],
    ],
    species: [
      sp(100, 'voltorb', 'Voltorbe', 'Voltorb', ['electric'], [40, 30, 50, 55, 55, 100], 0.5, 10.4,
        "On le prend facilement pour un objet perdu près de la Centrale. Le ramasser est une erreur qu'on ne fait qu'une fois.",
        { evo: [lvl(101, 30)] }),
      sp(101, 'electrode', 'Électrode', 'Electrode', ['electric'], [60, 50, 70, 80, 80, 150], 1.2, 66.6,
        "Gorgé d'électricité, il explose pour un oui ou pour un non. Les jours d'orage, il flotte dans le vent en ricanant."),
    ],
  }),

  // --- 102-103 · Noeunoeuf ----------------------------------------------------------------------------------------------------
  family({
    key: 'exeggcute',
    growth: 'slow',
    machineTypes: ['normal', 'poison'],
    machinesExtra: ['DT33'],
    learnset: [
      [1, 'mind_wave'], [1, 'hungry_seed'], [1, 'bramble_strike', 2], [6, 'stiffen'],
      [11, 'slumber_pollen'], [16, 'great_sap'], [21, 'erratic_wave'], [26, 'prism_screen'],
      [31, 'psychokinesis'], [36, 'stiff_spores'], [41, 'chloro_beam'], [46, 'dream_feast'],
    ],
    species: [
      sp(102, 'exeggcute', 'Noeunoeuf', 'Exeggcute', ['grass', 'psychic'], [60, 40, 80, 60, 45, 40], 0.4, 2.5,
        "Six têtes qui se parlent par la pensée. Si l'une s'éloigne trop, les autres la rappellent aussitôt.",
        { evo: [stone(103, 'leaf_stone')] }),
      sp(103, 'exeggutor', 'Noadkoko', 'Exeggutor', ['grass', 'psychic'], [95, 95, 85, 125, 75, 55], 2.0, 120.0,
        "Un cocotier qui marche et dont chaque noix a son avis. Quand elles bavardent toutes ensemble, le vacarme est terrible."),
    ],
  }),

  // --- 104-105 · Osselait -------------------------------------------------------------------------------------------------------
  family({
    key: 'cubone',
    growth: 'medium_fast',
    machineTypes: ['normal', 'fire', 'ice', 'fighting', 'rock'],
    field: ['push'],
    learnset: [
      [1, 'shoulder_bash'], [1, 'cute_squeak'], [6, 'dust_eyes'], [11, 'ram_brow'],
      [16, 'steady_breath'], [21, 'skipping_stone'], [26, 'grudge_strike'], [32, 'rampage'],
      [38, 'major_quake'], [44, 'all_out_rush'],
    ],
    species: [
      sp(104, 'cubone', 'Osselait', 'Cubone', ['ground'], [50, 50, 95, 40, 50, 35], 0.4, 6.5,
        "Il porte le crâne de sa mère et ne montre son visage à personne. La nuit, on l'entend pleurer dans les ruines de Dunesol.",
        { evo: [lvl(105, 28)] }),
      sp(105, 'marowak', 'Ossatueur', 'Marowak', ['ground'], [60, 80, 110, 50, 80, 45], 1.0, 45.0,
        "Il a transformé son chagrin en courage. Il lance son os comme un boomerang et le rattrape sans même regarder."),
    ],
  }),
] as const;
