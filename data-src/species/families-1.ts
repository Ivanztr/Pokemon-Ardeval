/**
 * Pokémon n° 1 à 34.
 * Niveaux d'évolution, habitats et équipes : onglets Pokédex, Rencontres et Dresseurs du tableur.
 * Types et stats de base modernes ; textes du Codex écrits pour Ardéval.
 */
import { family, lvl, sp, stone } from './define';

export const FAMILIES_1 = [
  // --- 1-3 · Bulbizarre (starter Plante) -------------------------------------
  family({
    key: 'bulbasaur',
    growth: 'medium_slow',
    machineTypes: ['ground', 'normal'],
    field: ['push'],
    learnset: [
      [1, 'shoulder_bash'], [1, 'cute_squeak'], [4, 'lash_vine'], [7, 'rising_sap'],
      [10, 'hungry_seed'], [14, 'leaf_shower'], [18, 'slumber_pollen'], [22, 'venom_spores'],
      [27, 'great_sap'], [32, 'petal_whirl', 3], [36, 'bramble_strike'], [40, 'toxic_ooze'],
      [46, 'toxic_deluge', 3], [52, 'chloro_beam'],
    ],
    species: [
      sp(1, 'bulbasaur', 'Bulbizarre', 'Bulbasaur', ['grass', 'poison'], [45, 49, 49, 65, 65, 45], 0.7, 6.9,
        "Le bulbe de son dos grossit au soleil et lui sert de réserve. On le voit souvent faire la sieste dans les champs de Clairpré.",
        { evo: [lvl(2, 16)], catchRate: 45 }),
      sp(2, 'ivysaur', 'Herbizarre', 'Ivysaur', ['grass', 'poison'], [60, 62, 63, 80, 80, 60], 1.0, 13.0,
        "Son bouton est devenu si lourd que ses pattes se sont renforcées. Quand il embaume, c'est que la fleur va bientôt s'ouvrir.",
        { evo: [lvl(3, 32)], catchRate: 45 }),
      sp(3, 'venusaur', 'Florizarre', 'Venusaur', ['grass', 'poison'], [80, 82, 83, 100, 100, 80], 2.0, 100.0,
        "Une fleur immense s'épanouit sur son dos. Après la pluie, son parfum se répand dans tout le vallon et calme les esprits.",
        { catchRate: 45 }),
    ],
  }),

  // --- 4-6 · Salamèche (starter Feu) -------------------------------------------
  family({
    key: 'charmander',
    growth: 'medium_slow',
    machineTypes: ['normal', 'dragon', 'ground', 'fighting'],
    machinesExtra: ['DT02', 'DT19'],
    field: ['push', 'reap'],
    learnset: [
      [1, 'shoulder_bash'], [1, 'cute_squeak'], [5, 'ember_flick'], [9, 'heat_mirage'],
      [13, 'blazing_bite'], [17, 'clean_cut'], [22, 'ancestral_ire'], [26, 'ember_ring'],
      [30, 'searing_charge'], [34, 'scale_talons'], [36, 'wing_beat', 3], [40, 'ardent_breath'],
      [44, 'forge_hammer', 3], [48, 'scorching_sky'], [54, 'conflagration'],
    ],
    species: [
      sp(4, 'charmander', 'Salamèche', 'Charmander', ['fire'], [39, 52, 43, 60, 50, 65], 0.6, 8.5,
        "La flamme de sa queue montre son humeur : elle danse quand il est content. Il la protège de la pluie avec grand soin.",
        { evo: [lvl(5, 16)], catchRate: 45 }),
      sp(5, 'charmeleon', 'Reptincel', 'Charmeleon', ['fire'], [58, 64, 58, 80, 65, 80], 1.1, 19.0,
        "Bagarreur, il cherche toujours plus fort que lui. Sa queue brûlante fouette l'air et fait monter la température.",
        { evo: [lvl(6, 36)], catchRate: 45 }),
      sp(6, 'charizard', 'Dracaufeu', 'Charizard', ['fire', 'flying'], [78, 84, 78, 109, 85, 100], 1.7, 90.5,
        "Il plane au-dessus du volcan de Cendrecime en quête d'un rival à sa taille. Son souffle peut faire fondre un rocher.",
        { catchRate: 45 }),
    ],
  }),

  // --- 7-9 · Carapuce (starter Eau) --------------------------------------------
  family({
    key: 'squirtle',
    growth: 'medium_slow',
    machineTypes: ['normal', 'dark', 'steel', 'ice', 'ground'],
    field: ['push'],
    learnset: [
      [1, 'shoulder_bash'], [1, 'cute_squeak'], [5, 'squirt'], [9, 'liquid_body'],
      [13, 'tide_pulse'], [18, 'sly_fang'], [22, 'ram_brow'], [27, 'undertow_strike'],
      [32, 'plating'], [38, 'brass_salvo', 3], [41, 'sinister_wave', 3], [44, 'heavy_clouds'],
      [50, 'abyss_cannon'],
    ],
    species: [
      sp(7, 'squirtle', 'Carapuce', 'Squirtle', ['water'], [44, 48, 65, 50, 64, 43], 0.5, 9.0,
        "Au moindre danger, il rentre dans sa carapace et riposte d'un jet d'eau bien visé. Les enfants de Port-Azur l'adorent.",
        { evo: [lvl(8, 16)], catchRate: 45 }),
      sp(8, 'wartortle', 'Carabaffe', 'Wartortle', ['water'], [59, 63, 80, 65, 80, 58], 1.0, 22.5,
        "Sa queue touffue lui sert de gouvernail. Les éraflures de sa carapace racontent tous les combats qu'il a gagnés.",
        { evo: [lvl(9, 36)], catchRate: 45 }),
      sp(9, 'blastoise', 'Tortank', 'Blastoise', ['water'], [79, 83, 100, 85, 105, 78], 1.6, 85.5,
        "Deux canons sortent de sa carapace. Il se campe sur ses pattes avant de tirer, car le recul ferait tomber un arbre.",
        { catchRate: 45 }),
    ],
  }),

  // --- 10-12 · Chenipan ----------------------------------------------------------
  family({
    key: 'caterpie',
    growth: 'medium_fast',
    machineTypes: ['psychic', 'grass'],
    learnset: [
      [1, 'shoulder_bash'], [1, 'sticky_thread'], [7, 'stiffen', 2],
      [10, 'mind_wave', 3], [13, 'slumber_pollen', 3], [14, 'stiff_spores', 3], [15, 'venom_spores', 3],
      [18, 'gust_hit', 3], [22, 'shrill_whistle', 3], [27, 'squall', 3], [32, 'buzz', 3],
      [37, 'dream_feast', 3], [43, 'psychokinesis', 3],
    ],
    species: [
      sp(10, 'caterpie', 'Chenipan', 'Caterpie', ['bug'], [45, 30, 35, 20, 20, 45], 0.3, 2.9,
        "Ses pattes à ventouses lui permettent de grimper aux troncs les plus lisses. Il dévore des feuilles du matin au soir.",
        { evo: [lvl(11, 7)], noMachines: true }),
      sp(11, 'metapod', 'Chrysacier', 'Metapod', ['bug'], [50, 20, 55, 25, 25, 30], 0.7, 9.9,
        "Immobile sous une branche, il attend son heure. Sa coque est dure, mais ce qui dort dedans est encore tout tendre.",
        { evo: [lvl(12, 10)], noMachines: true }),
      sp(12, 'butterfree', 'Papilusion', 'Butterfree', ['bug', 'flying'], [60, 45, 50, 90, 80, 70], 1.1, 32.0,
        "Une poudre fine tombe de ses ailes à chaque battement. Il connaît par cœur les clairières où poussent les meilleures fleurs."),
    ],
  }),

  // --- 13-15 · Aspicot -------------------------------------------------------------
  family({
    key: 'weedle',
    growth: 'medium_fast',
    machineTypes: ['normal', 'dark'],
    learnset: [
      [1, 'venom_sting'], [1, 'sticky_thread'], [7, 'stiffen', 2],
      [10, 'mandibles', 3], [14, 'steady_breath', 3], [18, 'dart_salvo', 3], [22, 'venom_point', 3],
      [27, 'streamline', 3], [32, 'war_dance', 3], [37, 'razor_elytra', 3], [43, 'suction', 3],
    ],
    species: [
      sp(13, 'weedle', 'Aspicot', 'Weedle', ['bug', 'poison'], [40, 35, 30, 20, 20, 50], 0.3, 3.2,
        "Le dard de sa tête est petit, mais son venin fait mal. Mieux vaut regarder où l'on pose la main en forêt de Sylvebois.",
        { evo: [lvl(14, 7)], noMachines: true }),
      sp(14, 'kakuna', 'Coconfort', 'Kakuna', ['bug', 'poison'], [45, 25, 50, 25, 25, 35], 0.6, 10.0,
        "Il ne bouge presque pas, accroché à son arbre. Si on le secoue trop, il sort tout de même son dard pour se défendre.",
        { evo: [lvl(15, 10)], noMachines: true }),
      sp(15, 'beedrill', 'Dardargnan', 'Beedrill', ['bug', 'poison'], [65, 90, 40, 45, 80, 75], 1.0, 29.5,
        "Ses trois dards frappent plus vite que l'œil ne peut suivre. Un essaim en colère vide une clairière en un instant."),
    ],
  }),

  // --- 16-18 · Roucool ---------------------------------------------------------------
  family({
    key: 'pidgey',
    growth: 'medium_slow',
    learnset: [
      [1, 'shoulder_bash'], [1, 'dust_eyes'], [5, 'gust_hit'], [9, 'flash_leap'],
      [13, 'afterimages'], [17, 'wing_beat'], [22, 'squall'], [27, 'rush'],
      [32, 'streamline'], [38, 'piercing_dive'], [44, 'mirror_echo'], [50, 'sky_plunge'],
    ],
    species: [
      sp(16, 'pidgey', 'Roucool', 'Pidgey', ['normal', 'flying'], [40, 45, 40, 35, 35, 56], 0.3, 1.8,
        "Paisible, il préfère soulever un nuage de poussière plutôt que se battre. Il retrouve toujours le chemin de son nid.",
        { evo: [lvl(17, 18)] }),
      sp(17, 'pidgeotto', 'Roucoups', 'Pidgeotto', ['normal', 'flying'], [63, 60, 55, 50, 50, 71], 1.1, 30.0,
        "Il survole son territoire plusieurs fois par jour. Gare à l'intrus : ses serres sont aussi vives que son regard.",
        { evo: [lvl(18, 36)] }),
      sp(18, 'pidgeot', 'Roucarnage', 'Pidgeot', ['normal', 'flying'], [83, 80, 75, 70, 70, 101], 1.5, 39.5,
        "Quand il déploie son beau plumage, le vent se lève. On l'admire surtout au-dessus des Falaises de Ventcourt."),
    ],
  }),

  // --- 19-20 · Rattata -----------------------------------------------------------------
  family({
    key: 'rattata',
    growth: 'medium_fast',
    machineTypes: ['dark', 'ground'],
    field: ['reap'],
    learnset: [
      [1, 'shoulder_bash'], [1, 'cute_squeak'], [4, 'flash_leap'], [8, 'sly_fang'],
      [13, 'steady_breath'], [17, 'half_gnaw'], [22, 'rush'], [28, 'crushing_jaw', 2],
      [34, 'all_out_rush', 2],
    ],
    species: [
      sp(19, 'rattata', 'Rattata', 'Rattata', ['normal'], [30, 56, 35, 25, 35, 72], 0.3, 3.5,
        "Il ronge tout ce qui dépasse pour user ses dents. Là où l'on en voit un, il y en a des dizaines d'autres cachés.",
        { evo: [lvl(20, 20)] }),
      sp(20, 'raticate', 'Rattatac', 'Raticate', ['normal'], [55, 81, 60, 50, 70, 97], 0.7, 18.5,
        "Ses moustaches lui servent d'équilibre et ses incisives viennent à bout du béton. Les entrepôts de Voltaria le redoutent."),
    ],
  }),

  // --- 21-22 · Piafabec -----------------------------------------------------------------
  family({
    key: 'spearow',
    growth: 'medium_fast',
    machineTypes: ['ground', 'dark'],
    learnset: [
      [1, 'beak_jab'], [1, 'cute_squeak'], [6, 'gust_hit'], [11, 'steady_breath'],
      [16, 'wing_beat'], [21, 'clean_cut'], [27, 'piercing_dive'], [33, 'streamline'],
      [39, 'rush'], [45, 'sky_plunge'],
    ],
    species: [
      sp(21, 'spearow', 'Piafabec', 'Spearow', ['normal', 'flying'], [40, 60, 30, 31, 31, 70], 0.3, 2.0,
        "Ses ailes courtes l'obligent à battre très vite pour rester en l'air. Son cri perçant alerte tout le voisinage.",
        { evo: [lvl(22, 20)] }),
      sp(22, 'fearow', 'Rapasdepic', 'Fearow', ['normal', 'flying'], [65, 90, 65, 61, 61, 100], 1.2, 38.0,
        "Il peut voler une journée entière sans se poser. Son long bec attrape aussi bien une proie au sol que dans l'eau."),
    ],
  }),

  // --- 23-24 · Abo -----------------------------------------------------------------------
  family({
    key: 'ekans',
    growth: 'medium_fast',
    machineTypes: ['ground', 'normal', 'rock', 'dark'],
    learnset: [
      [1, 'venom_sting'], [1, 'coil_wrap'], [6, 'screech'], [10, 'sly_fang'],
      [15, 'acid_spit'], [20, 'toxic_ooze'], [26, 'venom_point'], [32, 'creeping_venom'],
      [38, 'crushing_jaw'], [44, 'toxic_deluge'],
    ],
    species: [
      sp(23, 'ekans', 'Abo', 'Ekans', ['poison'], [35, 60, 44, 40, 54, 55], 2.0, 6.9,
        "Il glisse dans l'herbe sans un bruit et goûte l'air de sa langue. Pour dormir, il s'enroule sur lui-même, tête au centre.",
        { evo: [lvl(24, 22)] }),
      sp(24, 'arbok', 'Arbok', 'Arbok', ['poison'], [60, 95, 69, 65, 79, 80], 3.5, 65.0,
        "Les motifs de son capuchon ressemblent à un visage furieux. Le temps qu'on s'en remette, il s'est déjà enroulé."),
    ],
  }),

  // --- 25-26 · Pikachu ---------------------------------------------------------------------
  family({
    key: 'pikachu',
    growth: 'medium_fast',
    machineTypes: ['normal', 'fairy', 'fighting'],
    learnset: [
      [1, 'tingle'], [1, 'cute_squeak'], [5, 'flash_leap'], [9, 'numbing_field'],
      [13, 'afterimages'], [17, 'twin_strike'], [22, 'volt_strike'], [28, 'streamline'],
      [34, 'electric_arc'], [40, 'short_circuit'], [46, 'sky_bolt'],
    ],
    species: [
      sp(25, 'pikachu', 'Pikachu', 'Pikachu', ['electric'], [35, 55, 40, 50, 50, 90], 0.4, 6.0,
        "Ses joues rouges crépitent dès qu'il est ému. Quand plusieurs se retrouvent, l'orage n'est jamais bien loin.",
        { evo: [stone(26, 'thunder_stone')] }),
      sp(26, 'raichu', 'Raichu', 'Raichu', ['electric'], [60, 90, 55, 90, 80, 110], 0.8, 30.0,
        "Il plante sa longue queue dans le sol pour vider son trop-plein de courant. Les lampadaires de Voltaria clignotent à son passage."),
    ],
  }),

  // --- 27-28 · Sabelette ---------------------------------------------------------------------
  family({
    key: 'sandshrew',
    growth: 'medium_fast',
    machineTypes: ['normal', 'rock', 'poison', 'fighting'],
    field: ['reap'],
    learnset: [
      [1, 'shoulder_bash'], [1, 'dust_eyes'], [6, 'stiffen'], [11, 'skipping_stone'],
      [17, 'flurry'], [22, 'clean_cut'], [28, 'metal_slash'], [34, 'burrow'],
      [40, 'venom_point'], [46, 'major_quake'], [52, 'flint_blade'],
    ],
    species: [
      sp(27, 'sandshrew', 'Sabelette', 'Sandshrew', ['ground'], [50, 75, 85, 20, 30, 40], 0.6, 12.0,
        "Il vit au sec, loin de la pluie, dans un terrier profond. Surpris, il se met en boule et attend que le danger passe.",
        { evo: [lvl(28, 22)] }),
      sp(28, 'sandslash', 'Sablaireau', 'Sandslash', ['ground'], [75, 100, 110, 45, 55, 65], 1.0, 29.5,
        "Son dos hérissé de piquants le protège quand il roule sur l'ennemi. Il creuse le sable de Dunesol à une vitesse folle."),
    ],
  }),

  // --- 29-31 · Nidoran♀ ------------------------------------------------------------------------
  family({
    key: 'nidoran_f',
    growth: 'medium_slow',
    machineTypes: ['normal', 'rock', 'ice', 'electric', 'fire', 'water', 'fighting', 'dark'],
    field: ['breaker_wave', 'push'],
    learnset: [
      [1, 'shoulder_bash'], [1, 'cute_squeak'], [6, 'venom_sting'], [11, 'twin_strike'],
      [16, 'sly_fang'], [21, 'venom_point'], [26, 'stiffen'], [31, 'crushing_jaw'],
      [36, 'burrow'], [42, 'major_quake', 3], [48, 'creeping_venom'],
    ],
    species: [
      sp(29, 'nidoran_f', 'Nidoran♀', 'Nidoran♀', ['poison'], [55, 47, 52, 40, 40, 41], 0.4, 7.0,
        "Douce et prudente, elle n'aime pas la bagarre. Sa petite corne cache pourtant un poison qu'il vaut mieux ne pas tester.",
        { evo: [lvl(30, 16)] }),
      sp(30, 'nidorina', 'Nidorina', 'Nidorina', ['poison'], [70, 62, 67, 55, 55, 56], 0.8, 20.0,
        "En famille, elle rentre ses piquants pour ne blesser personne. Au contact d'une Pierre Lune, elle change pour toujours.",
        { evo: [stone(31, 'moon_stone')] }),
      sp(31, 'nidoqueen', 'Nidoqueen', 'Nidoqueen', ['poison', 'ground'], [90, 92, 87, 75, 85, 76], 1.3, 60.0,
        "Elle bouche l'entrée du terrier avec son corps cuirassé pour protéger ses petits. Aucun intrus n'a jamais réussi à passer."),
    ],
  }),

  // --- 32-34 · Nidoran♂ --------------------------------------------------------------------------
  family({
    key: 'nidoran_m',
    growth: 'medium_slow',
    machineTypes: ['normal', 'rock', 'bug', 'ice', 'electric', 'fire', 'water', 'fighting'],
    machinesExtra: ['DT05'],
    field: ['breaker_wave', 'push'],
    learnset: [
      [1, 'shoulder_bash'], [1, 'cute_squeak'], [6, 'venom_sting'], [11, 'twin_strike'],
      [16, 'dart_salvo'], [21, 'venom_point'], [26, 'ram_brow'], [31, 'burrow'],
      [36, 'creeping_venom'], [42, 'major_quake', 3], [48, 'rampage'],
    ],
    species: [
      sp(32, 'nidoran_m', 'Nidoran♂', 'Nidoran♂', ['poison'], [46, 57, 40, 40, 40, 50], 0.5, 9.0,
        "Il dresse ses grandes oreilles au-dessus des herbes pour guetter le moindre bruit. Fâché, il charge corne en avant.",
        { evo: [lvl(33, 16)] }),
      sp(33, 'nidorino', 'Nidorino', 'Nidorino', ['poison'], [61, 72, 57, 55, 55, 65], 0.9, 19.5,
        "Un rien le met en colère. Sa corne, plus dure que la pierre, libère son venin au moment de l'impact.",
        { evo: [stone(34, 'moon_stone')] }),
      sp(34, 'nidoking', 'Nidoking', 'Nidoking', ['poison', 'ground'], [81, 102, 77, 85, 75, 85], 1.4, 62.0,
        "D'un coup de queue, il couche un poteau de métal. Une fois lancé, seule Nidoqueen parvient à le calmer."),
    ],
  }),
] as const;
