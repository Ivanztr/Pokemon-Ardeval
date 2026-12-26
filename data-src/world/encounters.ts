/**
 * Rencontres sauvages : onglet Rencontres du tableur, recopié ligne par ligne.
 * Les noms du tableur sont remplacés par le numéro de rôle (Pokémon n° N = créature n° N du tableur),
 * suivi du nom du Pokémon en commentaire. Niveaux et taux sont ceux du tableur.
 * Méthodes : grass (Herbes), cave (Grotte), surf, old (Canne), good (Super Canne), super (Méga Canne),
 * safari ; les lignes « Statique » sont dans statics (les cartes posent la créature fixe).
 */
import type { EncounterSlot, EncounterZoneData } from '../../src/data/schema';

const s = (species: number, min: number, max: number, rate: number): EncounterSlot => ({ species, min, max, rate });

export const ENCOUNTERS_SRC: EncounterZoneData[] = [
  {
    id: 'route-01',
    name: 'Route 1',
    biome: 'Prairie',
    tables: {
      grass: [
        s(16, 2, 4, 40), // Roucool
        s(19, 2, 4, 40), // Rattata
        s(29, 3, 4, 7), // Nidoran♀
        s(32, 3, 4, 8), // Nidoran♂
        s(25, 3, 5, 5), // Pikachu
      ],
    },
    statics: [],
  },
  {
    id: 'route-02',
    name: 'Route 2',
    biome: 'Sentier rocheux',
    tables: {
      grass: [
        s(21, 5, 7, 35), // Piafabec
        s(27, 5, 7, 30), // Sabelette
        s(74, 5, 7, 25), // Racaillou
        s(23, 5, 7, 10), // Abo
      ],
    },
    statics: [],
  },
  {
    id: 'mines-roccabrune',
    name: 'Mines de Roccabrune',
    biome: 'Grotte',
    tables: {
      cave: [
        s(41, 6, 9, 35), // Nosferapti
        s(74, 6, 9, 25), // Racaillou
        s(66, 7, 9, 15), // Machoc
        s(50, 7, 9, 15), // Taupiqueur
        s(95, 8, 10, 5), // Onix
        s(35, 8, 8, 5), // Mélofée
      ],
    },
    statics: [],
  },
  {
    id: 'route-03',
    name: 'Route 3',
    biome: 'Lisière boisée',
    tables: {
      grass: [
        s(10, 6, 8, 25), // Chenipan
        s(13, 6, 8, 25), // Aspicot
        s(16, 7, 9, 20), // Roucool
        s(39, 7, 9, 10), // Rondoudou
        s(43, 7, 9, 10), // Mystherbe
        s(69, 7, 9, 10), // Chétiflor
      ],
    },
    statics: [],
  },
  {
    id: 'foret-sylvebois',
    name: 'Forêt de Sylvebois',
    biome: 'Forêt',
    tables: {
      grass: [
        s(11, 9, 11, 15), // Chrysacier
        s(14, 9, 11, 15), // Coconfort
        s(46, 10, 12, 20), // Paras
        s(48, 10, 12, 20), // Mimitoss
        s(43, 10, 12, 15), // Mystherbe
        s(69, 10, 12, 15), // Chétiflor
      ],
    },
    statics: [],
  },
  {
    id: 'route-04',
    name: 'Route 4',
    biome: 'Rivière forestière',
    tables: {
      grass: [
        s(16, 13, 15, 25), // Roucool
        s(48, 12, 14, 20), // Mimitoss
        s(46, 12, 14, 20), // Paras
        s(102, 13, 15, 15), // Noeunoeuf
        s(114, 14, 16, 10), // Saquedeneu
        s(25, 12, 14, 10), // Pikachu
      ],
      old: [
        s(129, 5, 10, 100), // Magicarpe
      ],
      good: [
        s(60, 15, 25, 60), // Ptitard
        s(118, 15, 25, 40), // Poissirène
      ],
    },
    statics: [],
  },
  {
    id: 'route-05',
    name: 'Route 5',
    biome: 'Plage',
    tables: {
      grass: [
        s(98, 15, 17, 30), // Krabby
        s(54, 15, 17, 25), // Psykokwak
        s(21, 16, 18, 25), // Piafabec
        s(52, 15, 17, 20), // Miaouss
      ],
      surf: [
        s(72, 20, 30, 100), // Tentacool
      ],
    },
    statics: [],
  },
  {
    id: 'port-azur',
    name: 'Port-Azur',
    biome: 'Côte',
    tables: {
      good: [
        s(90, 15, 25, 60), // Kokiyas
        s(98, 15, 25, 40), // Krabby
      ],
    },
    statics: [],
  },
  {
    id: 'route-06',
    name: 'Route 6',
    biome: 'Pont maritime',
    tables: {
      grass: [
        s(17, 20, 22, 25), // Roucoups
        s(84, 20, 22, 25), // Doduo
        s(54, 20, 22, 20), // Psykokwak
        s(79, 20, 22, 15), // Ramoloss
        s(52, 20, 22, 15), // Miaouss
      ],
    },
    statics: [],
  },
  {
    id: 'centrale-voltaria',
    name: 'Centrale de Voltaria',
    biome: 'Intérieur industriel',
    tables: {
      cave: [
        s(81, 25, 28, 35), // Magnéti
        s(100, 25, 28, 35), // Voltorbe
        s(25, 25, 27, 20), // Pikachu
        s(125, 28, 30, 10), // Élektek
      ],
    },
    statics: [],
  },
  {
    id: 'route-07',
    name: 'Route 7',
    biome: 'Zone industrielle',
    tables: {
      grass: [
        s(109, 26, 28, 30), // Smogo
        s(88, 26, 28, 30), // Tadmorv
        s(81, 26, 28, 20), // Magnéti
        s(20, 27, 29, 20), // Rattatac
      ],
    },
    statics: [],
  },
  {
    id: 'route-08',
    name: 'Route 8',
    biome: 'Marécages',
    tables: {
      grass: [
        s(23, 27, 29, 25), // Abo
        s(44, 28, 30, 20), // Ortide
        s(47, 28, 30, 15), // Parasect
        s(54, 27, 29, 15), // Psykokwak
        s(48, 27, 29, 15), // Mimitoss
        s(61, 28, 30, 10), // Têtarte
      ],
    },
    statics: [],
  },
  {
    id: 'tour-des-ames',
    name: 'Tour des Âmes',
    biome: 'Tour hantée',
    tables: {
      cave: [
        s(92, 28, 32, 70), // Fantominus
        s(41, 28, 30, 20), // Nosferapti
        s(93, 32, 34, 10), // Spectrum
      ],
    },
    statics: [],
  },
  {
    id: 'route-09',
    name: 'Route 9',
    biome: 'Dunes',
    tables: {
      grass: [
        s(27, 30, 33, 35), // Sabelette
        s(50, 30, 32, 25), // Taupiqueur
        s(104, 30, 32, 20), // Osselait
        s(84, 30, 32, 20), // Doduo
      ],
    },
    statics: [],
  },
  {
    id: 'ruines-dunesol',
    name: 'Ruines de Dunesol',
    biome: 'Ruines',
    tables: {
      cave: [
        s(104, 32, 34, 30), // Osselait
        s(28, 33, 35, 20), // Sablaireau
        s(63, 30, 32, 20), // Abra
        s(42, 33, 35, 20), // Nosferalto
        s(111, 33, 35, 10), // Rhinocorne
      ],
    },
    statics: [],
  },
  {
    id: 'route-10',
    name: 'Route 10',
    biome: 'Canyon Écarlate',
    tables: {
      grass: [
        s(75, 34, 36, 25), // Gravalanch
        s(111, 34, 36, 20), // Rhinocorne
        s(56, 33, 35, 20), // Férosinge
        s(132, 33, 35, 15), // Métamorph
        s(51, 35, 37, 10), // Triopikeur
        s(95, 34, 36, 10), // Onix
      ],
    },
    statics: [],
  },
  {
    id: 'route-11',
    name: 'Route 11',
    biome: 'Pentes volcaniques',
    tables: {
      grass: [
        s(37, 35, 37, 30), // Goupix
        s(58, 35, 37, 30), // Caninos
        s(77, 35, 37, 25), // Ponyta
        s(56, 35, 37, 15), // Férosinge
      ],
    },
    statics: [],
  },
  {
    id: 'coeur-du-volcan',
    name: 'Cœur du Volcan',
    biome: 'Volcan',
    tables: {
      cave: [
        s(126, 38, 40, 25), // Magmar
        s(75, 38, 40, 25), // Gravalanch
        s(77, 38, 40, 20), // Ponyta
        s(42, 38, 40, 20), // Nosferalto
        s(78, 40, 40, 10), // Galopa
      ],
    },
    statics: [{ species: 146, level: 50 } /* Sulfura */],
  },
  {
    id: 'route-12',
    name: 'Route 12',
    biome: 'Côte de lave refroidie',
    tables: {
      grass: [
        s(22, 38, 40, 30), // Rapasdepic
        s(85, 38, 40, 20), // Dodrio
        s(77, 38, 40, 20), // Ponyta
        s(99, 38, 40, 15), // Krabboss
        s(55, 38, 40, 15), // Akwakwak
      ],
      surf: [
        s(73, 35, 40, 70), // Tentacruel
        s(86, 35, 40, 30), // Otaria
      ],
    },
    statics: [],
  },
  {
    id: 'route-13',
    name: 'Route 13',
    biome: 'Forêt de conifères',
    tables: {
      grass: [
        s(102, 38, 40, 25), // Noeunoeuf
        s(96, 38, 40, 25), // Soporifik
        s(17, 38, 40, 25), // Roucoups
        s(44, 38, 40, 15), // Ortide
        s(114, 39, 41, 10), // Saquedeneu
      ],
    },
    statics: [{ species: 143, level: 40 } /* Ronflex */],
  },
  {
    id: 'route-14',
    name: 'Route 14',
    biome: 'Col enneigé',
    tables: {
      grass: [
        s(67, 40, 42, 25), // Machopeur
        s(75, 40, 42, 25), // Gravalanch
        s(22, 40, 42, 25), // Rapasdepic
        s(53, 40, 42, 15), // Persian
        s(124, 41, 43, 10), // Lippoutou
      ],
    },
    statics: [],
  },
  {
    id: 'pic-glace',
    name: 'Pic Glacé',
    biome: 'Sommet gelé',
    tables: {
      cave: [
        s(124, 44, 46, 25), // Lippoutou
        s(42, 44, 46, 25), // Nosferalto
        s(87, 44, 46, 20), // Lamantine
        s(91, 44, 46, 15), // Crustabri
        s(95, 44, 46, 15), // Onix
      ],
    },
    statics: [{ species: 144, level: 50 } /* Artikodin */],
  },
  {
    id: 'pics-orageux',
    name: 'Pics Orageux',
    biome: 'Falaises foudroyées',
    tables: {
      cave: [
        s(82, 44, 46, 30), // Magnéton
        s(101, 44, 46, 30), // Électrode
        s(125, 44, 46, 20), // Élektek
        s(26, 44, 46, 20), // Raichu
      ],
    },
    statics: [{ species: 145, level: 50 } /* Électhor */],
  },
  {
    id: 'route-15',
    name: 'Route 15',
    biome: 'Toundra',
    tables: {
      grass: [
        s(53, 42, 44, 25), // Persian
        s(85, 42, 44, 25), // Dodrio
        s(17, 42, 44, 25), // Roucoups
        s(111, 42, 44, 15), // Rhinocorne
        s(124, 42, 44, 10), // Lippoutou
      ],
    },
    statics: [],
  },
  {
    id: 'lac-miroir',
    name: 'Lac Miroir',
    biome: 'Lac de montagne',
    tables: {
      grass: [
        s(55, 42, 44, 50), // Akwakwak
        s(61, 42, 44, 50), // Têtarte
      ],
      surf: [
        s(54, 40, 45, 50), // Psykokwak
        s(86, 40, 45, 45), // Otaria
        s(131, 40, 45, 5), // Lokhlass
      ],
      good: [
        s(118, 30, 40, 85), // Poissirène
        s(147, 30, 40, 15), // Minidraco
      ],
      super: [
        s(119, 40, 45, 60), // Poissoroy
        s(130, 40, 45, 30), // Léviator
        s(148, 40, 45, 10), // Draco
      ],
    },
    statics: [],
  },
  {
    id: 'route-16',
    name: 'Route 16',
    biome: 'Champs de fleurs',
    tables: {
      grass: [
        s(35, 42, 44, 20), // Mélofée
        s(70, 42, 44, 20), // Boustiflor
        s(40, 42, 44, 15), // Grodoudou
        s(12, 42, 44, 15), // Papilusion
        s(15, 42, 44, 15), // Dardargnan
        s(97, 42, 44, 15), // Hypnomade
      ],
    },
    statics: [{ species: 143, level: 40 } /* Ronflex */],
  },
  {
    id: 'route-17',
    name: 'Route 17',
    biome: 'Falaises de Ventcourt',
    tables: {
      grass: [
        s(18, 46, 48, 25), // Roucarnage
        s(22, 46, 48, 25), // Rapasdepic
        s(85, 46, 48, 20), // Dodrio
        s(42, 46, 48, 20), // Nosferalto
        s(83, 46, 48, 10), // Canarticho
      ],
    },
    statics: [],
  },
  {
    id: 'route-18',
    name: 'Route 18',
    biome: 'Sentier des nuages',
    tables: {
      grass: [
        s(18, 46, 48, 25), // Roucarnage
        s(64, 46, 48, 20), // Kadabra
        s(97, 46, 48, 20), // Hypnomade
        s(49, 46, 48, 20), // Aéromite
        s(36, 46, 48, 15), // Mélodelfe
      ],
    },
    statics: [],
  },
  {
    id: 'route-19',
    name: 'Route 19',
    biome: 'Mer tropicale',
    tables: {
      surf: [
        s(72, 30, 40, 60), // Tentacool
        s(116, 30, 40, 30), // Hypotrempe
        s(86, 30, 40, 10), // Otaria
      ],
      good: [
        s(116, 25, 35, 50), // Hypotrempe
        s(120, 25, 35, 50), // Stari
      ],
    },
    statics: [],
  },
  {
    id: 'grotte-marine',
    name: 'Grotte Marine',
    biome: 'Grotte côtière',
    tables: {
      cave: [
        s(42, 30, 35, 40), // Nosferalto
        s(99, 30, 35, 30), // Krabboss
        s(79, 30, 35, 30), // Ramoloss
      ],
      surf: [
        s(86, 30, 35, 40), // Otaria
        s(54, 30, 35, 30), // Psykokwak
        s(73, 30, 35, 20), // Tentacruel
        s(87, 35, 35, 10), // Lamantine
      ],
    },
    statics: [],
  },
  {
    id: 'reserve-safari',
    name: 'Île Corallia (Réserve Safari)',
    biome: 'Jungle, mangrove',
    tables: {
      safari: [
        s(102, 30, 35, 20), // Noeunoeuf
        s(111, 30, 35, 15), // Rhinocorne
        s(115, 30, 35, 10), // Kangourex
        s(128, 30, 35, 10), // Tauros
        s(123, 30, 35, 10), // Insécateur
        s(127, 30, 35, 10), // Scarabrute
        s(108, 30, 35, 10), // Excelangue
        s(46, 30, 35, 10), // Paras
        s(113, 30, 35, 5), // Leveinard
      ],
    },
    statics: [],
  },
  {
    id: 'route-20',
    name: 'Route 20',
    biome: 'Plateau d\'altitude',
    tables: {
      grass: [
        s(30, 48, 50, 20), // Nidorina
        s(33, 48, 50, 20), // Nidorino
        s(85, 48, 50, 20), // Dodrio
        s(53, 48, 50, 15), // Persian
        s(18, 48, 50, 15), // Roucarnage
        s(112, 50, 50, 10), // Rhinoféros
      ],
    },
    statics: [],
  },
  {
    id: 'route-victoire',
    name: 'Route Victoire',
    biome: 'Grotte de cristal',
    tables: {
      cave: [
        s(67, 50, 53, 20), // Machopeur
        s(75, 50, 53, 20), // Gravalanch
        s(42, 50, 53, 20), // Nosferalto
        s(95, 50, 53, 15), // Onix
        s(105, 50, 53, 10), // Ossatueur
        s(112, 50, 53, 10), // Rhinoféros
        s(106, 50, 53, 3), // Kicklee
        s(107, 50, 53, 2), // Tygnon
      ],
    },
    statics: [],
  },
  {
    id: 'route-21',
    name: 'Route 21',
    biome: 'Toundra aux aurores',
    tables: {
      grass: [
        s(85, 52, 54, 25), // Dodrio
        s(53, 52, 54, 25), // Persian
        s(22, 52, 54, 25), // Rapasdepic
        s(87, 52, 54, 15), // Lamantine
        s(124, 52, 54, 10), // Lippoutou
      ],
    },
    statics: [],
  },
  {
    id: 'route-22',
    name: 'Route 22',
    biome: 'Mer volcanique',
    tables: {
      surf: [
        s(73, 40, 45, 70), // Tentacruel
        s(87, 40, 45, 30), // Lamantine
      ],
    },
    statics: [],
  },
  {
    id: 'caverne-interdite',
    name: 'Caverne Interdite',
    biome: 'Grotte (post-game)',
    tables: {
      cave: [
        s(132, 55, 60, 20), // Métamorph
        s(101, 55, 60, 20), // Électrode
        s(42, 55, 60, 20), // Nosferalto
        s(112, 55, 60, 15), // Rhinoféros
        s(47, 55, 60, 15), // Parasect
        s(94, 55, 60, 10), // Ectoplasma
      ],
    },
    statics: [{ species: 150, level: 70 } /* Mewtwo */],
  },
  {
    id: 'mont-zenith',
    name: 'Mont Zénith',
    biome: 'Plus haut sommet (post-game)',
    tables: {
      cave: [
        s(124, 60, 64, 25), // Lippoutou
        s(91, 60, 64, 20), // Crustabri
        s(87, 60, 64, 20), // Lamantine
        s(42, 60, 64, 20), // Nosferalto
        s(131, 62, 66, 10), // Lokhlass
        s(149, 65, 68, 5), // Dracolosse
      ],
    },
    // Cahier des charges : « Ronflex endormi ». Niveau nouveau (signalé).
    statics: [{ species: 143, level: 66 } /* Ronflex */],
  },
  {
    id: 'sanctuaire-originel',
    name: 'Sanctuaire Originel',
    biome: 'Sanctuaire (post-game)',
    tables: {
    },
    statics: [{ species: 151, level: 30 } /* Mew */],
  },
];
