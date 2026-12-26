# Refonte graphique — analyse, palette et plan

Plan du 26 décembre 2026. **Les 3 phases sont faites et validées (26 décembre 2026).** Ce qui a changé est décrit dans [refonte-graphique.md](refonte-graphique.md).

Les captures de départ sont dans [captures/avant](captures/avant/), les maquettes dans [captures/maquettes](captures/maquettes/). Les maquettes sont dessinées à part : ce ne sont pas des captures du jeu.

## Les 5 plus gros problèmes

1. **Les terrains sont des carrés collés.** Aucune tuile ne connaît ses voisines : chemins, sable, eau et hautes herbes s'arrêtent à angle droit (`scripts/lib/world/tile-art.ts`). Le sol est un bruit uniforme, identique dans chaque case, et le sol nu couvre 9 670 cases sur 28 373. L'eau ne bouge pas. Captures 02 et 04.
2. **Tout est plat et les biomes se ressemblent.** Les 30 jeux de tuiles ont les mêmes dessins avec d'autres couleurs. Dunesol a les arbres ronds de la forêt au lieu de cactus. Les maisons sont une grille de briques sans relief ni ombre. Le décor utilise 345 couleurs choisies une par une, sans palette commune. Captures 05, 06, 09 et 22.
3. **Les personnages sont des blocs.** 67 apparences partagent une seule silhouette de 16 × 16 faite de rectangles : seules les couleurs changent. La marche n'a que 2 images. Capture 11.
4. **L'interface n'est pas en pixel art et l'image n'est pas nette.** Le texte utilise Trebuchet MS, une police lisse dessinée quatre fois plus finement que le décor. Le canevas est étiré à la taille de la fenêtre : × 4,27 dans une fenêtre de 1024 × 768, donc des pixels de largeurs inégales. Captures 14, 15 et 20.
5. **Les combats manquent de décor et d'effets.** Le fond est fait de bandes unies et d'ellipses lisses. Toutes les attaques donnent le même effet : un rond de couleur et trois clignotements. La météo se résume à un mot en gris. Captures 17 et 19.

## Palette commune : 64 couleurs

Les ombres tirent vers le bleu-violet et les lumières vers le jaune. Chaque biome choisit ses gammes dans cette liste, au lieu d'avoir ses propres couleurs. Image : [palette-64.png](captures/maquettes/palette-64.png).

| Gamme | Du plus sombre au plus clair |
| --- | --- |
| Encre et neutres | `#1a1628` `#2e2a46` `#4a4a6a` `#6e7292` `#9aa0b8` `#c2cad8` `#e4eaee` `#fcfcf4` |
| Herbe | `#1c4440` `#2a6a46` `#439150` `#6ab658` `#9ad068` `#d2ea90` |
| Feuillage froid | `#12303a` `#1c4c4a` `#2a6c5a` `#48906e` `#80b892` |
| Terre et bois | `#3a2032` `#5e363a` `#885440` `#b07e52` `#d4a874` `#eed2a2` |
| Sable | `#c0925a` `#e0bc78` `#f4dca2` `#fcf2d0` |
| Roche ocre | `#4a2232` `#7a3638` `#aa5440` `#d07e54` `#eaae80` |
| Pierre | `#2c3252` `#4c5676` `#707e9a` `#9caabe` `#ccd8e0` |
| Eau et glace | `#1c2c66` `#24529c` `#3482ca` `#4eb2e2` `#8cdaec` `#d0f4f4` |
| Rouge | `#6c1c3c` `#aa2c42` `#de4c46` `#f4846a` |
| Feu et or | `#b0441e` `#ec7a30` `#f8b242` `#fce87c` |
| Violet | `#2e1e52` `#523484` `#7e52b6` `#ae84de` `#dec0f4` |
| Peau et rose | `#6e3c40` `#b0705a` `#dea27e` `#f8d2ae` `#ee86a6` `#fcc6ce` |

En plus de ces 64 couleurs : les ombres au sol et la teinte légère de chaque biome, posées en transparence. Les 18 couleurs des types ne changent pas, ce sont des données du jeu.

### Biomes

