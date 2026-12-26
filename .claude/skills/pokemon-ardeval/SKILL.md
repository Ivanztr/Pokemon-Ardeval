---
name: pokemon-ardeval
description: Règles, lore et données du fan-game Pokémon Ardéval (151 Pokémon, Méga-Évolution, région d'Ardéval). À utiliser pour coder, écrire ou équilibrer n'importe quelle partie de ce jeu.
---

# Pokémon Ardéval — règles du projet

Fan-game Pokémon complet : les 151 Pokémon de la 1re génération, des mécaniques modernisées, la Méga-Évolution et une région originale, Ardéval. Ce fichier fixe les règles à respecter dans chaque session. En cas de conflit, c'est cet ordre qui fait foi : 1) ce fichier, 2) la bible du jeu, 3) le code existant.

## Sources de référence (dans le projet)

- `docs/bible.md` : lore, région, personnages, histoire, twists, dialogues, post-game.
- `docs/equilibrage.xlsx` : onglets Dresseurs (niveaux de chaque combat), Rencontres (zones et taux), Pokédex (méthode d'obtention des 151), Objets (objets clés, CS, Méga-Gemmes, fossiles).
- `docs/carte.png` : carte d'Ardéval et fil de l'histoire.

Lis ces fichiers avant de créer les données du jeu (trainers.json, encounters.json, items.json, maps/, dialogues/). Si une donnée n'y figure pas, propose-la et signale qu'elle est nouvelle, sans l'inventer en silence.

## Stack et conventions de code

- Phaser 3 + TypeScript, build Vite, jeu web en vue de dessus, tuiles 16x16, style Game Boy Color.
- Données séparées du code en JSON : pokemon.json, moves.json, types.json, items.json, megas.json, maps/ (format Tiled), trainers.json, encounters.json, dialogues/.
- Sprites placeholders (formes colorées + nom), jamais d'assets officiels.
- Sauvegarde dans localStorage, en JSON versionné.
- Tests unitaires avec Vitest pour toutes les formules.
- Travail phase par phase : arborescence, code complet (jamais de "// ... reste du code"), instructions de test, puis attente de validation.
- Noms des Pokémon, attaques et objets en français officiel (Ptéra, Noeunoeuf, Aéromite, M. Mime…). Les identifiants de code sont en anglais.

## Formules (à ne jamais modifier sans accord)

- PV = floor(((2*Base + IV + floor(EV/4)) * Niveau) / 100) + Niveau + 10
- Autres stats = floor((floor(((2*Base + IV + floor(EV/4)) * Niveau) / 100) + 5) * Nature)
- IV de 0 à 31 ; EV : 252 max par stat, 510 au total ; 25 natures (×1,1 / ×0,9).
- XP gagnée = floor((XP_base * Niveau_ennemi * bonus) / 7), bonus 1,5 contre un dresseur, partagée entre les participants. 4 courbes (Rapide, Moyenne, Parabolique, Lente), niveau max 100.
- Dégâts = floor(floor(floor(2*Niv/5 + 2) * Puissance * Atq/Déf) / 50) + 2, puis × STAB (1,5 ; 2 avec Adaptabilité) × efficacité × critique (1,5, taux 1/24) × aléatoire (0,85–1,00) × brûlure (0,5 en physique) × météo.
- Ordre d'action : priorité, puis Vitesse (paralysie et stages compris), égalité tirée au sort.
- Stages de -6 à +6 pour toutes les stats, la précision et l'esquive.
- Capture : formule officielle, 0 à 3 secousses.
- Amitié de 0 à 255 ; il faut au moins 150 pour méga-évoluer.
- Évolutions par échange remplacées par : niveau 37 ou objet Câble Link.

## Types et météo

- 18 types modernes et table d'efficacité moderne (nécessaires pour Méga-Léviator, qui est Eau/Ténèbres).
- Types et stats modernes des Pokémon (données PokeAPI). Attaques : les 165 de la 1re génération, avec leurs types modernes.
- Météos : Soleil, Pluie, Tempête de Sable, Grêle. Elles durent 5 tours (attaque) ou tout le combat (talent).
- Météo imposée par le biome : désert = Sable, sommets enneigés (Pic Glacé, Mont Zénith) = Grêle, volcan = Soleil, marais = Pluie.

## Méga-Évolution

- Conditions : objet clé Bracelet Prisme, Méga-Gemme tenue, Amitié d'au moins 150.
- Une seule par combat et par camp. Elle a lieu au début du tour, et la nouvelle Vitesse compte au tour suivant.
- Stats recalculées (même niveau, IV, EV, nature) ; les PV actuels ne changent pas. Retour à la forme normale au KO ou en fin de combat.
- Seules les formes Méga ont un talent.

| Méga | Type | PV/Atq/Déf/AtqSpé/DéfSpé/Vit | Talent |
|---|---|---|---|
| Méga-Florizarre | Plante/Poison | 80/100/123/122/120/80 | Isograisse |
| Méga-Dracaufeu X | Feu/Dragon | 78/130/111/130/85/100 | Griffe Dure |
| Méga-Dracaufeu Y | Feu/Vol | 78/104/78/159/115/100 | Sécheresse |
| Méga-Tortank | Eau | 79/103/120/135/115/78 | Méga Blaster |
| Méga-Dardargnan | Insecte/Poison | 65/150/40/15/80/145 | Adaptabilité |
| Méga-Roucarnage | Normal/Vol | 83/80/80/135/80/121 | Annule Garde |
| Méga-Alakazam | Psy | 55/50/65/175/105/150 | Calque |
| Méga-Flagadoss | Eau/Psy | 95/75/180/130/80/30 | Coque Armure |
| Méga-Ectoplasma | Spectre/Poison | 60/65/80/170/95/130 | Marque Ombre |
| Méga-Kangourex | Normal | 105/125/100/60/100/100 | Amour Filial |
| Méga-Scarabrute | Insecte/Vol | 65/155/120/65/90/105 | Peau Céleste |
| Méga-Léviator | Eau/Ténèbres | 95/155/109/70/130/81 | Brise Moule |
| Méga-Ptéra | Roche/Vol | 80/135/85/70/95/150 | Griffe Dure |
| Méga-Mewtwo X | Psy/Combat | 106/190/100/154/100/130 | Impassible |
| Méga-Mewtwo Y | Psy | 106/150/70/194/120/140 | Insomnia |

### Méga Forcée (Amplificateurs Prisme)

- Pas d'Amitié requise, aura rouge, sprite fissuré.
- +10 % de dégâts, perte de 1/16 des PV max à chaque fin de tour. L'Amplificateur se brise à la défaite.
- Utilisée uniquement par Prismatech (gardes, Fontaine) et par Aubépine (Mewtwo contrôlé). La Team Éclipse ne méga-évolue jamais. Kaël le fait seulement après le générique.

## Lore à respecter

- Région : Ardéval, sud doux, nord extrême. 12 villes, 24 routes, chaque arène dans le biome de son type.
- Arènes dans l'ordre : Roccabrune (Roche, Gaspard), Sylvebois (Plante, Mila), Port-Azur (Eau, Néréa), Voltaria (Électrik, Ivan Ohm), Dunesol (Sol, Samira), Cendrecime (Feu, Ignace), Givrecime (Glace, Hilda), Célestia (Psy, Elio).
- Ligue au Plateau Aurore : Vipéra (Poison), Bastien (Combat), Octavia (Spectre), Azur (Dragon), Champion Valérian.
- Les 8 badges sont les fragments du Prisme Originel. Réunis par un dresseur reconnu par les 8 Champions, ils ouvrent le Sanctuaire Originel où dort Mew.
- Team Éclipse (chef Kaël ; admins Sabine, Torin, Nyx ; sbires « Ombres ») : elle veut empêcher la réunion des badges. Chaque membre a une motivation réelle, et chaque Ombre vaincu explique la sienne.
- Prismatech (PDG Gérald Fontaine) : fausse piste de l'Acte 2, marionnette d'Aubépine.
- Twist 1 (fin de l'Acte 2) : Kaël est le père du joueur.
- Twist 2 (Panthéon) : la Pr. Aubépine, grand-mère du rival Léo, est la vraie méchante. Elle a dirigé le Projet M2 (création de Mewtwo), fait accuser Kaël et manipulé le joueur pour réunir les badges et lancer l'Onde Prisme.
- Ne révèle jamais un twist plus tôt dans les dialogues. Les indices listés dans la bible doivent rester discrets, et les répliques d'Aubépine doivent garder leur double sens.
- Post-game : légendaires, combat bonus contre Kaël, Tournée des Champions, Ligue revanche, Tour Aurore, puis Orion (ancien Champion muet, Mont Zénith, niveaux 80 à 85, Grêle permanente, une seule phrase après sa défaite).

## Règles d'équilibrage

- Niveau de l'as des champions : 14, 20, 26, 31, 37, 43, 48, 53 ; Conseil 4 de 59 à 62 ; Champion 65 ; Aubépine 68, Mewtwo contrôlé 70 ; Orion 85.
- Les rencontres sauvages d'une zone restent sous l'as de l'arène suivante, et leurs taux font 100 % par méthode.
- Les 151 Pokémon et les 15 Méga-Gemmes doivent être obtenables. Toute modification des rencontres doit garder au moins une source pour chaque Pokémon (l'onglet Pokédex du tableur le vérifie).

## Avant de rendre un travail

1. Les formules et les valeurs Méga sont identiques à celles de ce fichier.
2. Les noms (personnages, lieux, objets, Pokémon) correspondent à la bible et au tableur.
3. Aucun twist n'est dévoilé trop tôt.
4. Les tests Vitest couvrent toute nouvelle formule ou règle de combat.
5. Toute donnée nouvelle est signalée, pour pouvoir être reportée dans la bible ou le tableur.
