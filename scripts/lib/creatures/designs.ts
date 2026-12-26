/**
 * NE SERT PLUS : les sprites viennent des PNG de data-src/sprites (voir sources.ts et docs/sprites-pokemon.md).
 *
 * Apparence des 151 Pokémon et des 15 formes Éveillées (données nouvelles, signalées dans
 * docs/sprites-pokemon.md). Chaque ligne reprend le concept de la famille écrit dans
 * data-src/species : gabarit, taille du stade, corps, accent, crème, détails et regard.
 *
 * Détails : « ears: », « top: », « tail: », « wings: », « back: », « arms: », « mouth: »,
 * « beak: », « plant: », « shape: » prennent une valeur ; belly, snout, spots, stripes, mask,
 * cheeks, whiskers, fat, slim, bighead, robe, drips, hood, cocoon, pincers, bigclaw, magnets,
 * band, gems, long, flat, horn, crown sont des drapeaux.
 */
import type { EyeStyle } from './parts';
import type { TemplateId } from './templates';

export interface Design {
  id: number;
  template: TemplateId;
  /** Taille du stade (0,6 petit à 1,05 très grand). */
  k: number;
  body: string;
  accent: string;
  cream: string;
  features: string;
  eye: EyeStyle;
}

type Row = [number, TemplateId, number, string, string, string, string, EyeStyle];