| Groupe | Biomes | Gammes principales | Végétation et relief |
| --- | --- | --- | --- |
| Tempéré | prairie, collines, lac, champs de fleurs, plateau | herbe, terre | arbres ronds, fleurs |
| Forêt | forêt ancienne, jungle, marais | feuillage froid, herbe, terre sombre | grands arbres, lianes, roseaux |
| Côte | plage, mer, falaises | sable, eau claire, pierre | palmiers, écume |
| Chaud | désert, ruines, canyon | sable, roche ocre | cactus, blocs taillés |
| Volcan | volcan, côte de lave | encre, roche ocre, feu | arbres brûlés, lave animée |
| Froid | conifères, toundra, neige, aurore | pierre, feuillage froid, neutres clairs | sapins enneigés |
| Altitude | nuages, pics orageux | neutres clairs, violet, pierre | nuages, rochers |
| Sous terre et lieux étranges | grotte, cristal, caverne interdite, tour, sanctuaire | terre sombre, pierre, violet | stalagmites, cristaux |
| Bâti | ville, intérieurs, laboratoires | pierre, neutres, bois | lampadaires, meubles |

## Règles communes à toutes les phases

- Les cartes, collisions, rencontres, formules et sauvegardes ne changent pas. Le calque « sol » que lit la logique reste tel quel ; les transitions, ombres et cimes sont des calques d'affichage ajoutés par-dessus.
- Tout est dessiné par les scripts du projet et reste reproductible avec `npm run build:data`.
- À chaque phase : tests, vérification dans le jeu, captures avant/après aux mêmes endroits, puis attente de l'accord.
- `CREDITS.md` est créé en phase 1. Il indiquera que tout est original, ou citera chaque asset libre utilisé.

## Plan en 3 phases

Les 5 étapes de la demande sont regroupées en 3 phases, sans rien retirer.

### Phase 1 — Le monde : carte et personnages

**Carte**
- Affichage en nombre entier : l'écran de 240 × 160 est agrandi × 3, × 4, × 5… selon la fenêtre, avec une bordure si besoin.
- Palette commune, et les 30 jeux de tuiles redessinés.
- Transitions automatiques et arrondies entre sol, chemin, sable, herbe, eau, neige, glace et lave.
- Eau, lave, courants et hautes herbes animés.
- Arbres plus hauts qu'une case, propres à chaque biome ; leur cime passe devant le joueur.
- Maisons en relief, avec des toits distincts pour le Centre, la Boutique et l'arène. Meubles et énigmes d'arène.

**Personnages**
- Nouveau gabarit de 16 × 20, avec 4 directions et 4 temps de marche.
- Coiffures, tenues et accessoires différents : joueur, Léo, famille, Champions, Ligue, Éclipse, métiers.
- Joueur à vélo, en surf et en course ; bulles d'émotion.
- Portrait du joueur accordé à sa nouvelle tenue.

### Phase 2 — L'interface
- Police pixel originale, avec tous les accents français, « œ », « ç », les guillemets et les symboles déjà utilisés. Deux tailles.
- Cadres, curseurs, boîtes de dialogue, menus, Sac, Codex, équipe, Boutique, PC, carte de la région, écran titre.
- Barres de PV animées : la perte reste visible un instant, et la barre clignote quand elle est basse.

### Phase 3 — Combats et finitions

**Combats**
- Un fond par famille de lieux, avec plusieurs plans, et des socles assortis.
- Un effet d'attaque pour chacun des 18 types, avec des variantes pour les attaques physiques, spéciales et de statut.
- Météo visible : soleil, pluie, sable, grêle.
- Transitions d'entrée redessinées ; Sphère, Éveil et K.O. mis au même niveau.

**Finitions**
- Ombres au sol, poussière de pas, herbe qui s'écarte, éclaboussures, feuilles, flocons, braises, lucioles.
- Fondus entre les zones, ouverture des portes, bannière de lieu.
- Contrôle des 115 cartes et de la fluidité.

## Choix validés avec le plan

1. **Dessins 100 % originaux** (conseillé), sans aucun téléchargement. L'autre solution serait de partir d'un pack libre, par exemple [Ninja Adventure](https://pixel-boy.itch.io/ninja-adventure-asset-pack) (Pixel-Boy et AAA, CC0). Son thème japonais couvrirait mal les 30 biomes.
2. **Tenue du joueur.** La casquette et le haut rouges d'aujourd'hui rappellent trop un personnage officiel. La maquette propose un bonnet rouge à bande claire, une écharpe jaune et un manteau bleu.
3. **Les 151 Ardelins ne sont pas redessinés** : la demande porte sur le décor, les humains, l'interface et les effets.
