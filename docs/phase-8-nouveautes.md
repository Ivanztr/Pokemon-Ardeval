# Phase 8 — données nouvelles à reporter

La bible donne les lieux, leur biome et les personnages ; la carte de référence donne la position des lieux. Tout ce qui se voit ou s'entend en plus (visages, couleurs des combats, musiques, sons) est inventé, à valider ou corriger.

## Repris des références

- **Carte de la région** : positions des villes, routes et lieux lues sur `Pokémon Ardéval – Carte et histoire.png` ; biomes et courtes descriptions tirés de la bible.
- **Habitats du Codex** : calculés à partir des 38 zones de l'onglet Rencontres, jamais recopiés.
- **Seuil d'Amitié de 150** pour l'Éveil : repère blanc sur la barre d'Amitié du résumé.

## Inventé (à reporter)

### Visages (`data-src/portraits.ts`)

27 portraits de 48 × 48 : le joueur, Léo, la Pr. Aubépine, Hélène, l'homme masqué, Kaël, Sabine, Torin, Nyx, Fontaine, les Ombres (un seul visage pour toutes), le policier, l'infirmière, le chercheur, les 8 Champions, le Conseil 4 et Valérian. Coiffures, couleurs et accessoires sont inventés. Un personnage sans portrait garde seulement son nom au-dessus de la boîte.

### Musiques et sons

- **38 thèmes provisoires originaux** (`data-src/audio/themes.ts`) : un par biome (30), le titre, 5 thèmes de combat, la victoire et l'évolution. Leurs noms sont inventés.
- **Choix du thème de combat** :

  | Adversaire | Thème | Transition |
  | --- | --- | --- |
  | Ardelin sauvage | Rencontre sauvage | volets |
  | Dresseur, Léo | Duel de dresseurs | cercle qui se ferme |
  | Champions, Conseil 4, Valérian, Fontaine, Aubépine, derniers combats de Léo | Le Champion | éclats de prisme |
  | Ombres, admins, Kaël | L'ombre de l'Éclipse | éclats de prisme |
  | Légendaires, ou équipe qui en contient un | Le prisme éveillé | éclats de prisme |

- **Effets sonores et cris** (`src/systems/audio/sounds.ts`) : tout est synthétisé, sans fichier audio. Le cri est calculé à partir du numéro et du poids de l'Ardelin : toujours le même, plus grave s'il est lourd.

### Couleurs et décors

- Couleurs de ciel et de lointain des combats, par biome (`data-src/world/biomes.ts`), et forme de l'horizon (`src/ui/battle/backdrop.ts`).
- Noms français des 30 biomes, affichés sur la carte de la région.

### Options

| Option | Valeurs | Par défaut |
| --- | --- | --- |
| Vitesse du texte | Lente, Normale, Rapide | Normale |
| Animations | Lente (× 0,6), Normale, Rapide (× 2), Coupées | Normale |
| Musique | 0 à 10 | 6 |
| Effets sonores | 0 à 10 | 8 |

« Animations » agit sur les transitions, les combats, le Safari et les évolutions. Les cinématiques de l'histoire gardent leur rythme.

### Choix d'interface

- Codex : un Ardelin seulement vu montre son image, ses types et ses habitats ; la taille, le poids et la description attendent la capture.
- Carte : les lieux sont tous visibles dès le départ ; les villes déjà visitées sont en rouge. L'Envol se choisit sur la même carte.
- Résumé : trois pages (infos, stats avec IV et EV, attaques). L'ordre des attaques se change hors combat.
- PC : on peut lire le résumé d'un Ardelin avant de le retirer.

## Sauvegarde

Format 4 : `options` contient maintenant les quatre réglages ci-dessus. Les parties des phases précédentes sont converties au chargement (« animations : non » devient « Coupées »).

## Ce qui reste

- **Phase 9** : mode debug, tests de bout en bout, vérification que les 151 Ardelins et les 15 Gemmes peuvent être obtenus, équilibrage.
- **Post-game** : Tournée des Champions, Ligue revanche, Tour Aurore, puis Orion.
- Le « Labo (test) » du menu reste jusqu'à la phase 9, où il deviendra le mode debug.
- La police reste « Trebuchet MS ».
