/**
 * Évolutions attendues, extraites de l'onglet Pokédex de docs/Pokémon Ardéval – Équilibrage.xlsx.
 * Le numéro est celui du tableur : le Pokémon n° N reprend le rôle de l'espèce n° N.
 * « niv. 37 ou Câble Link » devient l'évolution par lien (niveau 37 ou Câble de Lien).
 * Fichier figé : ne le modifiez que si le tableur change.
 */
export type ExpectedEvolution =
  | { to: number; method: 'level'; level: number }
  | { to: number; method: 'item'; item: string }
  | { to: number; method: 'bond' };

export const SPREADSHEET_EVOLUTIONS: ExpectedEvolution[] = [
  { to: 2, method: 'level', level: 16 }, // Herbizarre
  { to: 3, method: 'level', level: 32 }, // Florizarre
  { to: 5, method: 'level', level: 16 }, // Reptincel
  { to: 6, method: 'level', level: 36 }, // Dracaufeu
  { to: 8, method: 'level', level: 16 }, // Carabaffe
  { to: 9, method: 'level', level: 36 }, // Tortank
  { to: 11, method: 'level', level: 7 }, // Chrysacier
  { to: 12, method: 'level', level: 10 }, // Papilusion
  { to: 14, method: 'level', level: 7 }, // Coconfort
  { to: 15, method: 'level', level: 10 }, // Dardargnan
  { to: 17, method: 'level', level: 18 }, // Roucoups
  { to: 18, method: 'level', level: 36 }, // Roucarnage
  { to: 20, method: 'level', level: 20 }, // Rattatac
  { to: 22, method: 'level', level: 20 }, // Rapasdepic
  { to: 24, method: 'level', level: 22 }, // Arbok
  { to: 26, method: 'item', item: 'thunder_stone' }, // Raichu
  { to: 28, method: 'level', level: 22 }, // Sablaireau
  { to: 30, method: 'level', level: 16 }, // Nidorina
  { to: 31, method: 'item', item: 'moon_stone' }, // Nidoqueen
  { to: 33, method: 'level', level: 16 }, // Nidorino
  { to: 34, method: 'item', item: 'moon_stone' }, // Nidoking
  { to: 36, method: 'item', item: 'moon_stone' }, // Mélodelfe
  { to: 38, method: 'item', item: 'fire_stone' }, // Feunard
  { to: 40, method: 'item', item: 'moon_stone' }, // Grodoudou
  { to: 42, method: 'level', level: 22 }, // Nosferalto
  { to: 44, method: 'level', level: 21 }, // Ortide
  { to: 45, method: 'item', item: 'leaf_stone' }, // Rafflesia
  { to: 47, method: 'level', level: 24 }, // Parasect
  { to: 49, method: 'level', level: 31 }, // Aéromite
  { to: 51, method: 'level', level: 26 }, // Triopikeur
  { to: 53, method: 'level', level: 28 }, // Persian
  { to: 55, method: 'level', level: 33 }, // Akwakwak
  { to: 57, method: 'level', level: 28 }, // Colossinge
  { to: 59, method: 'item', item: 'fire_stone' }, // Arcanin
  { to: 61, method: 'level', level: 25 }, // Têtarte
  { to: 62, method: 'item', item: 'water_stone' }, // Tartard
  { to: 64, method: 'level', level: 16 }, // Kadabra
  { to: 65, method: 'bond' }, // Alakazam
  { to: 67, method: 'level', level: 28 }, // Machopeur
  { to: 68, method: 'bond' }, // Mackogneur
  { to: 70, method: 'level', level: 21 }, // Boustiflor
  { to: 71, method: 'item', item: 'leaf_stone' }, // Empiflor
  { to: 73, method: 'level', level: 30 }, // Tentacruel
  { to: 75, method: 'level', level: 25 }, // Gravalanch
  { to: 76, method: 'bond' }, // Grolem
  { to: 78, method: 'level', level: 40 }, // Galopa
  { to: 80, method: 'level', level: 37 }, // Flagadoss
  { to: 82, method: 'level', level: 30 }, // Magnéton
  { to: 85, method: 'level', level: 31 }, // Dodrio
  { to: 87, method: 'level', level: 34 }, // Lamantine
  { to: 89, method: 'level', level: 38 }, // Grotadmorv
  { to: 91, method: 'item', item: 'water_stone' }, // Crustabri
  { to: 93, method: 'level', level: 25 }, // Spectrum
  { to: 94, method: 'bond' }, // Ectoplasma
  { to: 97, method: 'level', level: 26 }, // Hypnomade
  { to: 99, method: 'level', level: 28 }, // Krabboss
  { to: 101, method: 'level', level: 30 }, // Électrode
  { to: 103, method: 'item', item: 'leaf_stone' }, // Noadkoko
  { to: 105, method: 'level', level: 28 }, // Ossatueur
  { to: 110, method: 'level', level: 35 }, // Smogogo
  { to: 112, method: 'level', level: 42 }, // Rhinoféros
  { to: 117, method: 'level', level: 32 }, // Hypocéan
  { to: 119, method: 'level', level: 33 }, // Poissoroy
  { to: 121, method: 'item', item: 'water_stone' }, // Staross
  { to: 130, method: 'level', level: 20 }, // Léviator
  { to: 134, method: 'item', item: 'water_stone' }, // Aquali
  { to: 135, method: 'item', item: 'thunder_stone' }, // Voltali
  { to: 136, method: 'item', item: 'fire_stone' }, // Pyroli
  { to: 139, method: 'level', level: 40 }, // Amonistar
  { to: 141, method: 'level', level: 40 }, // Kabutops
  { to: 148, method: 'level', level: 30 }, // Draco
  { to: 149, method: 'level', level: 55 }, // Dracolosse
];
