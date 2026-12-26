# Phase 2 — données nouvelles à reporter

Ces valeurs ne figurent ni dans la bible, ni dans le tableur, ni dans la carte. Je les ai proposées pour que la phase 2 fonctionne. Chacune peut être changée à un seul endroit (indiqué entre parenthèses).

## Formules : rien d'inventé

Les formules de stats, d'XP, les caps d'IV et d'EV, les 4 courbes, le bonus ×1,5 et le seuil de 150 d'Amitié pour l'Éveil sont ceux du cahier des charges et du skill, sans changement. Les tests Vitest les vérifient.

Précisions d'application (choix classiques, pas de nouvelle valeur) :

- Nature : ×1,1 et ×0,9 calculés en entiers (`floor(x × 11 / 10)`, `floor(x × 9 / 10)`), pour éviter les erreurs d'arrondi des décimaux.
- XP partagée : `floor(total / participants)`, minimum 1, entre les participants encore debout. Chaque participant reçoit tous les EV de l'adversaire.
- Évolution par niveau : annulable avec B, reproposée au niveau suivant. Évolution par objet (pierres, Câble Link) : non annulable.

## Les 25 natures (`data-src/natures.ts`)

Noms originaux, pour ne pas reprendre ceux de la licence.

| Stat augmentée (×1,1) | −Atq | −Déf | −Vit | −AtqSpé | −DéfSpé |
| --- | --- | --- | --- | --- | --- |
| Attaque | — | Fougueux | Têtu | Bagarreur | Effronté |
| Défense | Paisible | — | Robuste | Vigilant | Insouciant |
| Vitesse | Agile | Impatient | — | Enjoué | Étourdi |
| Atq. Spé. | Studieux | Rêveur | Méthodique | — | Exalté |
| Déf. Spé. | Sage | Sensible | Posé | Fier | — |

Neutres : Équilibré, Placide, Serein, Ordinaire, Changeant.

## Amitié (`src/core/stats/friendship.ts`)

Le cahier des charges dit seulement « augmente en combattant, en marchant, avec des soins ; baisse à chaque KO ». Les montants sont à valider :

| Événement | Amitié < 100 | 100 à 199 | 200 et plus |
| --- | --- | --- | --- |
| Montée de niveau | +5 | +3 | +2 |
| Combat gagné (chaque participant) | +2 | +1 | +1 |
| 128 pas avec l'équipe | +1 | +1 | +1 |
| Soin au Centre (seulement si la créature en avait besoin) | +2 | +1 | +1 |
| K.O. | −1 | −1 | −1 |

- Amitié de départ : 70 pour toutes les créatures (la valeur par espèce n'existe pas dans le tableur).
- Messages d'humeur (Phase 8, écran Résumé) : seuils 50, 100, 150 et 220.

## Partie et stockage

| Donnée | Valeur | Où |
| --- | --- | --- |
| Nom du joueur, en attendant l'écran de saisie (phase 7) | « Joueur » | `src/state/session.ts` |
| Argent de départ | 3 000 | `src/state/game-state.ts` |
| Numéro de dresseur | aléatoire, 10000 à 99999 | `src/state/game-state.ts` |
| PC | 12 boîtes de 30 places, « Boîte 1 » à « Boîte 12 » | `src/state/pc-storage.ts` |
| Clé de sauvegarde | `ardeval.save`, version 1 | `src/state/save.ts` |
| Vitesse du texte | lente 45 ms, normale 22 ms, rapide 6 ms par lettre | `src/state/session.ts` |

## Affichage

- Écran virtuel de 240 × 160 (format Game Boy Advance, un peu plus large que la Game Boy Color pour loger les menus en français), agrandi 4 fois.
- Police provisoire « Trebuchet MS » ; une police pixel la remplacera en phase 8.
- Sprites provisoires dessinés par le code : forme selon le n° (5 formes), couleur du premier type, ventre de la couleur du second type.
- Écran titre : la phrase « Le lien contre le contrôle » vient du thème central de la bible.

## Textes nouveaux

Formulations originales (aucune phrase reprise des jeux officiels) :

- « X passe au niveau N ! », « X gagne N points d'XP. », « X apprend A ! »
- « X veut apprendre A, mais connaît déjà quatre attaques. » / « Oublier une attaque pour faire de la place à A ? » / « Renoncer à apprendre A ? » / « X oublie B… » puis « … et apprend A ! »
- « Hein ? X se met à briller ! » / « X a cessé de briller. Pas d'évolution cette fois. » / « X a évolué en Y ! »
- Écran « Labo des stats » : outil de test, il deviendra le mode debug de la phase 9.
