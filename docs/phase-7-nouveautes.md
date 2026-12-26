# Phase 7 — données nouvelles à reporter

La bible et le cahier des charges donnent les personnages, le déroulement des quatre actes, les deux twists, les indices et le thème des énigmes d'arène. Le tableur donne les équipes et les niveaux des combats importants. Les répliques exactes, les plans des lieux nouveaux, les Ombres et les solutions des énigmes n'y figurent pas : ils sont donc inventés, et à valider ou corriger.

Pour relire toutes les répliques : `data-src/dialogues/` (`act1.json` à `act4.json`, `postgame.json`, `trainers.json`).

## Repris des références

- **Déroulement** (bible) : les scènes des actes 1 à 4 dans l'ordre, l'épilogue, le générique, puis Kaël à Clairpré.
- **Combats** (onglet Dresseurs) : équipes et niveaux tels quels pour Léo (7 combats), Torin (2), Sabine (2), Nyx, Kaël, le garde du siège, Fontaine, Aubépine, Synthérion contrôlé (niv. 70) et le combat bonus de Kaël.
- **Éveil Forcé** : seulement les gardes, Fontaine et Aubépine. La Team Éclipse n'éveille jamais ses Ardelins ; Kaël le fait seulement après le générique.
- **Objets** : Bracelet Prisme et Gemme du starter à Port-Azur, Lentille Spectrale par Sabine, Journal brûlé à l'Île Cendrée, Gemmes des deux autres starters par Kaël.
- **Énigmes d'arène** (thèmes de la bible) : wagonnets, fleurs et lianes, courants, interrupteurs, dalles et sables mouvants, plateformes sur la lave, glace et blocs, téléporteurs et miroirs.

### Où sont les indices sur Aubépine

| Indice de la bible | Dans le jeu |
| --- | --- |
| Elle arrive juste après les attaques | Port-Azur, centrale de Voltaria, arène de Cendrecime, tour de Célestia |
| Elle demande à voir les badges | labo, centrale de Voltaria |
| Photo au visage rayé, logo Prismatech | objets du labo de Clairpré |
| « Chercheuse aux cheveux gris » | l'Ancienne de Brumemarais |
| Les Ardelins du labo ont peur d'elle | petite scène au labo après le 1er badge |
| Appel anonyme | la police de Célestia l'a tracé jusqu'à une cabine de Clairpré |

## Inventé (à reporter)

### Personnages et combats

- **14 combats contre des Ombres et des gardes de plus.** Leurs Ardelins viennent des zones voisines. Chaque Ombre raconte pourquoi elle est là quand on la bat.

  | Lieu | Dresseurs (niveaux) |
  | --- | --- |
  | Mines de Roccabrune | Lino (11–12), Maëlle (12) |
  | Forêt de Sylvebois | Arsène (15–16) |
  | Port-Azur | Noé (23–24), Sacha (24) |
  | Centrale de Voltaria | Tom (26–27), Lison (27) |
  | Siège de Prismatech | garde Hugo (27) |
  | Arène de Cendrecime | Basile (36–37) |
  | Pics Orageux | Rémi (44) |
  | Cœur du Volcan | Elsa (44–45) |
  | Tour de Célestia | Yanis (46–47), Clara (46–47), garde Marc (47) |

- **Prénom du garde du tableur** : Igor.
- **Gains par niveau** : rival 35, Ombre 20, admin 60, chef 80, garde 40, PDG 100, Professeure 100.
- **Objets de soin** utilisés par Léo, les admins, Kaël, Fontaine et Aubépine.
- **Toutes les répliques**, sauf les phrases citées dans la bible.

### Lieux

- **4 cartes nouvelles** : direction de Prismatech (étage du siège de Voltaria), sommet de la tour de Célestia, poste de police de Célestia, Panthéon. Le jeu compte maintenant 113 cartes.
- **Badge d'accès Prismatech** : remis par une employée du siège, écœurée par ce qu'elle a vu, après la panne de la centrale.
- **Portes tenues par l'histoire** :

  | Lieu | S'ouvre |
  | --- | --- |
  | Arène de Voltaria | après la visite du bureau de Fontaine |
  | Arène de Givrecime | après l'aveu d'Hélène (acte 3) |
  | Temple de Célestia | après l'assaut de la tour |
  | Route 7 (grille), Câble de Lien, Pixélys | à l'acte 3, comme le prévoit le tableur |
  | Légendaires, Caverne Interdite | après le générique |

### Énigmes d'arène

| Arène | Solution |
| --- | --- |
| Roccabrune | levier de gauche en haut (par le passage ouvert), puis levier du bas, puis levier de droite |
| Sylvebois | fleur du bas, fleur de l'îlot gauche, fleur de l'îlot droit |
| Port-Azur | prendre le courant central, puis le bassin de gauche au bout du ponton |
| Voltaria | interrupteurs : salle du bas, droite, gauche, droite |
| Dunesol | dalles Soleil, Lune, Étoile, Œil (l'ordre est sur la fresque) |
| Cendrecime | îlot droit et sa vanne, retour, vanne du quai, îlot gauche et sa vanne ; Bottes Ignifugées obligatoires |
| Givrecime | pousser le rocher jusqu'en haut de la glace, puis glisser contre lui ; Poussée obligatoire |
| Célestia | gauche, droite, haut : l'inverse de l'indice, qui est lu dans un miroir |

- Les leviers actionnés et les dalles terminées gardent leur état quand on sort. Une mauvaise dalle éteint les autres. Les sables mouvants et les mauvais téléporteurs ramènent à l'entrée. Les rochers reprennent leur place quand on ressort.

### Règles et choix techniques

- **Nom du joueur** : 8 caractères au plus, « Joueur » par défaut.
- **Combat perdu pendant une scène** : retour au Centre ; la scène se rejoue, mais les combats déjà gagnés ne sont pas à refaire.
- **Ordre libre à l'acte 3** : Pics Orageux et Cœur du Volcan se font dans l'ordre qu'on veut ; l'assaut de la tour attend les deux, plus le 7e badge.
- **Sauvegardes de la phase 6** : elles se chargent. Si Valérian était déjà battu, le post-game est ouvert directement.

## Vérifié

- Les 30 scènes ont été jouées dans le jeu, d'Aubépine au combat bonus de Kaël. Les combats y étaient gagnés d'office, sauf une défaite et deux victoires réelles aux Mines.
- Les énigmes ont été résolues dans le jeu à Roccabrune, Sylvebois, Voltaria, Dunesol, Cendrecime, Givrecime et Célestia. Pour Port-Azur, le courant a été essayé en jeu et le chemin complet est vérifié par les tests.
- L'équilibrage des nouveaux combats n'a pas été joué en conditions réelles : il fait partie de la phase 9.

## Reste pour la suite

- **Phase 8** : portraits des personnages, sons et musiques, menus, carte de la région.
- **Post-game** : Tournée des Champions, revanches de la Ligue et de Léo, Tour Aurore, Mont Zénith et Orion.
- Encore impossibles à obtenir : la Sphère Maîtresse et l'Amplificateur Prisme.
