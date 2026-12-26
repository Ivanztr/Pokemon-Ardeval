# Phase 3 — données nouvelles à reporter

## Rien d'inventé dans les règles

- **Types :** les 18 types modernes du cahier des charges, dans le même ordre. Seul « Électrik » est écrit « Électrique », selon le renommage validé en phase 1.
- **Table d'efficacité :** la table moderne complète. Elle compte 51 cases à ×2, 61 à ×0,5, 8 immunités et 204 cases neutres. Le script de données refuse tout autre total.
- **Les 8 immunités :**
  - Normal → Spectre ;
  - Combat → Spectre ;
  - Poison → Acier ;
  - Sol → Vol ;
  - Électrique → Sol ;
  - Psy → Ténèbres ;
  - Spectre → Normal ;
  - Dragon → Fée.
- **Doubles types :** les deux multiplicateurs se multiplient, ce qui donne ×4, ×2, ×1, ×0,5, ×0,25 ou ×0.
- **Messages :** ce sont exactement ceux du cahier des charges.
  - « C'est super efficace ! » s'affiche pour ×2 et ×4.
  - « Ce n'est pas très efficace… » s'affiche pour ×0,5 et ×0,25.
  - « Ça n'affecte pas… » s'affiche pour ×0.
  - Aucun message ne s'affiche pour ×1.

## Choix à valider

| Sujet | Proposition | Où |
| --- | --- | --- |
| Message d'immunité en combat | Le nom de la cible est inséré avant les points de suspension : « Ça n'affecte pas Brumelin… ». Sans nom, le texte reste « Ça n'affecte pas… ». | `src/core/types/messages.ts` |
| Abréviations de 3 lettres, pour les tableaux étroits | Nor, Feu, Eau, Pla, Éle, Gla, Com, Poi, Sol, Vol, Psy, Ins, Roc, Spe, Dra, Tén, Aci, Fée | `data-src/types.ts` |
| Symboles de la table | `2`, `½`, `0`, et une case vide pour ×1 | écran Table des types, `docs/generated/types.md` |

## Prévu pour la phase 4

La table reste la seule source d'efficacité. Plusieurs effets de combat la modifient, et ils seront appliqués par-dessus, sans toucher à la table :
- les talents des formes Éveillées (types absorbés, conversion de type) ;
- les attaques qui changent de type ;
- les règles propres à certaines attaques, comme les dégâts fixes.
