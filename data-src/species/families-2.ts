/** Pokémon n° 35 à 71. */
import { bond, family, lvl, sp, stone } from './define';

export const FAMILIES_2 = [
  // --- 35-36 · Mélofée ---------------------------------------------------------
  family({
    key: 'clefairy',
    growth: 'fast',
    machineTypes: ['psychic', 'ice', 'normal', 'electric', 'fire'],
    learnset: [
      [1, 'shoulder_bash'], [1, 'nursery_rhyme'], [5, 'cute_squeak'], [10, 'clear_chime'],
      [15, 'prism_screen'], [20, 'moon_dew'], [25, 'whim'], [30, 'playful_shove'],
      [36, 'stardust'], [42, 'blank_mind'], [48, 'mental_wall'],
    ],
    species: [
      sp(35, 'clefairy', 'Mélofée', 'Clefairy', ['fairy'], [70, 45, 48, 60, 65, 35], 0.6, 7.5,
        "Les nuits de pleine lune, elle danse en cercle avec ses amies. On en croise parfois au fond des Mines de Roccabrune.",
        { evo: [stone(36, 'moon_stone')] }),
      sp(36, 'clefable', 'Mélodelfe', 'Clefable', ['fairy'], [95, 70, 73, 95, 90, 60], 1.3, 40.0,
        "Son ouïe est si fine qu'elle fuit le moindre pas. Ses petites ailes la font rebondir sur l'eau sans une éclaboussure."),
    ],
  }),

  // --- 37-38 · Goupix ------------------------------------------------------------
  family({
    key: 'vulpix',
    growth: 'medium_fast',
    machineTypes: ['normal', 'grass', 'psychic', 'ghost'],
    learnset: [
      [1, 'ember_flick'], [1, 'cute_squeak'], [6, 'flash_leap'], [11, 'misleading_halo'],
      [16, 'heat_mirage'], [22, 'ember_ring'], [28, 'seal_lock'], [34, 'ardent_breath'],
      [40, 'psychokinesis'], [46, 'conflagration'], [52, 'spectral_orb'],
    ],
    species: [
      sp(37, 'vulpix', 'Goupix', 'Vulpix', ['fire'], [38, 41, 40, 50, 65, 65], 0.6, 9.9,
        "Ses six queues bouclent un peu plus chaque année. Une flamme brûle en lui : quand il fait trop chaud, il la laisse sortir.",
        { evo: [stone(38, 'fire_stone')] }),
      sp(38, 'ninetales', 'Feunard', 'Ninetales', ['fire'], [73, 76, 75, 81, 100, 100], 1.1, 19.9,
        "On raconte qu'il vit mille ans et n'oublie aucune offense. À Cendrecime, personne n'ose toucher à ses neuf queues."),
    ],
  }),

  // --- 39-40 · Rondoudou -----------------------------------------------------------
  family({
    key: 'jigglypuff',
    growth: 'fast',
    machineTypes: ['psychic', 'water', 'ice', 'electric', 'fire', 'grass', 'fighting'],
    learnset: [
      [1, 'shoulder_bash'], [1, 'nursery_rhyme'], [5, 'stiffen'], [9, 'clear_chime'],
      [14, 'seal_lock'], [19, 'playful_shove'], [24, 'mass_slam'], [30, 'moon_dew'],
      [36, 'stardust'], [42, 'nap'], [48, 'all_out_rush'],
    ],
    species: [
      sp(39, 'jigglypuff', 'Rondoudou', 'Jigglypuff', ['normal', 'fairy'], [115, 45, 20, 45, 25, 20], 0.5, 5.5,
        "Il fixe son public de ses grands yeux ronds, puis chante. Personne n'a encore réussi à écouter la berceuse jusqu'au bout.",
        { evo: [stone(40, 'moon_stone')] }),
      sp(40, 'wigglytuff', 'Grodoudou', 'Wigglytuff', ['normal', 'fairy'], [140, 70, 45, 85, 50, 45], 1.0, 12.0,
        "Sa fourrure est si douce qu'on ne veut plus la lâcher. Quand il inspire à fond, il gonfle comme un ballon."),
    ],
  }),

  // --- 41-42 · Nosferapti -------------------------------------------------------------
  family({
    key: 'zubat',
    growth: 'medium_fast',
    machineTypes: ['dark', 'ghost', 'normal'],
    learnset: [
      [1, 'suction'], [1, 'shrill_whistle'], [6, 'sly_fang'], [11, 'misleading_halo'],
      [16, 'wing_beat'], [22, 'venom_point'], [28, 'neutral_mist'], [34, 'toxic_ooze'],
      [40, 'piercing_dive'], [46, 'crushing_jaw'],
    ],
    species: [
      sp(41, 'zubat', 'Nosferapti', 'Zubat', ['poison', 'flying'], [40, 45, 35, 30, 40, 55], 0.8, 7.5,
        "Il n'a pas d'yeux et s'oriente grâce à ses cris. Le jour, il dort serré contre les siens au plafond des grottes.",
        { evo: [lvl(42, 22)] }),
      sp(42, 'golbat', 'Nosferalto', 'Golbat', ['poison', 'flying'], [75, 80, 70, 65, 75, 90], 1.6, 55.0,
        "Il plante ses quatre crocs et boit sans s'arrêter. Il lui arrive d'être si lourd après le repas qu'il ne peut plus voler."),
    ],
  }),

  // --- 43-45 · Mystherbe ----------------------------------------------------------------
  family({
    key: 'oddish',
    growth: 'medium_slow',
    machineTypes: ['normal', 'fairy'],
    learnset: [
      [1, 'shoulder_bash'], [1, 'acid_spit'], [5, 'venom_spores'], [9, 'slumber_pollen'],
      [13, 'stiff_spores'], [17, 'great_sap'], [21, 'toxic_ooze'], [27, 'hungry_seed'],
      [33, 'petal_whirl'], [39, 'moon_dew'], [45, 'chloro_beam'],
    ],
    species: [
      sp(43, 'oddish', 'Mystherbe', 'Oddish', ['grass', 'poison'], [45, 50, 55, 75, 65, 30], 0.5, 5.4,
        "Le jour, il s'enterre et ne laisse dépasser que ses feuilles. La nuit, il se promène en semant ses graines.",
        { evo: [lvl(44, 21)] }),
      sp(44, 'gloom', 'Ortide', 'Gloom', ['grass', 'poison'], [60, 65, 70, 85, 75, 40], 0.8, 8.6,
        "Le liquide qui coule de sa bouche sent très mauvais. Curieusement, une personne sur mille trouve ce parfum délicieux.",
        { evo: [stone(45, 'leaf_stone')] }),
      sp(45, 'vileplume', 'Rafflesia', 'Vileplume', ['grass', 'poison'], [75, 80, 85, 110, 90, 50], 1.2, 18.6,
        "Ses pétales sont les plus grands de la région. À chaque pas, il secoue un nuage de pollen qui fait éternuer tout le monde."),
    ],
  }),

  // --- 46-47 · Paras ----------------------------------------------------------------------
  family({
    key: 'paras',
    growth: 'medium_fast',
    machineTypes: ['poison', 'normal'],
    field: ['glow', 'reap'],
    learnset: [
      [1, 'shoulder_bash'], [1, 'stiff_spores'], [6, 'suction'], [11, 'venom_spores'],
      [16, 'slumber_pollen'], [21, 'great_sap'], [27, 'clean_cut'], [33, 'rising_sap'],
      [39, 'razor_elytra'], [45, 'bramble_strike'],
    ],
    species: [
      sp(46, 'paras', 'Paras', 'Paras', ['bug', 'grass'], [35, 70, 55, 45, 55, 25], 0.3, 5.4,
        "Deux champignons poussent sur son dos et grandissent avec lui. Il creuse au pied des arbres pour en sucer la sève.",
        { evo: [lvl(47, 24)] }),
      sp(47, 'parasect', 'Parasect', 'Parasect', ['bug', 'grass'], [60, 95, 80, 60, 80, 30], 1.0, 29.5,
        "C'est désormais le champignon qui décide. Il cherche les coins sombres et humides du marais, et ses spores l'y suivent."),
    ],
  }),

  // --- 48-49 · Mimitoss ----------------------------------------------------------------------
  family({
    key: 'venonat',
    growth: 'medium_fast',
    machineTypes: ['normal', 'psychic', 'grass'],
    learnset: [
      [1, 'shoulder_bash'], [1, 'seal_lock'], [6, 'shrill_whistle'], [11, 'mind_wave'],
      [16, 'venom_spores'], [22, 'suction'], [28, 'stiff_spores'], [34, 'slumber_pollen'],
      [40, 'psychokinesis'], [46, 'buzz'], [52, 'toxic_ooze'],
    ],
    species: [
      sp(48, 'venonat', 'Mimitoss', 'Venonat', ['bug', 'poison'], [60, 55, 50, 40, 55, 45], 1.0, 30.0,
        "Ses gros yeux voient dans le noir le plus complet. La nuit, il suit les lumières des villages en bondissant.",
        { evo: [lvl(49, 31)] }),
      sp(49, 'venomoth', 'Aéromite', 'Venomoth', ['bug', 'poison'], [70, 65, 60, 90, 75, 90], 1.5, 12.5,
        "Les écailles de ses ailes changent d'effet selon leur couleur : les sombres empoisonnent, les claires engourdissent."),
    ],
  }),

  // --- 50-51 · Taupiqueur -----------------------------------------------------------------------
  family({
    key: 'diglett',
    growth: 'medium_fast',
    machineTypes: ['normal', 'poison', 'rock'],
    machinesExtra: ['DT24'],
    field: ['reap'],
    learnset: [
      [1, 'shoulder_bash'], [1, 'dust_eyes'], [6, 'cute_squeak'], [11, 'mud_shovel'],
      [16, 'burrow'], [21, 'sly_fang'], [26, 'clean_cut'], [31, 'major_quake'],
      [37, 'gaping_rift'], [43, 'all_out_rush'],
    ],
    species: [
      sp(50, 'diglett', 'Taupiqueur', 'Diglett', ['ground'], [10, 55, 25, 35, 45, 95], 0.2, 0.8,
        "Il file sous terre à un mètre de profondeur et retourne les champs mieux qu'une charrue. Nul ne sait à quoi ressemblent ses pieds.",
        { evo: [lvl(51, 26)] }),
      sp(51, 'dugtrio', 'Triopikeur', 'Dugtrio', ['ground'], [35, 100, 50, 50, 70, 120], 0.7, 33.3,
        "Trois têtes, une seule pensée. Elles creusent chacune à leur tour et peuvent faire trembler tout le canyon."),
    ],
  }),

  // --- 52-53 · Miaouss --------------------------------------------------------------------------
  family({
    key: 'meowth',
    growth: 'medium_fast',
    machineTypes: ['dark', 'electric', 'water', 'ghost'],
    field: ['reap'],
    learnset: [
      [1, 'shoulder_bash'], [1, 'cute_squeak'], [5, 'sly_fang'], [10, 'flurry'],
      [15, 'coin_toss'], [20, 'screech'], [25, 'clean_cut'], [31, 'dusk_blade', 2],
      [37, 'scheme'], [43, 'playful_shove'],
    ],
    species: [
      sp(52, 'meowth', 'Miaouss', 'Meowth', ['normal'], [40, 45, 35, 40, 40, 90], 0.4, 4.2,
        "Il adore ce qui brille et rapporte chaque nuit des pièces dans sa cachette. Il dort le jour, un œil sur son trésor.",
        { evo: [lvl(53, 28)] }),
      sp(53, 'persian', 'Persian', 'Persian', ['normal'], [65, 70, 60, 65, 65, 115], 1.0, 32.0,
        "Élégant et capricieux, il ne se laisse caresser que lorsqu'il l'a décidé. Tirer ses moustaches est une très mauvaise idée."),
    ],
  }),

  // --- 54-55 · Psykokwak --------------------------------------------------------------------------
  family({
    key: 'psyduck',
    growth: 'medium_fast',
    machineTypes: ['normal', 'ice', 'psychic', 'fighting'],
    learnset: [
      [1, 'shoulder_bash'], [1, 'squirt'], [6, 'seal_lock'], [11, 'mind_wave'],
      [16, 'tide_pulse'], [21, 'screech'], [26, 'undertow_strike'], [33, 'psychokinesis'],
      [39, 'heavy_clouds'], [45, 'abyss_cannon'], [51, 'blank_mind'],
    ],
    species: [
      sp(54, 'psyduck', 'Psykokwak', 'Psyduck', ['water'], [50, 52, 48, 65, 50, 55], 0.8, 19.6,
        "Il a toujours mal à la tête et ne sait pas pourquoi. Quand la douleur devient trop forte, d'étranges pouvoirs se réveillent.",
        { evo: [lvl(55, 33)] }),
      sp(55, 'golduck', 'Akwakwak', 'Golduck', ['water'], [80, 82, 78, 95, 80, 85], 1.7, 76.6,
        "Le nageur le plus rapide des lacs d'Ardéval. À la tombée du jour, la gemme de son front luit doucement sous l'eau."),
    ],
  }),

  // --- 56-57 · Férosinge ----------------------------------------------------------------------------
  family({
    key: 'mankey',
    growth: 'medium_fast',
    machineTypes: ['normal', 'dark', 'rock', 'ground', 'electric'],
    learnset: [
      [1, 'chop'], [1, 'cute_squeak'], [5, 'flurry'], [10, 'steady_breath'],
      [15, 'grand_toss'], [20, 'grudge_strike'], [25, 'brutal_throw'], [29, 'rampage'],
      [35, 'shattering_fist'], [41, 'martial_leap'], [47, 'sky_knee'],
    ],
    species: [
      sp(56, 'mankey', 'Férosinge', 'Mankey', ['fighting'], [40, 80, 35, 35, 45, 70], 0.5, 28.0,
        "Calme une seconde, furieux la suivante. Quand son nez se met à trembler, il vaut mieux s'éloigner sans courir.",
        { evo: [lvl(57, 28)] }),
      sp(57, 'primeape', 'Colossinge', 'Primeape', ['fighting'], [65, 105, 60, 60, 70, 95], 1.0, 32.0,
        "Croiser son regard suffit à le mettre hors de lui. Il poursuit alors le coupable à travers tout le canyon."),
    ],
  }),

  // --- 58-59 · Caninos --------------------------------------------------------------------------------
  family({
    key: 'growlithe',
    growth: 'slow',
    machineTypes: ['normal', 'dark', 'dragon', 'ground'],
    learnset: [
      [1, 'ember_flick'], [1, 'clamor'], [6, 'sly_fang'], [12, 'blazing_bite'],
      [18, 'searing_charge'], [24, 'rush'], [30, 'ardent_breath'], [36, 'streamline'],
      [42, 'crushing_jaw'], [48, 'conflagration'],
    ],
    species: [
      sp(58, 'growlithe', 'Caninos', 'Growlithe', ['fire'], [55, 70, 45, 70, 50, 60], 0.7, 19.0,
        "Loyal et courageux, il aboie sur plus gros que lui sans reculer. Il n'oublie jamais l'odeur d'un ami.",
        { evo: [stone(59, 'fire_stone')] }),
      sp(59, 'arcanine', 'Arcanin', 'Arcanine', ['fire'], [90, 110, 80, 100, 80, 95], 1.9, 155.0,
        "Sa course est si légère qu'il semble voler. Les anciennes fresques d'Ardéval le montrent aux côtés des héros."),
    ],
  }),

  // --- 60-62 · Ptitard -----------------------------------------------------------------------------------
  family({
    key: 'poliwag',
    growth: 'medium_slow',
    machineTypes: ['normal', 'ground', 'ice', 'psychic', 'fighting'],
    learnset: [
      [1, 'squirt'], [1, 'spiral_gaze'], [6, 'liquid_body'], [11, 'twin_strike'],
      [16, 'tide_pulse'], [21, 'mass_slam'], [27, 'undertow_strike'], [33, 'blank_mind'],
      [36, 'shattering_fist', 3], [39, 'heavy_clouds'], [45, 'abyss_cannon'], [51, 'martial_leap', 3],
    ],
    species: [
      sp(60, 'poliwag', 'Ptitard', 'Poliwag', ['water'], [40, 50, 40, 40, 40, 90], 0.6, 12.4,
        "Sa peau est si fine qu'on devine la spirale de son ventre. Il marche mal, mais nage à merveille.",
        { evo: [lvl(61, 25)] }),
      sp(61, 'poliwhirl', 'Têtarte', 'Poliwhirl', ['water'], [65, 65, 65, 50, 50, 90], 1.0, 20.0,
        "Il vit sur la terre comme dans l'eau, la peau toujours humide. Fixer la spirale de son ventre donne sommeil.",
        { evo: [stone(62, 'water_stone')] }),
      sp(62, 'poliwrath', 'Tartard', 'Poliwrath', ['water', 'fighting'], [90, 95, 95, 70, 90, 70], 1.3, 54.0,
        "Un athlète infatigable : il traverserait une mer sans reprendre son souffle, puis demanderait un combat en arrivant."),
    ],
  }),

  // --- 63-65 · Abra (évolue par lien) ----------------------------------------------------------------------
  family({
    key: 'abra',
    growth: 'medium_slow',
    machineTypes: ['fairy', 'normal', 'ghost', 'fighting'],
    learnset: [
      [1, 'prism_hop'], [1, 'mind_wave'], [16, 'seal_lock', 2], [21, 'erratic_wave', 2],
      [26, 'second_wind', 2], [31, 'psychokinesis', 2], [36, 'prism_screen', 2],
      [41, 'mirror_wall', 2], [46, 'blank_mind', 2], [51, 'dream_feast', 2],
    ],
    species: [
      sp(63, 'abra', 'Abra', 'Abra', ['psychic'], [25, 20, 15, 105, 55, 90], 0.9, 19.5,
        "Il dort dix-huit heures par jour. Même assoupi, il sent le danger et disparaît avant qu'on ait pu l'approcher.",
        { evo: [lvl(64, 16)] }),
      sp(64, 'kadabra', 'Kadabra', 'Kadabra', ['psychic'], [40, 35, 30, 120, 70, 105], 1.3, 56.5,
        "Sa cuillère l'aide à concentrer ses pouvoirs. Près de lui, les montres s'arrêtent et les têtes bourdonnent.",
        { evo: [bond(65)] }),
      sp(65, 'alakazam', 'Alakazam', 'Alakazam', ['psychic'], [55, 50, 45, 135, 95, 120], 1.5, 48.0,
        "Il se souvient de tout ce qu'il a vécu depuis sa naissance. Les sages de Célestia viennent lui demander conseil."),
    ],
  }),

  // --- 66-68 · Machoc (évolue par lien) -----------------------------------------------------------------------
  family({
    key: 'machop',
    growth: 'medium_slow',
    machineTypes: ['normal', 'rock', 'ground'],
    learnset: [
      [1, 'chop'], [1, 'cute_squeak'], [7, 'steady_breath'], [12, 'grudge_strike'],
      [17, 'grand_toss'], [22, 'brutal_throw'], [27, 'martial_focus'], [32, 'shattering_fist'],
      [37, 'backlash'], [43, 'martial_leap'], [49, 'sky_knee'],
    ],
    species: [
      sp(66, 'machop', 'Machoc', 'Machop', ['fighting'], [70, 80, 50, 35, 35, 35], 0.8, 19.5,
        "Il s'entraîne en soulevant des rochers dans les galeries de mine. Il n'est jamais fatigué, seulement impatient de recommencer.",
        { evo: [lvl(67, 28)] }),
      sp(67, 'machoke', 'Machopeur', 'Machoke', ['fighting'], [80, 100, 70, 50, 60, 45], 1.5, 70.5,
        "Sa ceinture retient une force qu'il maîtrise à peine. Les mineurs de Roccabrune l'emploient pour porter les charges lourdes.",
        { evo: [bond(68)] }),
      sp(68, 'machamp', 'Mackogneur', 'Machamp', ['fighting'], [90, 130, 80, 65, 85, 55], 1.6, 130.0,
        "Ses quatre bras frappent si vite qu'on ne compte plus les coups. Pour les gestes délicats, en revanche, il s'emmêle un peu."),
    ],
  }),

  // --- 69-71 · Chétiflor ----------------------------------------------------------------------------------------
  family({
    key: 'bellsprout',
    growth: 'medium_slow',
    machineTypes: ['normal'],
    learnset: [
      [1, 'lash_vine'], [1, 'coil_wrap'], [6, 'venom_spores'], [11, 'slumber_pollen'],
      [15, 'acid_spit'], [19, 'great_sap'], [23, 'stiff_spores'], [28, 'toxic_ooze'],
      [33, 'leaf_shower'], [38, 'bramble_strike'], [44, 'toxic_deluge'], [50, 'chloro_beam'],
    ],
    species: [
      sp(69, 'bellsprout', 'Chétiflor', 'Bellsprout', ['grass', 'poison'], [50, 75, 35, 70, 30, 40], 0.7, 4.0,
        "Son corps souple plie sous les coups sans jamais casser. Il plante ses pieds dans le sol pour boire.",
        { evo: [lvl(70, 21)] }),
      sp(70, 'weepinbell', 'Boustiflor', 'Weepinbell', ['grass', 'poison'], [65, 90, 50, 85, 45, 55], 1.0, 6.4,
        "Accroché à une branche, il attend l'air de rien. Ses feuilles coupantes et sa salive acide font le reste.",
        { evo: [stone(71, 'leaf_stone')] }),
      sp(71, 'victreebel', 'Empiflor', 'Victreebel', ['grass', 'poison'], [80, 105, 65, 100, 70, 70], 1.7, 15.5,
        "Une odeur de miel attire les curieux jusqu'à sa grande bouche. Dans la jungle, on fait un détour pour l'éviter."),
    ],
  }),
] as const;