const ROWS: Row[] = [
  // 1-3 · blaireau-jardin
  [1, 'quad', 0.62, '#6f8f5a', '#2f3a2a', '#e8e0c8', 'ears:round back:bud snout belly tail:puff', 'cute'],
  [2, 'quad', 0.82, '#5f8048', '#3a5a30', '#e0d8b8', 'ears:round back:spikes snout belly', 'round'],
  [3, 'quad', 1.0, '#7a6a48', '#4a8a3a', '#e0d4b0', 'ears:round back:bush snout fat belly', 'angry'],
  // 4-6 · bélier de forge
  [4, 'quad', 0.62, '#f8d8b0', '#e86030', '#fff0d8', 'ears:floppy top:tuft tail:puff snout', 'cute'],
  [5, 'quad', 0.82, '#f0b080', '#c84020', '#f8e0c0', 'ears:floppy top:horns snout back:flame', 'round'],
  [6, 'quad', 1.0, '#c85a30', '#6a3020', '#f0d0a0', 'top:curl back:flame snout fat', 'angry'],
  // 7-9 · poulpe scaphandrier
  [7, 'octo', 0.62, '#58a0e0', '#f0d070', '#d0e8f8', 'belly', 'cute'],
  [8, 'octo', 0.82, '#3878c8', '#283048', '#c0d8f0', 'belly spots', 'round'],
  [9, 'octo', 1.0, '#3060a8', '#c8a050', '#c0d4f0', 'back:shell belly spots', 'angry'],
  // 10-12 · phalène de lune
  [10, 'larva', 0.74, '#7090c8', '#f0e080', '#e0e8f8', 'spots top:antennae', 'cute'],
  [11, 'larva', 0.78, '#c8c8e0', '#a0a0c8', '#f0f0f8', 'cocoon', 'sleepy'],
  [12, 'insect', 1.0, '#e8d8a0', '#e8b840', '#f8f0e0', 'wings:moth top:antennae belly', 'round'],
  // 13-15 · perce-oreille
  [13, 'larva', 0.74, '#c09050', '#7a4a8a', '#e8d0a8', 'spots top:horn', 'dot'],
  [14, 'larva', 0.78, '#8a7050', '#b0a8b8', '#c8b8a0', 'cocoon', 'angry'],
  [15, 'insect', 1.0, '#7a4030', '#c89050', '#e0c8a0', 'pincers top:antennae wings:insect belly', 'angry'],
  // 16-18 · alouette
  [16, 'bird', 0.62, '#b08860', '#7a5838', '#f0e0c0', 'belly top:tuft tail:feather', 'cute'],
  [17, 'bird', 0.82, '#a07850', '#d8b070', '#f0e0c0', 'belly wings:feather top:crest tail:feather', 'round'],
  [18, 'bird', 1.0, '#8a6040', '#e0c070', '#f8ecd0', 'belly wings:feather top:crest tail:feather beak:hook', 'angry'],
  // 19-20 · campagnol
  [19, 'quad', 0.62, '#9a7a58', '#c09878', '#e8d8c0', 'ears:round tail:thin snout belly bighead', 'cute'],
  [20, 'quad', 0.9, '#7a5a40', '#a07858', '#e0d0b0', 'ears:round tail:thin snout mouth:fang', 'angry'],
  // 21-22 · condor
  [21, 'bird', 0.7, '#504848', '#f0f0e8', '#e0d8d0', 'wings:feather beak:hook top:tuft belly', 'angry'],
  [22, 'bird', 0.98, '#403838', '#e8e0d8', '#d0c0b0', 'wings:feather beak:hook mask top:crest tail:feather', 'angry'],
  // 23-24 · sangsue
  [23, 'serpent', 0.7, '#7a5090', '#c0a0d0', '#d8c8e0', 'belly stripes', 'dot'],
  [24, 'serpent', 0.95, '#6a5070', '#8a7050', '#c8b8a8', 'stripes hood mouth:fang belly', 'angry'],
  // 25-26 · loir électrique
  [25, 'quad', 0.65, '#a8a8c8', '#f0d040', '#e8e8f0', 'ears:round tail:bushy belly cheeks bighead', 'cute'],
  [26, 'quad', 0.92, '#8888b0', '#f8d830', '#e0e0f0', 'ears:pointy tail:bushy stripes belly', 'angry'],
  // 27-28 · varan des dunes
  [27, 'quad', 0.7, '#d8b878', '#a07840', '#f0e0b8', 'tail:spike stripes belly slim', 'dot'],
  [28, 'quad', 0.95, '#c8a060', '#806030', '#ecd8a8', 'tail:spike back:spikes stripes slim', 'angry'],
  // 29-31 · monstre de Gila
  [29, 'quad', 0.6, '#e88848', '#302828', '#f0c0a0', 'spots tail:club slim', 'dot'],
  [30, 'quad', 0.8, '#e07838', '#302828', '#f0b890', 'spots back:spikes tail:club', 'round'],
  [31, 'biped', 1.0, '#c86830', '#302828', '#e8b888', 'spots back:spikes tail:club belly arms:claws fat', 'angry'],
  // 32-34 · porc-épic venimeux
  [32, 'quad', 0.6, '#8a6aa0', '#e0d0f0', '#d8c8e0', 'back:spikes ears:round snout', 'cute'],
  [33, 'quad', 0.8, '#76589a', '#f0e8ff', '#d0c0e0', 'back:spikes ears:round snout top:horn', 'angry'],
  [34, 'biped', 1.0, '#605080', '#a89890', '#d0c8d8', 'back:spikes top:horn arms:claws belly tail:spike fat', 'angry'],
  // 35-36 · cristal chantant
  [35, 'orb', 0.7, '#e8b0d0', '#f8e8f8', '#fff4fb', 'shape:crystal cheeks', 'cute'],
  [36, 'orb', 0.9, '#a888c8', '#f0b8e0', '#f8f0ff', 'shape:crystal back:crystals arms:stubs', 'round'],
  // 37-38 · colibri de feu
  [37, 'bird', 0.6, '#e86838', '#f8c040', '#f8e0c0', 'wings:insect beak:long top:tuft belly', 'cute'],
  [38, 'bird', 0.85, '#f08030', '#f8d848', '#f8e8c8', 'wings:feather beak:long top:flame tail:feather belly', 'round'],
  // 39-40 · écureuil fleuri
  [39, 'quad', 0.65, '#e8a0b8', '#f06090', '#fff0f0', 'ears:tuft tail:bushy belly cheeks', 'cute'],
  [40, 'quad', 0.92, '#e090b0', '#c84080', '#fff0f4', 'ears:tuft tail:bushy back:flowers belly', 'round'],
  // 41-42 · martinet des grottes
  [41, 'orb', 0.62, '#6a5890', '#a080c8', '#d0c0e8', 'wings:bat ears:pointy mouth:fang', 'dot'],
  [42, 'orb', 0.9, '#4a3a70', '#8a5ab0', '#c0b0d8', 'wings:bat ears:pointy mouth:fang', 'angry'],
  // 43-45 · morelle noire
  [43, 'plant', 0.62, '#383050', '#58a848', '#e0d8f0', 'plant:bulb', 'cute'],
  [44, 'plant', 0.82, '#7050a0', '#b080d8', '#f0e8f8', 'plant:flower', 'sleepy'],
  [45, 'humanoid', 1.0, '#58a050', '#9050b0', '#f0d8f0', 'robe top:bulb arms:paws', 'round'],
  // 46-47 · champignon spectral
  [46, 'blob', 0.65, '#d8d0c0', '#7a5a9a', '#f0f0f8', 'top:cap', 'glow'],
  [47, 'ghost', 0.95, '#c8c0d8', '#6a4a8a', '#e8e0f0', 'top:cap arms:stubs', 'glow'],
  // 48-49 · ibis scribe
  [48, 'bird', 0.7, '#f0ece0', '#303030', '#e8d8c8', 'beak:long wings:feather', 'dot'],
  [49, 'bird', 0.98, '#e8e0d0', '#2a6a8a', '#f0e8d8', 'beak:long wings:feather top:crest tail:feather', 'glow'],
  // 50-51 · ver de terre géant
  [50, 'serpent', 0.65, '#d89090', '#b06868', '#f0c0c0', 'stripes', 'dot'],
  [51, 'serpent', 0.98, '#b87070', '#8a4a4a', '#e0b0a8', 'stripes mouth:fang', 'angry'],
  // 52-53 · martre des toits
  [52, 'quad', 0.65, '#a87850', '#f0e0c8', '#f0e0c8', 'ears:round tail:bushy belly slim', 'cute'],
  [53, 'quad', 0.95, '#e8e8f0', '#303040', '#ffffff', 'ears:pointy tail:bushy mask slim', 'angry'],
  // 54-55 · macareux
  [54, 'bird', 0.65, '#303848', '#f07830', '#f8f8f0', 'belly', 'round'],
  [55, 'bird', 0.95, '#283040', '#f05830', '#f8f8f0', 'belly wings:feather top:crest', 'angry'],
  // 56-57 · mangouste bagarreuse
  [56, 'biped', 0.65, '#b89870', '#7a5a3a', '#e8d8b8', 'ears:round tail:bushy belly arms:fists slim', 'angry'],
  [57, 'biped', 0.95, '#a07850', '#d04030', '#e0d0b0', 'ears:round tail:bushy belly arms:fists stripes', 'angry'],
  // 58-59 · faon de braise
  [58, 'quad', 0.65, '#d87848', '#f8e0b8', '#f8e0c0', 'ears:long spots tail:puff slim', 'cute'],
  [59, 'quad', 1.0, '#b85a30', '#f08030', '#f0d0a0', 'top:antlers ears:pointy back:flame belly slim', 'round'],
  // 60-62 · palétuvier
  [60, 'orb', 0.6, '#a08050', '#60b0e0', '#e0d0a8', 'top:sprout', 'cute'],
  [61, 'biped', 0.82, '#6a9050', '#60a0d8', '#c8e0a8', 'top:sprout belly arms:none slim', 'round'],
  [62, 'plant', 1.0, '#5a7040', '#4a9040', '#c0d8a0', 'plant:tree', 'angry'],
  // 63-65 · lièvre devin
  [63, 'quad', 0.62, '#e0c890', '#a070c0', '#f8f0e0', 'ears:long belly tail:puff', 'sleepy'],
  [64, 'biped', 0.85, '#d8b880', '#9060b8', '#f8ecd8', 'ears:long belly top:gem', 'sleepy'],
  [65, 'humanoid', 1.0, '#c8a870', '#8050b0', '#f0e0c0', 'ears:long robe top:gem', 'glow'],
  // 66-68 · musaraigne lutteuse
  [66, 'biped', 0.62, '#8a8a98', '#e8b080', '#d8d8e0', 'ears:round snout belly arms:fists tail:thin bighead', 'angry'],
  [67, 'biped', 0.85, '#7a7a90', '#e8a060', '#d0d0dc', 'ears:round snout belly arms:big tail:thin', 'angry'],
  [68, 'biped', 1.05, '#6a6a80', '#d89050', '#c8c8d8', 'ears:round snout belly arms:big stripes fat', 'angry'],
  // 69-71 · drosera
  [69, 'plant', 0.62, '#78a848', '#e04858', '#e8f0c0', 'plant:pod', 'cute'],
  [70, 'plant', 0.82, '#6a9840', '#d03850', '#e0e8b8', 'plant:trap', 'round'],
  [71, 'plant', 1.02, '#5a8838', '#c02848', '#d8e0b0', 'plant:trap', 'angry'],
  // 72-73 · nudibranche
  [72, 'blob', 0.65, '#a060d0', '#f0a030', '#f0d8f8', 'back:spikes drips', 'cute'],
  [73, 'blob', 0.98, '#8040c0', '#f8c040', '#f0d0f8', 'back:flowers top:crown', 'round'],
  // 74-76 · golem de galets
  [74, 'golem', 0.6, '#9a9080', '#b8b0a0', '#d0c8b8', 'arms:none', 'dot'],
  [75, 'golem', 0.82, '#8a8070', '#a89880', '#c8c0b0', '', 'angry'],
  [76, 'golem', 1.05, '#7a7060', '#c07040', '#c0b8a8', 'top:tuft', 'angry'],
  // 77-78 · pierre ponce
  [77, 'orb', 0.62, '#b0a090', '#f07030', '#d8d0c0', 'spots top:flame', 'angry'],
  [78, 'orb', 0.95, '#706058', '#f86020', '#a09088', 'spots top:flame arms:stubs', 'angry'],
  // 79-80 · bernard-l'ermite perlier
  [79, 'crab', 0.66, '#e07050', '#e8c8a0', '#f0e0d0', 'back:shell', 'round'],
  [80, 'crab', 0.84, '#d06888', '#e8d0f0', '#f8f0f8', 'back:pearl', 'round'],
  // 81-82 · bobine électrique
  [81, 'orb', 0.62, '#c88848', '#e8e0c0', '#f0e8d0', 'magnets band', 'single'],
  [82, 'orb', 1.0, '#a87040', '#f0e040', '#e8e0c8', 'shape:cube magnets band top:bulb', 'visor'],
  // 83 · paon nacré
  [83, 'bird', 0.95, '#4890a8', '#f0e0f8', '#d0f0f0', 'tail:feather wings:feather top:crest belly', 'round'],
  // 84-85 · outarde coureuse
  [84, 'bird', 0.7, '#c0a070', '#806040', '#f0e8d8', 'belly top:tuft', 'round'],
  [85, 'bird', 1.0, '#b09060', '#e8e0d0', '#f4ecdc', 'belly top:crest wings:feather tail:feather fat', 'angry'],
  // 86-87 · phoque des banquises
  [86, 'blob', 0.7, '#c8d0d8', '#8898a8', '#f0f4f8', 'arms:stubs', 'cute'],
  [87, 'blob', 1.0, '#8898b8', '#e0f0f8', '#f0f8ff', 'arms:stubs mouth:fang', 'angry'],
  // 88-89 · goudron vivant
  [88, 'blob', 0.68, '#383040', '#806898', '#585060', 'drips', 'glow'],
  [89, 'blob', 1.0, '#2a2430', '#9050b0', '#484050', 'drips arms:stubs mouth:open', 'glow'],
  // 90-91 · oursin des glaces
  [90, 'orb', 0.72, '#6a4a90', '#a080c8', '#d0c0e8', 'back:spikes', 'dot'],
  [91, 'orb', 0.95, '#6080b0', '#c0e8f8', '#e8f4ff', 'back:crystals', 'angry'],
  // 92-94 · miasme des marais
  [92, 'ghost', 0.72, '#9878b8', '#c0a0e0', '#e8e0f0', '', 'glow'],
  [93, 'ghost', 0.85, '#7858a0', '#b080d0', '#e0d0f0', 'arms:claws', 'angry'],
  [94, 'ghost', 1.02, '#584080', '#e04070', '#d0c0e8', 'arms:claws ears:pointy', 'angry'],
  // 95 · basaltisaure
  [95, 'serpent', 1.05, '#504848', '#e06030', '#787070', 'stripes top:horns belly', 'angry'],
  // 96-97 · aye-aye hypnotiseur
  [96, 'biped', 0.75, '#5a5068', '#f0d040', '#a898a8', 'ears:round tail:bushy', 'glow'],
  [97, 'biped', 1.0, '#403850', '#f8d830', '#988898', 'ears:round tail:bushy arms:claws', 'glow'],
  // 98-99 · homard des côtes
  [98, 'crab', 0.66, '#c04838', '#d86048', '#f0c8b8', '', 'round'],
  [99, 'crab', 0.84, '#a83828', '#e07050', '#f0c0b0', 'bigclaw', 'round'],
  // 100-101 · ampoule vivante
  [100, 'orb', 0.65, '#f0e070', '#808090', '#fff8d0', 'shape:bulb', 'cute'],
  [101, 'orb', 0.95, '#f8f0a0', '#e05030', '#fffbe0', 'shape:bulb arms:stubs', 'angry'],
  // 102-103 · chêne oracle
  [102, 'orb', 0.65, '#b08040', '#6a5030', '#8a6a40', 'top:cap', 'dot'],
  [103, 'plant', 1.0, '#7a5a38', '#4a8838', '#b0c890', 'plant:tree', 'glow'],
  // 104-105 · chacal des ruines
  [104, 'quad', 0.7, '#d0a060', '#3058a0', '#f0e0c0', 'ears:pointy tail:bushy belly slim', 'round'],
  [105, 'biped', 1.0, '#383030', '#d8b040', '#806050', 'ears:pointy tail:thin arms:claws mask slim', 'glow'],
  // 106 · gerboise frappeuse
  [106, 'biped', 0.9, '#d8b888', '#8a6040', '#f8ecd8', 'ears:long tail:thin belly arms:paws slim', 'angry'],
  // 107 · crevette-mante boxeuse
  [107, 'biped', 0.9, '#30a090', '#f05040', '#f0e070', 'top:antennae arms:fists stripes tail:fin', 'angry'],
  // 108 · capybara serein
  [108, 'quad', 0.9, '#a07850', '#806040', '#c8a880', 'ears:round snout fat', 'sleepy'],
  // 109-110 · rat des égouts
  [109, 'quad', 0.68, '#7a8060', '#a0b060', '#c0c0a0', 'ears:round tail:thin snout mouth:fang', 'angry'],
  [110, 'biped', 1.0, '#505840', '#90a040', '#a0a088', 'ears:round tail:thin top:crown arms:claws', 'angry'],
  // 111-112 · bœuf musqué
  [111, 'quad', 0.75, '#6a5440', '#a09080', '#c8b8a0', 'top:horns back:mane fat', 'angry'],
  [112, 'quad', 1.02, '#5a4838', '#908070', '#c0b098', 'top:curl back:mane fat', 'angry'],
  // 113 · tapir soigneur
  [113, 'quad', 0.92, '#504858', '#f0f0f0', '#f0e8f0', 'ears:round snout stripes belly fat', 'cute'],
  // 114 · phasme des bois
  [114, 'humanoid', 0.95, '#8a7048', '#5a9040', '#c0a878', 'top:sprout arms:paws slim', 'dot'],
  // 115 · sarigue mère
  [115, 'biped', 1.0, '#a8a0a8', '#f0c0c8', '#f0ecf0', 'ears:round tail:curl snout belly', 'round'],
  // 116-117 · poisson volant
  [116, 'fish', 0.7, '#4880c8', '#a0d0f0', '#e0f0f8', 'belly', 'round'],
  [117, 'fish', 0.95, '#3070b8', '#b0e0ff', '#e0f0ff', 'belly long', 'round'],
  // 118-119 · raie d'eau douce
  [118, 'fish', 0.7, '#c0a060', '#f0d040', '#f0e0b8', 'flat spots', 'round'],
  [119, 'fish', 0.98, '#506080', '#f8e040', '#c0c8d8', 'flat spots long', 'angry'],
  // 120-121 · méduse aurore
  [120, 'jelly', 0.7, '#80c0e8', '#c0a0f0', '#f0a0d0', 'gems', 'round'],
  [121, 'jelly', 1.0, '#a080e0', '#80f0d0', '#f8e060', 'gems', 'glow'],
  // 122 · loris des illusions
  [122, 'biped', 0.9, '#e8c0d8', '#a060c0', '#f8f0f8', 'ears:round belly mask', 'glow'],
  // 123 · jaguar des lianes
  [123, 'quad', 0.98, '#3a4a30', '#70a040', '#a0b080', 'ears:round tail:thin spots slim', 'glow'],
  // 124 · harfang des neiges
  [124, 'bird', 0.95, '#f0f4f8', '#a8c0e0', '#ffffff', 'top:tuft spots wings:feather', 'round'],
  // 125 · lynx d'orage
  [125, 'quad', 0.95, '#c8a868', '#f8e040', '#f0e8d0', 'ears:tuft tail:thin spots belly slim', 'angry'],
  // 126 · crapaud de lave
  [126, 'blob', 0.98, '#a04028', '#f08030', '#e8a060', 'spots arms:stubs mouth:open', 'angry'],
  // 127 · criquet géant
  [127, 'insect', 0.95, '#88a040', '#c0d060', '#e0e8a0', 'wings:insect top:antennae belly', 'angry'],
  // 128 · aurochs
  [128, 'quad', 1.02, '#4a3828', '#806048', '#e8dcc0', 'top:horns snout back:mane fat', 'angry'],
  // 129-130 · brochet des lacs
  [129, 'fish', 0.7, '#a0a868', '#d06040', '#e8e0c0', 'belly long', 'round'],
  [130, 'fish', 1.05, '#244868', '#d04838', '#a8c0d8', 'belly horn long', 'angry'],
  // 131 · narval passeur
  [131, 'fish', 1.0, '#7898c0', '#e0e8f0', '#e8f0f8', 'belly horn', 'round'],
  // 132 · caméléon mimétique
  [132, 'quad', 0.7, '#a0c060', '#e07090', '#e0f0c0', 'tail:curl belly spots', 'round'],
  // 133-136 · triton des sources
  [133, 'quad', 0.74, '#e8c098', '#f0a0a0', '#fff4e8', 'ears:fin tail:thin belly slim', 'cute'],
  [134, 'quad', 0.9, '#70b8e0', '#a0e0f8', '#e0f4ff', 'ears:fin tail:fin belly slim', 'round'],
  [135, 'quad', 0.9, '#f0d040', '#f8f0a0', '#fffbe0', 'ears:fin back:spikes tail:thin belly slim', 'angry'],
  [136, 'quad', 0.9, '#e06030', '#f8c050', '#f8e0c0', 'ears:fin back:flame tail:thin belly slim', 'round'],
  // 137 · créature numérique
  [137, 'orb', 0.9, '#e870a0', '#60c0e8', '#f8d0e0', 'shape:cube arms:stubs band', 'visor'],
  // 138-139 · poisson cuirassé fossile
  [138, 'fish', 0.7, '#8a8070', '#c8b890', '#c8c0b0', 'spots', 'angry'],
  [139, 'fish', 1.0, '#6a6458', '#b0a080', '#b8b0a0', 'horn spots long', 'angry'],
  // 140-141 · glyptodon fossile
  [140, 'quad', 0.7, '#8a7458', '#b09870', '#d0c0a0', 'back:shell snout fat', 'dot'],
  [141, 'quad', 1.0, '#766048', '#a08860', '#c8b898', 'back:shell tail:club snout fat', 'angry'],
  // 142 · libellule d'ambre fossile
  [142, 'insect', 1.0, '#b08850', '#e8c060', '#e8d8b0', 'wings:insect top:antennae stripes', 'glow'],
  // 143 · marmotte géante
  [143, 'quad', 1.05, '#8a6a50', '#5a4030', '#e8d8b8', 'ears:round belly snout bighead fat', 'sleepy'],
  // 144-146 · gardiens des réserves de Prismite
  [144, 'quad', 1.0, '#f8f8ff', '#90c8f0', '#ffffff', 'ears:round tail:ribbon top:gem slim', 'glow'],
  [145, 'quad', 1.0, '#e8d8a0', '#f8e040', '#f0f0e0', 'top:curl stripes slim', 'angry'],
  [146, 'biped', 1.05, '#302830', '#f06020', '#504048', 'ears:round arms:claws stripes fat', 'glow'],
  // 147-149 · vouivre
  [147, 'serpent', 0.68, '#6090d0', '#f0f0f8', '#e0e8f8', 'top:gem belly', 'cute'],
  [148, 'serpent', 0.9, '#4878c8', '#f8f8ff', '#e0e8ff', 'top:gem belly tail:ribbon', 'round'],
  [149, 'serpent', 1.05, '#e0a8d0', '#80d8e8', '#f8f0f8', 'top:horns wings:feather belly', 'round'],
  // 150 · créature du Projet M2
  [150, 'humanoid', 1.05, '#b8b0c8', '#9050c0', '#e8e0f0', 'top:horns tail:thin stripes arms:paws', 'angry'],
  // 151 · créature mythique de l'aurore
  [151, 'biped', 0.75, '#f8d8f0', '#a0d8f8', '#fff8ff', 'ears:round tail:ribbon top:halo', 'cute'],
];

