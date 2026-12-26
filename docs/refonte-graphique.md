# Refonte graphique — ce qui a changé et ce qui a été inventé

Le plan est dans [plan-graphique.md](plan-graphique.md). Les formules, les données de combat, les cartes, les collisions et les sauvegardes n'ont pas changé.

## Phase 1 — Le monde

Avant/après : [villes](captures/comparaisons/phase-1-villes.png) · [lieux](captures/comparaisons/phase-1-lieux.png)

- **Netteté.** L'écran de 240 × 160 est agrandi d'un nombre entier : × 3 à 800 × 600, × 4 à 1024 × 768, × 5 à 1500 × 900. Le reste de la fenêtre est une bordure (`src/systems/display.ts`).
- **Palette commune** de 64 couleurs (`data-src/palette.ts`), pour le décor, les personnages et l'interface.
- **Décor.** Les 30 jeux de tuiles sont redessinés : bords arrondis entre les sols, arbres propres à chaque biome, maisons en relief, eau et lave animées. Le calque « sol » que lit la logique est resté le même.
- **Personnages.** Coiffures, tenues et accessoires différents, 4 directions, marche plus souple.

## Phase 2 — L'interface

Avant/après : [cinq écrans](captures/comparaisons/phase-2-avant-apres.png) · [douze écrans d'après](captures/comparaisons/phase-2-ecrans.png)

- **Police pixel** en deux tailles, avec tous les accents français, majuscules comprises. Une variante cernée de sombre sert quand le texte est posé sur le décor.
- **Cadres, menus et boîtes de dialogue** redessinés, avec un curseur animé et des icônes. Un menu s'élargit tout seul si un libellé est long.
- **Barres de PV.** Elles glissent ; la part perdue reste claire un instant, puis fond. Sous 20 %, la barre clignote en combat.
- **Combat.** Quatre boutons de couleur, attaques sur des cartes à la couleur de leur type, bouton ÉVEIL, étiquettes de statut. La Sphère lancée a le même dessin que dans les menus.
- **Tous les autres écrans** : titre, chargement, Codex, équipe, Résumé, Sac, Boutique, PC, Profil, carte de la région, options, saisie du nom, évolution, Réserve, table des types, mode debug, générique.

Trois changements de présentation :

- **PC** : l'Ardelin surligné s'affiche à gauche, avec ses types.
- **Carte de la région** : le nom du lieu s'écrit sur la carte, à côté du curseur. La note dispose de deux lignes.
- **Boutique** : la liste montre les prix sans le mot « pièces », qui reste écrit à côté de votre argent.

## Phase 3 — Combats et finitions

Avant/après : [cinq écrans](captures/comparaisons/phase-3-avant-apres.png) · [douze décors de combat](captures/phase-3/51-fonds-de-combat.png) · [effets des 18 types](captures/phase-3/52-attaques-par-type.png) · [finitions sur la carte](captures/phase-3/53-finitions.png) · [météo](captures/phase-3/54-meteo.png) · [Éveil image par image](captures/phase-3/55-eveil.png) · [nageurs](captures/phase-3/56-nageurs.png)

### En combat

- **Décors.** Un fond peint pour chacun des 30 biomes, en plusieurs plans qui glissent à l'ouverture, avec des nuages qui dérivent et des socles assortis. En surf, l'eau remplace le sol.
- **Attaques.** Un effet par type, en trois variantes : physique, spéciale, de statut. S'y ajoutent des notes pour les attaques sonores, des pièces pour Pièces Volantes, une explosion et un drain de PV.
- **Météo.** Soleil, pluie, sable et grêle se voient à l'écran et s'installent peu à peu. Une étiquette donne leur nom.
- **Transitions.** Losanges (sauvage), Sphère géante (dresseur), éclats de prisme (combat important). L'écran de combat s'ouvre avec le même motif.
- **Entrées et sorties.** La créature sauvage apparaît en silhouette. La Sphère vole, s'ouvre et secoue. Éveil, Éveil Forcé et K.O. ont leur propre animation.
- **Dresseurs sans portrait** : leur personnage de la carte se présente sur le socle, agrandi deux fois.

### Sur la carte

- **Pas** : ombre qui reste au sol pendant un saut, poussière de course, traces dans la neige, le sable et la cendre, herbes qui s'ouvrent, éclaboussures du marais, sillage en surf.
- **Nageurs** : les 6 dresseurs nageurs sont dans l'eau jusqu'aux épaules, au milieu d'un rond d'écume. Ils flottent sur place et laissent un sillage en s'approchant (ajout après la validation de la phase 3 ; ils avaient l'air debout sur l'eau).
- **Ambiance de chaque biome** : feuilles, pétales, aiguilles, pollen, flocons, cendres, braises, lucioles, feux follets, éclats de prisme, vent.
- **Passages** : la caméra glisse d'une zone à la voisine au lieu de sauter. Les portes s'ouvrent et un rond noir se ferme sur le joueur.
- **Panneau de lieu** : une vue du paysage, le nom du lieu et celui du biome.

### Défaut de la phase 1 corrigé

La frange des hautes herbes passait devant tous les personnages, même ceux de la ligne du dessous, et cachait leur tête. Elle couvre maintenant les pieds de qui est dedans et rien d'autre (`src/scenes/overworld/map-layers.ts`).

### Fluidité

Mesure du 26 décembre 2026 sur les 115 cartes, dans le navigateur intégré : 0,4 ms de calcul par image en moyenne, au moins 130 images par seconde partout. La carte n'est plus dessinée pendant un combat.

## Données inventées, à relire

Rien de tout cela ne figure dans la bible ni dans le tableur.

| Sujet | Choix |
| --- | --- |
| Joueur | bonnet rouge à bande claire, écharpe jaune, manteau bleu, sac brun |
| Léo | cheveux roux en pointes, haut vert (il était bleu) |
| Infirmière | chignon brun, tenue et croix menthe (elle avait les cheveux roses et une croix rouge) |
| Autres personnages | tenues et coiffures de `data-src/people.ts`, quand la bible ne les décrit pas |
| Sphère | turquoise à croix dorée, au lieu du rond rouge et blanc |
| Badges | huit éclats taillés de couleurs différentes ; celui du Mont Zénith est blanc et or |
| Statuts | brûlure orange, gel bleu clair, paralysie jaune, poison violet, poison grave violet foncé, sommeil gris |
| Boutons de combat | ATTAQUE rouge, SAC orange, ÉQUIPE vert, FUITE bleu |
| Écran titre | logo doré avec un éclat de prisme en guise d'accent, lac et montagne sous un ciel bleu |
| Décors de combat | paysage de chaque biome (`scripts/lib/art/battle/recipes.ts`) : volcan en éruption, cascade de la jungle, vitrail de prisme du Sanctuaire… |
| Effets d'attaque | dessin, durée et moment du contact de chaque type (`src/ui/battle/fx/styles.ts`) |
| Ambiances | tableau biome → particules (`src/ui/ambience/kinds.ts`) |
| Durées | porte 150 ms, passage d'une zone à l'autre 440 ms (au lieu de 220 ms pour un pas), rond noir 260 ms |

Les 18 couleurs des types viennent toujours de `data-src/types.ts`.

## Vérifications

- `tests/art.test.ts` : palette, gabarits des personnages, cartes peintes, nageurs, agrandissement entier.
- `tests/ui.test.ts` : couleurs de l'interface, caractères de la police, et surtout **chaque texte du jeu mesuré dans sa boîte** : dialogues, messages de combat contre chaque dresseur, Codex, objets, attaques, étiquettes, Boutique, carte.
- `tests/battle-art.test.ts` : un décor complet par biome, un effet pour chacun des 18 types × 3 et des 165 attaques, ambiances et météo, le tout dans la palette commune.

Aperçus sans lancer le jeu : `npx tsx scripts/dev/preview-font.ts`, `preview-title.ts`, `preview-people.ts`, `preview-maps.ts`, `preview-battle.ts` et `preview-fx.ts`.

Les événements de combat indiquent maintenant l'attaque en cause (`move`), pour que l'écran choisisse l'effet. Aucun calcul ne s'en sert.

## Quatrième passe : matières et lumière (26 décembre 2026)

Demande : améliorer encore les graphismes et les textures. Cartes, collisions, rencontres et sauvegardes ne changent pas.

- **Matières** (`scripts/lib/art/texture.ts`) : sols, chemins, sable, roche et planchers ont des nuances douces, mélanges de deux couleurs de la palette. Le bruit se répète toutes les 8 cases pour limiter le nombre de tuiles.
- **Terrain** (`terrain.ts`) : bords de chemin et de plage irréguliers, rides du sable, coquillages, touffes, fleurs et cailloux ; eau plus sombre au large, avec des mailles de lumière animées ; hautes herbes en touffes.
- **Arbres, toits, reliefs** (`trees.ts`, `buildings.ts`, `masses.ts`) : trois formes de feuillage, ombres plus larges, tuiles de toit nuancées, briques nuancées.
- **Lumière** (`src/ui/ambience/light.ts`) : ombres de nuages, rayons sous les arbres, bords assombris selon le biome (table `LIGHTS`). Rien dans les intérieurs, dans le noir, ni pendant la pluie ou une tempête.
