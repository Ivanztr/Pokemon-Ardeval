# Phase 6 — données nouvelles à reporter

La bible et le tableur donnent les villes, les routes, leurs biomes et obstacles, les rencontres, les dresseurs importants et les lieux des objets clés. Ils ne donnent pas les plans, les PNJ secondaires, ni les règles des mini-jeux. Tout ce qui suit est donc inventé, et à valider ou corriger. La liste générée des cartes, des zones et des dresseurs est dans [generated/monde.md](generated/monde.md).

## Repris des références

- **Villes, routes et lieux spéciaux** (bible) : 12 villes, 24 routes, biome et obstacle de chaque route, liaisons dans l'ordre de progression. Position sur la carte de la région lue sur le PNG.
- **Rencontres** (onglet Rencontres) : les 38 zones, taux et niveaux tels quels, statiques compris :
  - Marmontagne niv. 40 sur les Routes 13 et 16 ;
  - Artikodin, Électhor et Sulfura niv. 50 ;
  - Mewtwo niv. 70 ;
  - Mew niv. 30, quand 150 espèces sont capturées.
- **Champions, Conseil 4 et Maître** (onglet Dresseurs) : équipes et niveaux tels quels.
- **Objets clés, DE et Gemmes** (onglet Objets) : lieu et condition de chacun. Par exemple :
  - Bracelet Prisme et Gemme du starter remis par Aubépine après le badge 3 ;
  - Super Canne après le badge 3 et Méga Canne après le badge 7 ;
  - Lunettes Sable au Bazar de Brumemarais et Bottes Ignifugées à la forge de Dunesol après le badge 5 ;
  - Forfait Téléphérique à Cendrecime après le badge 6 ;
  - Flûte des Cimes au sommet de la Tour des Âmes ;
  - Laissez-passer de la Ligue sur la Route 20 avec 8 badges ;
  - DE01, DE03 et DE05 remises par Mila, Néréa et Ignace, DE02 par le gardien du phare, DE04 au Bazar de Dunesol ;
  - Bon de Vélo remis par Ivan Ohm.
- **Cadeaux et échanges** (onglet Pokédex) :
  - starters à Sylvebois, Port-Azur et Cendrecime s'ils n'ont pas été choisis ;
  - Kicklee/Tygnon au choix au Dojo de Voltaria ;
  - Porygon offert par un chercheur de Prismatech ;
  - Lokhlass offert à Givrecime et Évoli à Fleurville ;
  - Magicarpe vendu à Port-Azur ;
  - échanges Piafabec → Canarticho (Port-Azur) et Abra → M. Mime (Célestia) ;
  - fossiles ranimés à Voltaria.
- **Mont Zénith** (bible) : trois parties (grotte gelée, falaises enneigées, sommet), Grêle permanente, un seul refuge avec un lit à mi-chemin, pas de Centre, et la défaite renvoie au refuge.
- **Météo imposée** (bible) : Sable sur la Route 9 et à Dunesol, Pluie sur la Route 8 et à Brumemarais, Soleil au Cœur du Volcan, Grêle au Pic Glacé et au Mont Zénith.

## Inventé (à reporter)

### Cartes et PNJ

- **Plans des 109 cartes.** Ils comprennent les intérieurs (maisons, gares, bazar, forge, dojo, marché, phare, pension, salle de concours, salles de la Ligue) et l'emplacement des portes et des entrées :
  - Pic Glacé au nord de Givrecime ;
  - Cœur du Volcan sur la Route 12 ;
  - métro de Voltaria en deux stations ;
  - chaîne des salles de la Ligue, chaque porte s'ouvrant après la victoire ;
  - Sanctuaire derrière la salle de Valérian.
- **PNJ secondaires, panneaux et toutes leurs répliques.** Leurs noms aussi : Églantine, Loïc, Coralie, Braise, Solveig, Rose, Séléna…
- **Niveaux des créatures offertes :**

  | Créature offerte | Niveau |
  | --- | --: |
  | Blairgeon | 10 |
  | Poulpeau | 15 |
  | élèves du dojo | 25 |
  | Tritonelle | 25 |
  | Pixélys | 30 |
  | Agnelume | 30 |
  | Licornarval | 40 |
  | fossiles ranimés | 30 |

  Brochetin est vendu niv. 5 pour 500 pièces.
