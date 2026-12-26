# Phase 9 — tests, équilibrage et mode debug

Cette phase ajoute surtout des contrôles. Ils ont trouvé de vrais défauts, corrigés ici. Les règles et données nouvelles sont à valider.

## Ce qui a été vérifié

- **Du début au générique.** Un simulateur joue toute l'histoire sur les vraies cartes, avec chacun des trois starters. Le vrai jeu a ensuite été joué de bout en bout dans le navigateur par un pilote automatique : environ 11 400 pas, 25 scènes et 137 combats à l'écran, sans erreur.
- **151 Ardelins et 15 Gemmes** : tous obtenables en une seule partie, Aurélys compris.
- **Aucun piège** : à chaque étape, on peut revenir en ville depuis toutes les cases accessibles.
- **Barrages** : chaque garde, grille ou rocher ferme vraiment un passage.
- **Équilibrage** : 36 parties simulées avec le vrai moteur de combat (`npm run balance`, résultat dans [equilibrage.md](generated/equilibrage.md)).

**Post-game.** Seule la partie déjà construite est vérifiée : légendaires, Gemmes restantes, combat bonus de Kaël. La Tournée des Champions, la Ligue revanche, la Tour Aurore et Orion restent à faire ; le Mont Zénith est donc encore fermé.

## Défauts trouvés et corrigés

| Défaut | Effet pour le joueur | Correction |
| --- | --- | --- |
| Premier combat contre Léo : 0 % de victoires, et perdre bloquait l'histoire | jeu impossible à commencer | Léo ne connaît pas encore l'attaque de son type ; c'est un duel amical, perdre ne bloque rien |
| Caverne Interdite ouverte par le nord | Synthérion visible avant le générique | roche refermée, contenu réservé à l'après-générique |
| Escaliers de Prismatech gardés, mais accessibles par le côté | acte 2 jouable dans le désordre | murs de chaque côté (siège et tour) |
| Porte d'une maison de Célestia face au vide | échange de Lorimirage impossible | maison déplacée |
| Une seule Tritonelle pour trois évolutions | Codex et Aurélys impossibles | deux autres petits dans la même maison |
| Légendaire ou Marmontagne perdu après un K.O. ou une fuite | Codex impossible | il revient plus tard |
| Arènes de Port-Azur et de Givrecime : on pouvait rester coincé | partie à recharger | guide et dresseuse déplacés, rocher interdit sur la sortie |
| Forme Éveillée perdue en changeant d'Ardelin | contraire au cahier des charges | gardée jusqu'au K.O. ou à la fin du combat |
| Synthérion contrôlé : une créature K.O. par tour | fin d'histoire très frustrante | attaques imposées, soin avant le combat |
| Portrait de Kaël à visage découvert avant la révélation | twist affaibli | portrait masqué |
| Trois combats d'affilée sans soin à Port-Azur | | soins ajoutés dans la scène |
| Personnages sur un carré d'herbe dans les maisons | | sol de la pièce |

## Inventé (à reporter)

- **Duel amical** : seulement pour le premier combat contre Léo. Il connaît Coup d'Épaule et une attaque de statut. S'il gagne, il a deux répliques nouvelles.
- **Synthérion contrôlé** : Onde Mentale, Pluie d'Éclats, Verrou et Mur Mental, au lieu de ses attaques de niveau 70. Son niveau (70) et son Éveil Forcé ne changent pas. Kaël donne ses potions juste avant.
- **Tritonelle** : Anselme en donne une avec les huit badges, Margaux une autre après le générique (niveau 25).
- **Créatures fixes non capturées** : un légendaire revient quand on repasse sur sa carte ; un Marmontagne revient après le générique, pour ne pas rebarrer la route.
- **Route Victoire et Route 21** : équipes de Roland, Tess, Ken, Lucas et Freya renforcées (niveaux 54 à 56, 3 ou 4 Ardelins). Elles restent sous l'as de Vipéra (59).
- **Soins dans les scènes** : Néréa et la Pr. Aubépine à Port-Azur, puis Léo avant ses combats de Voltaria, Cendrecime et Célestia.

## À savoir sur la difficulté

- Mila est le premier vrai obstacle pour qui a choisi Blairgeon ou Poulpeau et n'a rien capturé. Avec un Ibiscribe et un Alouvent, on gagne deux fois sur trois.
- Le duel bonus de Kaël (niveau 70, après le générique) demande de l'entraînement. Il est facultatif.
- Les niveaux et les équipes du tableur n'ont pas été touchés.

## Mode debug

En développement, il est dans le menu Entrée. Dans une version publiée, il faut ajouter `?debug` à l'adresse.

- Passer à un acte (1 à 4, ou après le générique), avec une équipe au bon niveau.
- Combat rapide : Ardelin sauvage au choix, ou l'un des 145 dresseurs du jeu, avec météo au choix.
- Donner un Ardelin, un objet ou de l'argent ; régler le niveau et l'Amitié.
- Se téléporter, cocher badges et drapeaux d'histoire.
- Couper les rencontres sauvages, gagner les combats d'office.

Les points de passage viennent du simulateur. Après un changement d'histoire ou de cartes : `npm run build:checkpoints`.
