<!-- Fichier généré par `npm run build:data` à partir de data-src/. Ne pas modifier à la main. -->

# Table des types

Lignes : type de l’attaque. Colonnes : type du défenseur.
`2` super efficace (×2) · `½` pas très efficace (×0,5) · `0` aucun effet (×0) · `·` neutre (×1).
Contre un double type, les deux multiplicateurs se multiplient : ×4, ×2, ×1, ×0,5, ×0,25 ou ×0.

| Attaque ↓ / Défense → | Nor | Feu | Eau | Pla | Éle | Gla | Com | Poi | Sol | Vol | Psy | Ins | Roc | Spe | Dra | Tén | Aci | Fée |
| --- | :-: | :-: | :-: | :-: | :-: | :-: | :-: | :-: | :-: | :-: | :-: | :-: | :-: | :-: | :-: | :-: | :-: | :-: |
| **Normal** | · | · | · | · | · | · | · | · | · | · | · | · | ½ | 0 | · | · | ½ | · |
| **Feu** | · | ½ | ½ | 2 | · | 2 | · | · | · | · | · | 2 | ½ | · | ½ | · | 2 | · |
| **Eau** | · | 2 | ½ | ½ | · | · | · | · | 2 | · | · | · | 2 | · | ½ | · | · | · |
| **Plante** | · | ½ | 2 | ½ | · | · | · | ½ | 2 | ½ | · | ½ | 2 | · | ½ | · | ½ | · |
| **Électrique** | · | · | 2 | ½ | ½ | · | · | · | 0 | 2 | · | · | · | · | ½ | · | · | · |
| **Glace** | · | ½ | ½ | 2 | · | ½ | · | · | 2 | 2 | · | · | · | · | 2 | · | ½ | · |
| **Combat** | 2 | · | · | · | · | 2 | · | ½ | · | ½ | ½ | ½ | 2 | 0 | · | 2 | 2 | ½ |
| **Poison** | · | · | · | 2 | · | · | · | ½ | ½ | · | · | · | ½ | ½ | · | · | 0 | 2 |
| **Sol** | · | 2 | · | ½ | 2 | · | · | 2 | · | 0 | · | ½ | 2 | · | · | · | 2 | · |
| **Vol** | · | · | · | 2 | ½ | · | 2 | · | · | · | · | 2 | ½ | · | · | · | ½ | · |
| **Psy** | · | · | · | · | · | · | 2 | 2 | · | · | ½ | · | · | · | · | 0 | ½ | · |
| **Insecte** | · | ½ | · | 2 | · | · | ½ | ½ | · | ½ | 2 | · | · | ½ | · | 2 | ½ | ½ |
| **Roche** | · | 2 | · | · | · | 2 | ½ | · | ½ | 2 | · | 2 | · | · | · | · | ½ | · |
| **Spectre** | 0 | · | · | · | · | · | · | · | · | · | 2 | · | · | 2 | · | ½ | · | · |
| **Dragon** | · | · | · | · | · | · | · | · | · | · | · | · | · | · | 2 | · | ½ | 0 |
| **Ténèbres** | · | · | · | · | · | · | ½ | · | · | · | 2 | · | · | 2 | · | ½ | · | ½ |
| **Acier** | · | ½ | ½ | · | ½ | 2 | · | · | · | · | · | · | 2 | · | · | · | ½ | 2 |
| **Fée** | · | ½ | · | · | · | · | 2 | ½ | · | · | · | · | · | · | 2 | 2 | ½ | · |

## Résumé par type

| Type | Attaque ×2 contre | Attaque ×0,5 contre | Sans effet contre | Faible à (×2) | Résiste à (×0,5) | Immunisé contre |
| --- | --- | --- | --- | --- | --- | --- |
| **Normal** | — | Roche, Acier | Spectre | Combat | — | Spectre |
| **Feu** | Plante, Glace, Insecte, Acier | Feu, Eau, Roche, Dragon | — | Eau, Sol, Roche | Feu, Plante, Glace, Insecte, Acier, Fée | — |
| **Eau** | Feu, Sol, Roche | Eau, Plante, Dragon | — | Plante, Électrique | Feu, Eau, Glace, Acier | — |
| **Plante** | Eau, Sol, Roche | Feu, Plante, Poison, Vol, Insecte, Dragon, Acier | — | Feu, Glace, Poison, Vol, Insecte | Eau, Plante, Électrique, Sol | — |
| **Électrique** | Eau, Vol | Plante, Électrique, Dragon | Sol | Sol | Électrique, Vol, Acier | — |
| **Glace** | Plante, Sol, Vol, Dragon | Feu, Eau, Glace, Acier | — | Feu, Combat, Roche, Acier | Glace | — |
| **Combat** | Normal, Glace, Roche, Ténèbres, Acier | Poison, Vol, Psy, Insecte, Fée | Spectre | Vol, Psy, Fée | Insecte, Roche, Ténèbres | — |
| **Poison** | Plante, Fée | Poison, Sol, Roche, Spectre | Acier | Sol, Psy | Plante, Combat, Poison, Insecte, Fée | — |
| **Sol** | Feu, Électrique, Poison, Roche, Acier | Plante, Insecte | Vol | Eau, Plante, Glace | Poison, Roche | Électrique |
| **Vol** | Plante, Combat, Insecte | Électrique, Roche, Acier | — | Électrique, Glace, Roche | Plante, Combat, Insecte | Sol |
| **Psy** | Combat, Poison | Psy, Acier | Ténèbres | Insecte, Spectre, Ténèbres | Combat, Psy | — |
| **Insecte** | Plante, Psy, Ténèbres | Feu, Combat, Poison, Vol, Spectre, Acier, Fée | — | Feu, Vol, Roche | Plante, Combat, Sol | — |
| **Roche** | Feu, Glace, Vol, Insecte | Combat, Sol, Acier | — | Eau, Plante, Combat, Sol, Acier | Normal, Feu, Poison, Vol | — |
| **Spectre** | Psy, Spectre | Ténèbres | Normal | Spectre, Ténèbres | Poison, Insecte | Normal, Combat |
| **Dragon** | Dragon | Acier | Fée | Glace, Dragon, Fée | Feu, Eau, Plante, Électrique | — |
| **Ténèbres** | Psy, Spectre | Combat, Ténèbres, Fée | — | Combat, Insecte, Fée | Spectre, Ténèbres | Psy |
| **Acier** | Glace, Roche, Fée | Feu, Eau, Électrique, Acier | — | Feu, Combat, Sol | Normal, Plante, Glace, Vol, Psy, Insecte, Roche, Dragon, Acier, Fée | Poison |
| **Fée** | Combat, Dragon, Ténèbres | Feu, Poison, Acier | — | Poison, Acier | Combat, Insecte, Ténèbres | Dragon |