- **Les 70 dresseurs des routes et donjons et les 16 dresseurs d'arène** : noms, équipes et lignes de vue. Leurs créatures viennent des tables de la zone.
- **Objets au sol et cachés**, dont 38 DT. Les autres DT viennent des boutiques et des dresseurs :

  | Carte | Objets |
  | --- | --- |
  | Mines de Roccabrune | DT01, Super Potion, Super Bonbon, Fossile Dôme |
  | Routes 1 à 5 | Sphères, Potions, DT03, DT04 (Forêt), DT05, DT09 |
  | Port-Azur et ses alentours | DT10, DT11, DT12, Pierre Eau, Rappel Max |
  | Voltaria et ses alentours | DT13, DT21, DT22, DT24, DT28, DT31, DT41, Pierre Foudre, Élixir, Guérison |
  | Brumemarais, Route 9, Tour des Âmes | DT14, DT23, DT42, DT47, Huile, Hyper Potion |
  | Dunesol, Routes 10 et 11, Ruines | DT25, DT34, DT43, DT48, Huile Max (cachée), Fossile Mâchoire, Vieil Ambre |
  | Cendrecime et ses alentours | DT16, DT18, DT20, DT32, DT33, DT35 |
  | Givrecime à Fleurville | DT08, DT19, DT26, DT37, DT39, DT50, PP Plus et Élixir Max (cachés), Rappel Max |
  | Célestia à la Ligue | DT15, DT38, DT44, DT46, DT49 |

### Règles nouvelles

- **Rencontres** : une chance sur 10 par pas dans les herbes, en grotte et en surf. À la pêche, ça mord 3 fois sur 4.
- **Cherche-Objet** : portée de 8 cases.
- **Réserve Safari** (règles de la 1re génération) :
  - entrée à 500 pièces, avec 30 Sphères Safari et 500 pas ;
  - Caillou : capture ×2, mais la créature fuit 2 fois plus ;
  - Appât : capture ÷2, mais la créature fuit 4 fois moins ;
  - la créature fuit avec une probabilité de (2 × Vitesse) / 256 ;
  - la Sphère Safari compte ×1,5.
- **Concours de Fleurville** :
  - inscription à 200 pièces ;
  - charme = Amitié/255 × 50 + Niveau/100 × 20 + chance (0 à 30) ;
  - trois rivaux tirent entre 25 et 75 points ;
  - 1re victoire : un Super Bonbon ; victoires suivantes : 1 000 pièces.
- **Pension** :
  - 1 XP par pas, une créature à la fois ;
  - frais de 100 pièces + 100 par niveau gagné ;
  - la Gemme Sarimère est remise à 500 pas, comme le prévoit le tableur.
- **Sources chaudes de Cendrecime** : soignent l'équipe comme un Centre.
- **Ligue** : une défaite avant la victoire sur le Maître efface les victoires sur le Conseil.

### Remplaçants provisoires (l'histoire arrive en phase 7)

> Phase 7 : ces remplaçants ont été retirés, sauf `orion_open` (post-game). Voir [phase-7-nouveautes.md](phase-7-nouveautes.md).

| Dans la bible ou le tableur | En phase 6 |
| --- | --- |
| Lentille Spectrale remise par Sabine après son combat | donnée par une Guérisseuse de Brumemarais après le badge 4 |
| Grille de la Route 7, Câble Link, Porygon : « Acte 3 » | badge 6 |
| Badge d'accès Prismatech (infiltration, Acte 2) | pas encore obtenable : siège et Tour Prismatech fermés |
| Légendaires et Caverne Interdite « post-game » | drapeau `beat:valerian` |
| Route 24 ouverte par le gardien du téléphérique | drapeau `orion_open`, que personne ne pose encore |
| Gemmes des starters non choisis « offertes par Kaël » | phase 7 |
| Panthéon, Tour Aurore, Orion, combats de Léo, de la Team Éclipse et de Prismatech | phases 7 à 9 |

Objets encore impossibles à obtenir, tous liés à l'histoire : Sphère Maîtresse, Amplificateur Prisme, Badge d'accès Prismatech.