export const DESIGNS: readonly Design[] = ROWS.map(([id, template, k, body, accent, cream, features, eye]) => ({
  id, template, k, body, accent, cream, features, eye,
}));

/** Formes Éveillées : la silhouette de l'espèce, des détails en plus, un accent qui change. */
export interface AwakenedDesign {
  id: string;
  accent?: string;
  body?: string;
  extra: string;
}

export const AWAKENED: readonly AwakenedDesign[] = [
  { id: 'moundbrock_awakened', accent: '#f070a0', extra: 'back:flowers' },
  { id: 'pyroram_forge', accent: '#a0a8b8', extra: 'back:spikes' },
  { id: 'pyroram_solar', accent: '#f8d040', extra: 'top:halo' },
  { id: 'diveropus_awakened', accent: '#a8b0c0', extra: 'top:crown' },
  { id: 'pincerwig_awakened', accent: '#e8d060', extra: 'arms:blades' },
  { id: 'highsoar_awakened', accent: '#f8f0c0', extra: 'top:crown' },
  { id: 'hareacle_awakened', accent: '#c070f0', extra: 'top:halo' },
  { id: 'pearlmit_awakened', accent: '#f8f0ff', extra: 'top:gem' },
  { id: 'miasmire_awakened', accent: '#f05090', extra: 'top:crown' },
  { id: 'mopossum_awakened', accent: '#f8a0b0', extra: 'top:crown' },
  { id: 'acridor_awakened', accent: '#e0f080', extra: 'wings:moth' },
  { id: 'abysspike_awakened', body: '#1c2c48', accent: '#f04040', extra: 'crown' },
  { id: 'fossifly_awakened', accent: '#f0d880', extra: 'wings:moth' },
  { id: 'syntherion_blade', accent: '#d04050', extra: 'arms:blades' },
  { id: 'syntherion_mind', accent: '#b080f8', extra: 'top:halo' },
];
